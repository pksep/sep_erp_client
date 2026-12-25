import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createPinia,
  disposePinia,
  getActivePinia,
  setActivePinia
} from 'pinia';

const { api, auth, sync, socket } = vi.hoisted(() => {
  const sync: { receive: (data: unknown) => void } = {
    receive: (): void => {}
  };
  vi.stubGlobal(
    'BroadcastChannel',
    class {
      onmessage: ((event: MessageEvent) => void) | null = null;

      constructor() {
        sync.receive = (data: unknown): void => {
          this.onmessage?.(new MessageEvent('message', { data }));
        };
      }
      /** Keeps read-all broadcasts local to the test. */
      postMessage(): void {}
    }
  );

  return {
    auth: { _sessionRevision: 1, getAuth: { token: 'test-token' } },
    sync,
    socket: { on: vi.fn(), disconnect: vi.fn() },
    api: {
      fetchUnreadCount:
        vi.fn<(signal?: AbortSignal) => Promise<{ count: number }>>(),
      markAllAsRead: vi.fn()
    }
  };
});

vi.mock('socket.io-client', () => ({ io: (): typeof socket => socket }));
vi.mock('@/stores/auth', () => ({ useAuthStore: (): typeof auth => auth }));
vi.mock('@/api/notification-api', () => ({ default: (): typeof api => api }));
vi.mock('@/utils/notification-service', () => ({
  IS_NOTIFICATION_SERVICE_ENABLED: true
}));
vi.mock('@/utils/notification-sound', () => ({
  playNotificationSound: vi.fn()
}));

import { useNotificationStore } from '@/stores/erp-notifications';

beforeEach((): void => {
  setActivePinia(createPinia());
  vi.resetAllMocks();
  auth._sessionRevision = 1;
});

afterEach((): void => {
  const pinia = getActivePinia();
  if (pinia) disposePinia(pinia);
  vi.restoreAllMocks();
});

describe('Unread refresh demand coalescing', () => {
  it('refreshes once when returning to the tab after repeated header mounts', async (): Promise<void> => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    const listeners = vi.spyOn(window, 'addEventListener');
    const store = useNotificationStore();
    api.fetchUnreadCount.mockResolvedValue({ count: 8 });

    try {
      for (let mount = 0; mount < 5; mount++) store.initCrossTabSync();

      window.dispatchEvent(new Event('visibilitychange'));
      expect(api.fetchUnreadCount).toHaveBeenCalledTimes(1);
      await vi.waitFor(() => expect(store.unreadCount).toBe(8));

      store.$dispose();
      window.dispatchEvent(new Event('visibilitychange'));
      expect(api.fetchUnreadCount).toHaveBeenCalledTimes(1);
    } finally {
      for (const [type, listener] of listeners.mock.calls) {
        if (type === 'visibilitychange')
          window.removeEventListener(type, listener);
      }
    }
  });

  it('refreshes the unread badge again when the socket reconnects', async (): Promise<void> => {
    const store = useNotificationStore();
    api.fetchUnreadCount
      .mockResolvedValueOnce({ count: 8 })
      .mockResolvedValueOnce({ count: 3 });
    store.setupWebSockets();

    const onConnect = socket.on.mock.calls.find(
      ([event]) => event === 'connect'
    )?.[1];
    expect(onConnect).toBeTypeOf('function');
    onConnect();
    await vi.waitFor(() => expect(store.unreadCount).toBe(8));
    onConnect();
    await vi.waitFor(() => expect(store.unreadCount).toBe(3));

    expect(api.fetchUnreadCount).toHaveBeenCalledTimes(2);
    store.cleanupWebSockets();
  });

  it('refreshes on visibility and cross-tab sync before a hanging older response completes', async (): Promise<void> => {
    const first = Promise.withResolvers<{ count: number }>();
    const visible = Promise.withResolvers<{ count: number }>();
    const syncing = Promise.withResolvers<{ count: number }>();
    api.fetchUnreadCount
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(visible.promise)
      .mockReturnValueOnce(syncing.promise)
      .mockResolvedValueOnce({ count: 6 });
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    const store = useNotificationStore();
    store.initCrossTabSync();
    store.unreadCount = 2;
    const pending = [store.loadUnreadCount(), store.loadUnreadCount()];
    const oldSignal = api.fetchUnreadCount.mock.calls[0][0];

    window.dispatchEvent(new Event('visibilitychange'));
    expect(api.fetchUnreadCount).toHaveBeenCalledTimes(2);
    expect(oldSignal?.aborted).toBe(true);
    visible.resolve({ count: 5 });
    await vi.waitFor(() => expect(store.unreadCount).toBe(5));

    sync.receive({ type: 'SYNC_UNREAD' });
    expect(api.fetchUnreadCount).toHaveBeenCalledTimes(3);
    sync.receive({ type: 'SYNC_UNREAD' });
    await vi.waitFor(() => expect(store.unreadCount).toBe(6));
    // Even a transport that ignores cancellation cannot overwrite the fresh badge.
    first.resolve({ count: 99 });
    syncing.resolve({ count: 98 });
    await Promise.all(pending);
    expect(store.unreadCount).toBe(6);
    expect(api.fetchUnreadCount).toHaveBeenCalledTimes(4);
  });

  it('replaces 20 overlapping reads with one active and one fresh trailing read', async (): Promise<void> => {
    const first = Promise.withResolvers<{ count: number }>();
    const trailing = Promise.withResolvers<{ count: number }>();
    api.fetchUnreadCount
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(trailing.promise);
    const store = useNotificationStore();
    store.unreadCount = 7;
    const pending = Array.from({ length: 20 }, () => store.loadUnreadCount());

    expect(api.fetchUnreadCount).toHaveBeenCalledTimes(1);
    first.resolve({ count: 8 });
    await Promise.resolve();

    expect(api.fetchUnreadCount).toHaveBeenCalledTimes(2);
    expect(store.unreadCount).toBe(7);
    trailing.resolve({ count: 27 });
    expect(await Promise.all(pending)).toEqual(Array(20).fill(27));
    expect(store.unreadCount).toBe(27);
  });

  it('does not drop a demand arriving during the trailing read or cache a completed count', async (): Promise<void> => {
    const first = Promise.withResolvers<{ count: number }>();
    const trailing = Promise.withResolvers<{ count: number }>();
    api.fetchUnreadCount
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(trailing.promise)
      .mockResolvedValueOnce({ count: 3 })
      .mockResolvedValueOnce({ count: 4 });
    const store = useNotificationStore();
    const pending = [store.loadUnreadCount(), store.loadUnreadCount()];
    first.resolve({ count: 1 });
    await Promise.resolve();
    pending.push(store.loadUnreadCount());
    trailing.resolve({ count: 2 });

    expect(await Promise.all(pending)).toEqual([3, 3, 3]);
    expect(api.fetchUnreadCount).toHaveBeenCalledTimes(3);
    expect(await store.loadUnreadCount()).toBe(4);
    expect(api.fetchUnreadCount).toHaveBeenCalledTimes(4);
  });

  it('preserves the last count on failure, services queued demand and allows later retry', async (): Promise<void> => {
    vi.spyOn(console, 'error').mockImplementation((): void => {});
    const first = Promise.withResolvers<{ count: number }>();
    api.fetchUnreadCount
      .mockReturnValueOnce(first.promise)
      .mockResolvedValueOnce({ count: 12 })
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ count: 13 });
    const store = useNotificationStore();
    store.unreadCount = 7;
    const pending = [store.loadUnreadCount(), store.loadUnreadCount()];
    first.reject(new Error('offline'));

    expect(await Promise.all(pending)).toEqual([12, 12]);
    expect(await store.loadUnreadCount()).toBe(12);
    expect(await store.loadUnreadCount()).toBe(13);
  });

  it('does not let an old session delay, overwrite or clear a new active read', async (): Promise<void> => {
    const old = Promise.withResolvers<{ count: number }>();
    const current = Promise.withResolvers<{ count: number }>();
    api.fetchUnreadCount
      .mockReturnValueOnce(old.promise)
      .mockReturnValueOnce(current.promise)
      .mockResolvedValueOnce({ count: 6 });
    const store = useNotificationStore();
    store.unreadCount = 2;
    const previous = [store.loadUnreadCount(), store.loadUnreadCount()];
    auth._sessionRevision++;
    const next = store.loadUnreadCount();
    expect(api.fetchUnreadCount).toHaveBeenCalledTimes(2);
    old.resolve({ count: 99 });
    await Promise.all(previous);
    expect(store.unreadCount).toBe(2);
    const queued = store.loadUnreadCount();
    expect(api.fetchUnreadCount).toHaveBeenCalledTimes(2);
    current.resolve({ count: 5 });

    expect(await Promise.all([next, queued])).toEqual([6, 6]);
    expect(store.unreadCount).toBe(6);
    expect(api.fetchUnreadCount).toHaveBeenCalledTimes(3);
  });

  it('keeps read-all authoritative and cancels pending demand while it is in progress', async (): Promise<void> => {
    const count = Promise.withResolvers<{ count: number }>();
    const read = Promise.withResolvers<{
      success: boolean;
      readBefore: string;
    }>();
    api.fetchUnreadCount.mockReturnValueOnce(count.promise);
    api.markAllAsRead.mockReturnValueOnce(read.promise);
    const store = useNotificationStore();
    store.unreadCount = 7;
    const counts = [store.loadUnreadCount(), store.loadUnreadCount()];
    const marking = store.markAllRead();
    count.resolve({ count: 99 });
    await Promise.all(counts);
    expect(store.unreadCount).toBe(7);
    expect(api.fetchUnreadCount).toHaveBeenCalledTimes(1);
    read.resolve({ success: true, readBefore: '2026-11-23T12:00:00Z' });
    await marking;
    expect(store.unreadCount).toBe(0);
    expect(store.markAllReadError).toBe('');
  });
});
