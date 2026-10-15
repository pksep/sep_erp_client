import { beforeEach, expect, mock, test } from 'bun:test';
import { createPinia, setActivePinia } from 'pinia';
import type { ChatNotificationSummary } from '../src/stores/interface/chat-notifications.interface';

let account = { id: 1, token: 'test-token' };
const responses: Array<Promise<ChatNotificationSummary>> = [];
const sound = mock(async (): Promise<void> => {});

mock.module('@/stores/auth', () => ({
  useAuthStore: () => ({ getAuth: account })
}));
mock.module('@/utils/api/notification-api', () => ({
  default: { get: (): Promise<ChatNotificationSummary> => responses.shift()! }
}));
mock.module('@/utils/notification-sound', () => ({
  playNotificationSound: sound
}));

const { useChatNotificationsStore } = await import(
  '../src/stores/chat-notifications'
);

/** Создаёт серверный ответ с произвольным количеством непрочитанных сообщений. */
const summary = (
  ids: string[],
  count = ids.length,
  mutedIds: string[] = []
): ChatNotificationSummary => ({
  unreadCount: count,
  mutedOnly: count > 0 && ids.every(id => mutedIds.includes(id)),
  notifications: ids.map(messageId => ({
    source: 'local-chat',
    messageId,
    topicId: 'topic',
    topicType: 'DM',
    title: 'Отправитель',
    body: 'Сообщение',
    createdAt: '2026-10-15T10:00:00Z',
    isMuted: mutedIds.includes(messageId)
  }))
});

beforeEach(() => {
  setActivePinia(createPinia());
  responses.length = 0;
  account = { id: 1, token: 'test-token' };
  sound.mockClear();
});

test('mute меняет цифру без звука; смешанные сообщения сохраняют активный цвет', async () => {
  const store = useChatNotificationsStore();
  responses.push(Promise.resolve(summary(['muted'], 1, ['muted'])));
  await store.load(true);
  expect(store.unreadCount).toBe(1);
  expect(store.mutedOnly).toBe(true);
  expect(sound).not.toHaveBeenCalled();
  responses.push(Promise.resolve(summary(['muted', 'active'], 2, ['muted'])));
  await store.load(true);
  expect(store.mutedOnly).toBe(false);
  expect(store.unreadCount).toBe(2);
  expect(sound).toHaveBeenCalledTimes(1);
  responses.push(Promise.resolve(summary(['muted'], 1, ['muted'])));
  await store.load();
  expect(store.mutedOnly).toBe(true);
  expect(store.unreadCount).toBe(1);
  expect(sound).toHaveBeenCalledTimes(1);
});

test('переключение mute перекрашивает старый счётчик и не воспроизводит звук', async () => {
  const store = useChatNotificationsStore();
  responses.push(Promise.resolve(summary(['message'])));
  await store.load(true);
  expect(sound).toHaveBeenCalledTimes(1);
  responses.push(Promise.resolve(summary(['message'], 1, ['message'])));
  await store.load();
  expect(store.mutedOnly).toBe(true);
  responses.push(Promise.resolve(summary(['message'])));
  await store.load();
  expect(store.mutedOnly).toBe(false);
  expect(sound).toHaveBeenCalledTimes(1);
  store.reset();
  expect(store.mutedOnly).toBe(false);
});

test('событие muted-сообщения не озвучивает старое активное сообщение, вернувшееся в preview', async () => {
  const store = useChatNotificationsStore();
  responses.push(Promise.resolve(summary(['recent'], 5, ['recent'])));
  await store.load();
  responses.push(
    Promise.resolve(summary(['muted', 'old-active'], 2, ['muted']))
  );
  await store.load(true, { source: 'local-chat', messageId: 'muted' });
  expect(store.unreadCount).toBe(2);
  expect(store.mutedOnly).toBe(false);
  expect(sound).not.toHaveBeenCalled();
});

test('восстановление показывает полный счётчик без звука', async () => {
  responses.push(Promise.resolve(summary(['old'], 120)));
  const store = useChatNotificationsStore();
  await store.load();
  expect(store.unreadCount).toBe(120);
  expect(sound).not.toHaveBeenCalled();
});

test('новое сообщение обновляет счётчик и звучит один раз при повторной доставке', async () => {
  const store = useChatNotificationsStore();
  responses.push(Promise.resolve(summary(['old'])));
  await store.load();
  responses.push(Promise.resolve(summary(['new', 'old'])));
  await store.load(true);
  expect(store.unreadCount).toBe(2);
  expect(sound).toHaveBeenCalledTimes(1);
  responses.push(Promise.resolve(summary(['new', 'old'])));
  await store.load(true);
  expect(store.unreadCount).toBe(2);
  expect(sound).toHaveBeenCalledTimes(1);
});

test('прочтение обновляет счётчик без звука для старого сообщения из следующей страницы', async () => {
  const store = useChatNotificationsStore();
  responses.push(Promise.resolve(summary(['new', 'old'], 5)));
  await store.load(true);
  responses.push(Promise.resolve(summary(['old', 'older'], 4)));
  await store.load();
  expect(store.unreadCount).toBe(4);
  expect(sound).toHaveBeenCalledTimes(1);
});

test('запоздавший ответ предыдущего аккаунта не возвращает чужие уведомления', async () => {
  let resolveOld!: (value: ChatNotificationSummary) => void;
  responses.push(
    new Promise(resolve => {
      resolveOld = resolve;
    })
  );
  const store = useChatNotificationsStore();
  const oldRequest = store.load(true);
  account = { id: 2, token: 'other-token' };
  store.reset();
  responses.push(Promise.resolve(summary([])));
  await store.load();
  resolveOld(summary(['private-message']));
  await oldRequest;
  expect(store.unreadCount).toBe(0);
  expect(sound).not.toHaveBeenCalled();
});
