import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { defineComponent, h, ref, type RenderFunction } from 'vue';
import PushNotification from '@/UI/PushNotification.vue';
import { useProductionRecalculationNotification } from '@/extensions/use-production-recalculation-notification';
import { useNotificationsStore } from '@/stores/notifications';
import type { IProductionRecalculationStatus } from '@/api/interface/production-recalculation';

const queue = vi.hoisted(() => ({
  pending: true,
  revision: 'baseline',
  lastActivityAt: 1000,
  checkedAt: 100000,
  offline: false,
  calls: 0
}));

vi.mock('@/api/production-recalculation', () => ({
  /** Возвращает управляемый статус очередей для настоящего composable. */
  fetchProductionRecalculationStatus:
    async (): Promise<IProductionRecalculationStatus> => {
      queue.calls++;
      if (queue.offline) throw new Error('offline');

      return {
        pending: queue.pending,
        revision: queue.revision,
        lastActivityAt: queue.lastActivityAt,
        checkedAt: queue.checkedAt
      };
    }
}));

const Fixture = defineComponent({
  /** Связывает опрос, настоящее хранилище и компоненты уведомлений. */
  setup(): RenderFunction {
    useProductionRecalculationNotification(ref(true));

    return () => h(PushNotification);
  }
});

beforeAll(() => {
  // jsdom не реализует popover; содержимое рендерит настоящий YPushNotification.
  Object.defineProperty(HTMLElement.prototype, 'showPopover', {
    configurable: true,
    /** Отмечает открытие уведомления без подмены его текста или состояния. */
    value(this: HTMLElement): void {
      this.setAttribute('data-popover-open', '');
    }
  });
});

afterEach(() => {
  vi.useRealTimers();
  queue.pending = true;
  queue.revision = 'baseline';
  queue.lastActivityAt = 1000;
  queue.checkedAt = 100000;
  queue.offline = false;
  queue.calls = 0;
});

test('a completed fast job renders a reload notice even without any busy response', async () => {
  vi.useFakeTimers();
  queue.pending = false;
  const wrapper = mount(Fixture, { global: { plugins: [createPinia()] } });

  try {
    await flushPromises();
    expect(wrapper.findAll('.push-notification-yui-kit')).toHaveLength(0);
    queue.revision = 'new-completed-job';
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.get('[role="status"]').text()).toContain(
      'Данные могли измениться после выполнения расчётов.'
    );
    await vi.advanceTimersByTimeAsync(6000);
    expect(wrapper.findAll('.push-notification-yui-kit')).toHaveLength(1);
  } finally {
    wrapper.unmount();
  }
});

test('a completed job before the first successful response is detected after offline startup', async () => {
  vi.useFakeTimers();
  queue.pending = false;
  queue.offline = true;
  const wrapper = mount(Fixture, { global: { plugins: [createPinia()] } });

  try {
    await flushPromises();
    queue.lastActivityAt = 95000;
    queue.offline = false;
    await vi.advanceTimersByTimeAsync(10000);
    expect(queue.calls).toBe(2);
    expect(wrapper.get('[role="status"]').text()).toContain(
      'Данные могли измениться после выполнения расчётов.'
    );
  } finally {
    wrapper.unmount();
  }
});

test('reconnecting detects a completed job while an old revision was offline', async () => {
  vi.useFakeTimers();
  queue.pending = false;
  const wrapper = mount(Fixture, { global: { plugins: [createPinia()] } });

  try {
    await flushPromises();
    queue.offline = true;
    await vi.advanceTimersByTimeAsync(3000);
    queue.revision = 'completed-while-offline';
    queue.offline = false;
    await vi.advanceTimersByTimeAsync(10000);
    expect(wrapper.get('[role="status"]').text()).toContain(
      'Данные могли измениться после выполнения расчётов.'
    );
  } finally {
    wrapper.unmount();
  }
});

test('a fresh page does not warn about recalculations from before it opened', async () => {
  vi.useFakeTimers();
  queue.pending = false;
  const wrapper = mount(Fixture, { global: { plugins: [createPinia()] } });

  try {
    await flushPromises();
    await vi.advanceTimersByTimeAsync(6000);
    expect(queue.calls).toBe(3);
    expect(wrapper.findAll('.push-notification-yui-kit')).toHaveLength(0);
  } finally {
    wrapper.unmount();
  }
});

test('sequence changes in the same millisecond and cleared history also invalidate the page', async () => {
  vi.useFakeTimers();
  queue.pending = false;
  queue.revision = '1000-1|1000-0';
  const wrapper = mount(Fixture, { global: { plugins: [createPinia()] } });

  try {
    await flushPromises();
    queue.revision = '1000-2|1000-0';
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.findAll('.push-notification-yui-kit')).toHaveLength(1);
    queue.revision = '0-0|0-0';
    queue.lastActivityAt = 0;
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.findAll('.push-notification-yui-kit')).toHaveLength(1);
  } finally {
    wrapper.unmount();
  }
});

afterAll(() => {
  Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
});

test('renders completion after busy queues and keeps it until the next recalculation', async () => {
  vi.useFakeTimers();
  queue.pending = true;
  const wrapper = mount(Fixture, { global: { plugins: [createPinia()] } });
  const description = '.loading-notification__text span:last-child';
  const completed = 'Обновите страницу, чтобы увидеть актуальную информацию';

  try {
    await flushPromises();
    expect(wrapper.get(description).text()).toBe(
      'Подождите, выполняется перерасчёт производственных заданий…'
    );
    const pendingNotice = wrapper.get('[role="status"]');
    expect(
      pendingNotice.findAll('.loading-notification__text span')
    ).toHaveLength(1);
    expect(pendingNotice.attributes('popover')).toBe('manual');
    expect(
      pendingNotice.findAll('.push-notification__info #info')
    ).toHaveLength(1);
    expect(pendingNotice.findAll('.loader__circle')).toHaveLength(2);
    expect(
      pendingNotice.find('[aria-label="Закрыть уведомление"]').exists()
    ).toBe(true);
    expect(pendingNotice.find('.push-notification__reload').exists()).toBe(
      false
    );

    // Опрос не пересоздаёт активную плашку и не скрывает её по обычному таймеру.
    await vi.advanceTimersByTimeAsync(6000);
    expect(wrapper.get('[role="status"]').element).toBe(pendingNotice.element);
    expect(wrapper.findAll('.push-notification-yui-kit')).toHaveLength(1);

    queue.pending = false;
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.get(description).text()).toBe(completed);
    const notice = wrapper.get('[role="status"]');
    expect(notice.attributes('popover')).toBe('manual');
    expect(notice.findAll('.push-notification__info #info')).toHaveLength(1);
    expect(notice.text()).toContain(
      'Данные могли измениться после выполнения расчётов.'
    );
    expect(notice.get('.push-notification__reload').text()).toBe('Обновить');
    expect(notice.find('[aria-label="Закрыть уведомление"]').exists()).toBe(
      true
    );
    expect(notice.find('.loader__circle').exists()).toBe(false);
    const completedElement = wrapper.get(description).element;

    // Одинаковые ответы не пересоздают popover и не сбрасывают выделенный текст.
    await vi.advanceTimersByTimeAsync(6000);
    expect(wrapper.get(description).element).toBe(completedElement);
    expect(wrapper.get(description).text()).toBe(completed);
    expect(wrapper.findAll('.push-notification-yui-kit')).toHaveLength(1);
    queue.pending = true;
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.get(description).text()).toBe(
      'Подождите, выполняется перерасчёт производственных заданий…'
    );
    expect(
      wrapper.get('[role="status"]').findAll('.loader__circle')
    ).toHaveLength(2);
    expect(wrapper.find('.push-notification__reload').exists()).toBe(false);
    queue.pending = false;
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.get(description).text()).toBe(completed);
  } finally {
    wrapper.unmount();
  }
});

test('closing completion keeps it hidden through idle polls and network recovery, then a new revision shows it again', async () => {
  vi.useFakeTimers();
  const wrapper = mount(Fixture, { global: { plugins: [createPinia()] } });

  try {
    await flushPromises();
    queue.pending = false;
    await vi.advanceTimersByTimeAsync(3000);
    await wrapper.get('[aria-label="Закрыть уведомление"]').trigger('click');
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
    await vi.advanceTimersByTimeAsync(6000);
    expect(wrapper.find('.push-notification-yui-kit').exists()).toBe(false);

    queue.offline = true;
    await vi.advanceTimersByTimeAsync(3000);
    queue.offline = false;
    await vi.advanceTimersByTimeAsync(10000);
    expect(wrapper.find('.push-notification-yui-kit').exists()).toBe(false);

    // Даже короткий новый расчёт без busy-ответа снова требует обновления данных.
    queue.revision = 'completed-after-dismissal';
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.findAll('[role="status"]')).toHaveLength(1);
  } finally {
    wrapper.unmount();
  }
});

test('closing completion preserves other notifications and the next busy-to-idle transition', async () => {
  vi.useFakeTimers();
  const pinia = createPinia();
  const wrapper = mount(Fixture, { global: { plugins: [pinia] } });
  const notifications = useNotificationsStore(pinia);

  try {
    await flushPromises();
    queue.pending = false;
    await vi.advanceTimersByTimeAsync(3000);
    notifications.addUserActionNotified({
      id: 'other-operation',
      title: 'Уведомление',
      message: 'Другая операция',
      type: 'i',
      persistent: true
    });
    await flushPromises();
    await wrapper.get('[aria-label="Закрыть уведомление"]').trigger('click');
    expect(notifications.getUserActionNotified.map(item => item.id)).toEqual([
      'other-operation'
    ]);

    // Проверяем переход даже с той же ревизией в ответе сервера.
    queue.pending = true;
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.text()).toContain(
      'Подождите, выполняется перерасчёт производственных заданий…'
    );
    queue.pending = false;
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.findAll('[aria-label="Закрыть уведомление"]')).toHaveLength(
      1
    );
  } finally {
    wrapper.unmount();
  }
});

test('a reload preview with an empty message still shows the full update instruction', async () => {
  const pinia = createPinia();
  const wrapper = mount(PushNotification, { global: { plugins: [pinia] } });
  const notifications = useNotificationsStore(pinia);

  try {
    // Вызов из консоли может передать только заголовок плашки обновления.
    notifications.addUserActionNotified({
      id: 'recalculation-preview',
      title: 'Данные могли измениться после выполнения расчётов.',
      message: '',
      type: 'i',
      persistent: true,
      reload: true
    });
    await flushPromises();
    const notice = wrapper.get('[role="status"]');
    expect(notice.text()).toContain(
      'Данные могли измениться после выполнения расчётов.'
    );
    expect(
      notice.get('.loading-notification__text span:last-child').text()
    ).toBe('Обновите страницу, чтобы увидеть актуальную информацию');
    await notice.get('[aria-label="Закрыть уведомление"]').trigger('click');
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
  } finally {
    wrapper.unmount();
  }
});

test('ordinary notifications keep their instance on updates and expire as before', async () => {
  vi.useFakeTimers();
  const pinia = createPinia();
  const wrapper = mount(PushNotification, { global: { plugins: [pinia] } });
  const notifications = useNotificationsStore(pinia);

  try {
    notifications.addUserActionNotified({
      id: 'ordinary-action',
      title: 'Успешно',
      message: 'Сохранено',
      type: 's'
    });
    await flushPromises();
    const element = wrapper.get('.push-notification-yui-kit').element;

    notifications.addUserActionNotified({
      id: 'ordinary-action',
      title: 'Успешно',
      message: 'Сохранено повторно',
      type: 's'
    });
    await flushPromises();
    expect(wrapper.get('.push-notification-yui-kit').element).toBe(element);
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.findAll('.push-notification-yui-kit')).toHaveLength(0);
  } finally {
    wrapper.unmount();
  }
});
