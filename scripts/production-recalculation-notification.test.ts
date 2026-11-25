import { expect, mock, test } from 'bun:test';
import { createPinia, setActivePinia } from 'pinia';
import { effectScope, nextTick, ref } from 'vue';
import { useNotificationsStore } from '../src/stores/notifications';
import type { IRecalculationTestPage } from './interface/production-recalculation-notification';
import type { IProductionRecalculationStatus } from '../src/api/interface/production-recalculation';

let pending = true;
let revision = 'baseline';
let failRequest = false;
let requests = 0;
let lastSignal: AbortSignal | undefined;
let finishRequest:
  | ((value: IProductionRecalculationStatus) => void)
  | undefined;
let deferRequest = false;

mock.module('@/api/production-recalculation', () => ({
  /** Эмулирует статус очередей и управляемый ответ после навигации. */
  fetchProductionRecalculationStatus: async (
    signal: AbortSignal
  ): Promise<IProductionRecalculationStatus> => {
    requests++;
    lastSignal = signal;

    if (deferRequest) {
      return new Promise(resolve => {
        finishRequest = resolve;
      });
    }

    if (failRequest) throw new Error('offline');

    return { pending, revision, lastActivityAt: 1000, checkedAt: 100000 };
  }
}));

const { useProductionRecalculationNotification } = await import(
  '../src/extensions/use-production-recalculation-notification'
);

/** Создаёт независимую сессию страницы с настоящим хранилищем уведомлений. */
const startPage = (initialPending = true): IRecalculationTestPage => {
  setActivePinia(createPinia());
  pending = initialPending;
  revision = 'baseline';
  failRequest = false;
  deferRequest = false;
  requests = 0;
  const scope = effectScope();
  const enabled = ref(true);
  const notifications = useNotificationsStore();

  scope.run(() => useProductionRecalculationNotification(enabled));

  return { scope, enabled, notifications };
};

test('persistent status survives the default timeout and new action messages', async () => {
  setActivePinia(createPinia());
  const notifications = useNotificationsStore();
  const status = {
    id: 'status',
    title: 'Уведомление',
    message: 'Перерасчёт',
    type: 'i',
    persistent: true
  };

  notifications.addUserActionNotified(status);
  notifications.addUserActionNotified(status);
  expect(notifications.getUserActionNotified).toHaveLength(1);

  for (let index = 0; index < 6; index++) {
    notifications.addUserActionNotified({
      id: `action-${index}`,
      title: 'Успешно',
      message: `Действие ${index}`,
      type: 's'
    });
  }

  expect(notifications.getUserActionNotified).toHaveLength(4);
  expect(notifications.getUserActionNotified[0].id).toBe('status');
  await Bun.sleep(3200);
  expect(notifications.getUserActionNotified).toEqual([status]);
  notifications.removeUserActionNotified('status');
  expect(notifications.getUserActionNotified).toHaveLength(0);
}, 5000);

test('completion keeps a persistent reload notice through idle polls and another recalculation', async () => {
  const { scope, notifications } = startPage();

  try {
    await Bun.sleep(1);
    expect(notifications.getUserActionNotified).toHaveLength(1);
    expect(notifications.getUserActionNotified[0].persistent).toBe(true);
    expect(notifications.getUserActionNotified[0].loading).toBe(true);
    expect(notifications.getUserActionNotified[0].message).toBe(
      'Подождите, выполняется перерасчёт производственных заданий…'
    );
    pending = false;
    await Bun.sleep(3200);
    expect(requests).toBe(2);
    expect(notifications.getUserActionNotified).toHaveLength(1);
    const completedNotice = { ...notifications.getUserActionNotified[0] };

    expect(completedNotice.message).toBe(
      'Обновите страницу, чтобы увидеть актуальную информацию'
    );
    expect(completedNotice.persistent).toBe(true);
    expect(completedNotice.loading).toBe(false);
    await Bun.sleep(3200);
    expect(notifications.getUserActionNotified).toEqual([completedNotice]);
    pending = true;
    await Bun.sleep(3200);
    expect(notifications.getUserActionNotified).toHaveLength(1);
    expect(notifications.getUserActionNotified[0].message).toBe(
      'Подождите, выполняется перерасчёт производственных заданий…'
    );
    expect(notifications.getUserActionNotified[0].loading).toBe(true);
    pending = false;
    await Bun.sleep(3200);
    expect(notifications.getUserActionNotified).toEqual([completedNotice]);
  } finally {
    scope.stop();
  }
}, 15000);

test('an idle page has no reload notice without an observed recalculation', async () => {
  const { scope, notifications } = startPage(false);

  try {
    await Bun.sleep(1);
    expect(requests).toBe(1);
    expect(notifications.getUserActionNotified).toHaveLength(0);
  } finally {
    scope.stop();
  }
});

test('a completed notice survives network failure and resets when the section is reopened', async () => {
  const { scope, enabled, notifications } = startPage();

  try {
    await Bun.sleep(1);
    pending = false;
    await Bun.sleep(3200);
    const completedNotice = { ...notifications.getUserActionNotified[0] };

    failRequest = true;
    await Bun.sleep(3200);
    expect(requests).toBe(3);
    expect(notifications.getUserActionNotified).toEqual([completedNotice]);
    enabled.value = false;
    await nextTick();
    expect(notifications.getUserActionNotified).toHaveLength(0);
    failRequest = false;
    enabled.value = true;
    await nextTick();
    await Bun.sleep(1);
    expect(requests).toBe(4);
    expect(notifications.getUserActionNotified).toHaveLength(0);
  } finally {
    scope.stop();
  }
}, 8000);

test('network failure keeps the status; leaving the section removes it', async () => {
  const { scope, enabled, notifications } = startPage();

  try {
    await Bun.sleep(1);
    failRequest = true;
    await Bun.sleep(3200);
    expect(requests).toBe(2);
    expect(notifications.getUserActionNotified).toHaveLength(1);
    enabled.value = false;
    await nextTick();
    expect(notifications.getUserActionNotified).toHaveLength(0);
  } finally {
    scope.stop();
  }
}, 5000);

test('a late response after leaving cannot restore a status or start another poll', async () => {
  const { scope, enabled, notifications } = startPage();

  try {
    await Bun.sleep(1);
    enabled.value = false;
    await nextTick();
    deferRequest = true;
    enabled.value = true;
    await nextTick();
    expect(lastSignal?.aborted).toBe(false);
    enabled.value = false;
    await nextTick();
    expect(lastSignal?.aborted).toBe(true);
    finishRequest?.({
      pending: true,
      revision: 'late',
      lastActivityAt: 1000,
      checkedAt: 100000
    });
    await Bun.sleep(3200);
    expect(requests).toBe(2);
    expect(notifications.getUserActionNotified).toHaveLength(0);
  } finally {
    scope.stop();
  }
}, 5000);

test('a fast recalculation completed between idle polls still requires reload', async () => {
  const { scope, notifications } = startPage(false);

  try {
    await Bun.sleep(1);
    expect(notifications.getUserActionNotified).toHaveLength(0);
    revision = 'finished-between-polls';
    await Bun.sleep(3200);
    expect(notifications.getUserActionNotified).toHaveLength(1);
    expect(notifications.getUserActionNotified[0].message).toBe(
      'Обновите страницу, чтобы увидеть актуальную информацию'
    );
  } finally {
    scope.stop();
  }
}, 5000);
