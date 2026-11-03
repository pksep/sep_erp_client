import { expect, mock, test } from 'bun:test';
import { createPinia, setActivePinia } from 'pinia';
import { effectScope, nextTick, ref } from 'vue';
import { useNotificationsStore } from '../src/stores/notifications';
import type { IRecalculationTestPage } from './interface/production-recalculation-notification';

let pending = true;
let failRequest = false;
let requests = 0;
let lastSignal: AbortSignal | undefined;
let finishRequest: ((value: boolean) => void) | undefined;
let deferRequest = false;

mock.module('@/api/production-recalculation', () => ({
  /** Эмулирует статус очередей и управляемый ответ после навигации. */
  fetchProductionRecalculationPending: async (
    signal: AbortSignal
  ): Promise<boolean> => {
    requests++;
    lastSignal = signal;

    if (deferRequest) {
      return new Promise(resolve => {
        finishRequest = resolve;
      });
    }

    if (failRequest) throw new Error('offline');

    return pending;
  }
}));

const { useProductionRecalculationNotification } = await import(
  '../src/extensions/use-production-recalculation-notification'
);

/** Создаёт независимую сессию страницы с настоящим хранилищем уведомлений. */
const startPage = (): IRecalculationTestPage => {
  setActivePinia(createPinia());
  pending = true;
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

test('polling shows one status and removes it on confirmed completion', async () => {
  const { scope, notifications } = startPage();

  try {
    await Bun.sleep(1);
    expect(notifications.getUserActionNotified).toHaveLength(1);
    expect(notifications.getUserActionNotified[0].persistent).toBe(true);
    pending = false;
    await Bun.sleep(3200);
    expect(requests).toBe(2);
    expect(notifications.getUserActionNotified).toHaveLength(0);
  } finally {
    scope.stop();
  }
}, 5000);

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
    finishRequest?.(true);
    await Bun.sleep(3200);
    expect(requests).toBe(2);
    expect(notifications.getUserActionNotified).toHaveLength(0);
  } finally {
    scope.stop();
  }
}, 5000);
