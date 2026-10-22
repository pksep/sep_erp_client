import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { defineComponent, h, ref, type RenderFunction } from 'vue';
import PushNotification from '@/UI/PushNotification.vue';
import { useProductionRecalculationNotification } from '@/extensions/use-production-recalculation-notification';
import { useNotificationsStore } from '@/stores/notifications';

const queue = vi.hoisted(() => ({ pending: true }));

vi.mock('@/api/production-recalculation', () => ({
  /** Возвращает управляемый статус очередей для настоящего composable. */
  fetchProductionRecalculationPending: async (): Promise<boolean> =>
    queue.pending
}));

const Fixture = defineComponent({
  /** Связывает опрос, настоящее хранилище и библиотечный компонент уведомления. */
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
});

afterAll(() => {
  Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
});

test('renders completion after busy queues and keeps it until the next recalculation', async () => {
  vi.useFakeTimers();
  queue.pending = true;
  const wrapper = mount(Fixture, { global: { plugins: [createPinia()] } });
  const description = '.notification-yui-kit__block-text';
  const completed =
    'Были произведены расчеты, возможно, данные не актуальны, обновите страницу.';

  try {
    await flushPromises();
    expect(wrapper.get(description).text()).toBe(
      'Выполняется перерасчёт производственных заданий'
    );
    queue.pending = false;
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.get(description).text()).toBe(completed);
    const completedElement = wrapper.get(description).element;

    // Одинаковые ответы не пересоздают popover и не сбрасывают выделенный текст.
    await vi.advanceTimersByTimeAsync(6000);
    expect(wrapper.get(description).element).toBe(completedElement);
    expect(wrapper.get(description).text()).toBe(completed);
    expect(wrapper.findAll('.push-notification-yui-kit')).toHaveLength(1);
    queue.pending = true;
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.get(description).text()).toBe(
      'Выполняется перерасчёт производственных заданий'
    );
    queue.pending = false;
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.get(description).text()).toBe(completed);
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
