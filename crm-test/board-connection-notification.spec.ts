import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  test,
  vi
} from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { EventEmitter } from 'node:events';
import { createPinia } from 'pinia';
import { defineComponent, h, reactive, ref, type RenderFunction } from 'vue';
import PushNotification from '@/UI/PushNotification.vue';
import { useNotificationsStore } from '@/stores/notifications';
import { useBoardSocket } from '@/views/TaskBoard/composables/useBoardSocket';
import { useBoardConnectionNotification } from '@/views/TaskBoard/composables/useBoardConnectionNotification';

const socketIo = vi.hoisted(() => ({ io: vi.fn() }));

vi.mock('socket.io-client', () => ({ io: socketIo.io }));
vi.mock('@/telemetry/otel-logs', () => ({
  telemetryError: vi.fn(),
  telemetryLog: vi.fn()
}));
vi.mock('@/utils/development-services', () => ({
  IS_BOARD_SERVICE_ENABLED: true
}));
vi.mock('@/stores/auth', () => ({
  /** Возвращает одну реактивную сессию для проверки очистки реального сокета. */
  useAuthStore: (): typeof auth => auth
}));

const auth = reactive({ _sessionRevision: 0 });
const socket = Object.assign(new EventEmitter(), {
  connected: false,
  active: true,
  io: new EventEmitter(),
  connect: vi.fn(),
  disconnect: vi.fn()
});

const Fixture = defineComponent({
  /** Связывает настоящий realtime-composable, хранилище и визуальные уведомления. */
  setup(): RenderFunction {
    const boardSocket = useBoardSocket();
    const clicks = ref(0);
    useBoardConnectionNotification(boardSocket.connectionState);
    boardSocket.connect();
    boardSocket.joinBoard(7);

    return () =>
      h('main', [
        h('button', { onClick: (): void => void clicks.value++ }, [
          `Действие на доске: ${clicks.value}`
        ]),
        h(PushNotification)
      ]);
  }
});

enableAutoUnmount(afterEach);

beforeAll(() => {
  // В jsdom проверяем настоящий рендер; отсутствие блокировки — ещё и в браузере.
  Object.defineProperty(HTMLElement.prototype, 'showPopover', {
    configurable: true,
    /** Отмечает вызов нативного открытия без подмены содержимого сообщения. */
    value(this: HTMLElement): void {
      this.setAttribute('data-popover-open', '');
    }
  });
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  socket.removeAllListeners();
  socket.io.removeAllListeners();
  socket.connected = false;
  socket.active = true;
  auth._sessionRevision = 0;
  socketIo.io.mockReturnValue(socket);
  vi.spyOn(console, 'info').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

afterAll(() => {
  Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
});

test('initial connection and its retries do not announce a lost established connection', async () => {
  const wrapper = mount(Fixture, { global: { plugins: [createPinia()] } });

  socket.emit('connect_error', new Error('initial connection unavailable'));
  await flushPromises();
  expect(wrapper.find('[role="status"]').exists()).toBe(false);
  socket.emit('connect');
  await flushPromises();
  expect(wrapper.find('[role="status"]').exists()).toBe(false);
});

test('lost connection shows one persistent loader while board actions remain available', async () => {
  const pinia = createPinia();
  const wrapper = mount(Fixture, { global: { plugins: [pinia] } });
  const notifications = useNotificationsStore(pinia);

  socket.emit('connect');
  socket.emit('disconnect', 'transport close');
  await flushPromises();
  const notice = wrapper.get('[role="status"]');
  expect(notice.attributes('popover')).toBe('manual');
  expect(notice.text()).toContain('Связь с доской прервана.');
  expect(notice.text()).toContain('Восстанавливаем соединение');
  expect(notice.findAll('.loader__circle')).toHaveLength(2);
  expect(notice.find('button').exists()).toBe(false);
  expect(wrapper.find('dialog, [inert]').exists()).toBe(false);

  for (let index = 0; index < 6; index++) {
    socket.emit('connect_error', new Error('still offline'));
    notifications.addUserActionNotified({
      id: index,
      title: 'Успешно',
      message: `Действие ${index}`,
      type: 's'
    });
  }
  await vi.advanceTimersByTimeAsync(60000);
  expect(notifications.getUserActionNotified).toHaveLength(1);
  expect(wrapper.findAll('[role="status"]')).toHaveLength(1);
  expect(wrapper.get('[role="status"]').element).toBe(notice.element);
  await wrapper.get('main > button').trigger('click');
  expect(wrapper.get('main > button').text()).toBe('Действие на доске: 1');

  socket.emit('connect');
  await flushPromises();
  expect(wrapper.find('[role="status"]').exists()).toBe(false);
  expect(notifications.getUserActionNotified).toHaveLength(0);

  // Следующий независимый обрыв снова отображается после успешного восстановления.
  socket.emit('disconnect', 'ping timeout');
  await flushPromises();
  expect(wrapper.findAll('[role="status"]')).toHaveLength(1);
});

test('server disconnect retains the existing retry and clears its notification on recovery', async () => {
  const wrapper = mount(Fixture, { global: { plugins: [createPinia()] } });

  socket.emit('connect');
  socket.emit('disconnect', 'io server disconnect');
  await flushPromises();
  const previousAttempts = socket.connect.mock.calls.length;
  await vi.advanceTimersByTimeAsync(2000);
  expect(socket.connect).toHaveBeenCalledTimes(previousAttempts + 1);
  expect(wrapper.findAll('[role="status"]')).toHaveLength(1);

  socket.emit('connect');
  await flushPromises();
  expect(wrapper.find('[role="status"]').exists()).toBe(false);
});

test('changing the auth session immediately clears the lost connection notification and retry', async () => {
  const pinia = createPinia();
  const wrapper = mount(Fixture, { global: { plugins: [pinia] } });
  const notifications = useNotificationsStore(pinia);

  socket.emit('connect');
  socket.emit('disconnect', 'io server disconnect');
  await flushPromises();
  expect(wrapper.find('[role="status"]').exists()).toBe(true);
  const previousAttempts = socket.connect.mock.calls.length;
  auth._sessionRevision++;
  expect(notifications.getUserActionNotified).toHaveLength(0);
  await vi.advanceTimersByTimeAsync(5000);
  expect(socket.connect).toHaveBeenCalledTimes(previousAttempts);
  expect(wrapper.find('[role="status"]').exists()).toBe(false);
});

test('leaving the board removes only its status and stops pending reconnect attempts', async () => {
  const pinia = createPinia();
  const wrapper = mount(Fixture, { global: { plugins: [pinia] } });
  const notifications = useNotificationsStore(pinia);

  notifications.addUserActionNotified({
    id: 'other-operation',
    title: 'Уведомление',
    message: 'Другая операция',
    type: 'i',
    persistent: true
  });
  socket.emit('connect');
  socket.emit('disconnect', 'io server disconnect');
  await flushPromises();
  const previousAttempts = socket.connect.mock.calls.length;
  wrapper.unmount();
  await vi.advanceTimersByTimeAsync(5000);
  expect(socket.connect).toHaveBeenCalledTimes(previousAttempts);
  expect(notifications.getUserActionNotified.map(item => item.id)).toEqual([
    'other-operation'
  ]);
});
