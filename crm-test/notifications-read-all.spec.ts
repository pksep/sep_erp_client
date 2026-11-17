import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { mount } from '@vue/test-utils';
import type { INotification } from '@/types/notification';

const { api, channel } = vi.hoisted(() => {
  const channel = {
    postMessage: vi.fn(),
    onmessage: null as ((event: MessageEvent) => void) | null
  };
  vi.stubGlobal(
    'BroadcastChannel',
    class {
      /** Возвращает контролируемый канал без настоящих фоновых соединений. */
      constructor() {
        return channel;
      }
    }
  );

  return {
    channel,
    api: {
      markAllAsRead: vi.fn(),
      markAsRead: vi.fn(),
      fetchUnreadCount: vi.fn(),
      fetchNotifications: vi.fn(),
      enrichNotifications: vi.fn()
    }
  };
});

vi.mock('@/api/notification-api', () => ({ default: (): typeof api => api }));
vi.mock('@/utils/notification-service', () => ({
  IS_NOTIFICATION_SERVICE_ENABLED: true
}));
vi.mock('@/utils/notification-sound', () => ({
  playNotificationSound: vi.fn()
}));

// Карточки связанных сущностей не участвуют в массовом прочтении уведомлений.
vi.mock('@/components/BaseDetal/ModalDetal.vue', () => ({ default: {} }));
vi.mock('@/components/BaseProduct/ModalProduct.vue', () => ({ default: {} }));
vi.mock('@/components/CbEd/ModalCbed.vue', () => ({ default: {} }));
vi.mock('@/components/Materials/ModalMaterialInformation.vue', () => ({
  default: {}
}));
vi.mock('@/components/FileBase/ModalOpenFile.vue', () => ({ default: {} }));

import { useNotificationStore } from '@/stores/erp-notifications';
import NotificationModal from '@/components/Notification/NotificationModal.vue';

const readBefore = '2026-10-22T10:00:00.000Z';

/** Создаёт уведомление без обращения к серверу или хранилищу бизнес-данных. */
function notification(
  uuid: string,
  createdAt = '2026-10-21T10:00:00Z'
): INotification {
  return {
    uuid,
    createdAt,
    id: 1,
    event: 'info',
    entityId: 1,
    entityType: 'detal',
    title: 'Тест',
    message: 'Уведомление',
    authorId: 1,
    userInfo: null,
    isRead: false,
    isSystem: true,
    changes: null
  };
}

beforeEach((): void => {
  vi.clearAllMocks();
  channel.onmessage = null;
  api.markAllAsRead.mockResolvedValue({
    success: true,
    affectedCount: 2000,
    readBefore
  });
  api.enrichNotifications.mockImplementation(
    async (items: INotification[]): Promise<INotification[]> => items
  );
});

describe('Прочитать все', () => {
  it('renders the button in the modal and reads unloaded notifications on click', async (): Promise<void> => {
    const store = useNotificationStore();
    store.unreadCount = 2000;
    const wrapper = mount(NotificationModal, {
      props: { open: true },
      global: {
        stubs: {
          ModalRight: { template: '<div><slot /><slot name="bottom" /></div>' },
          NotificationMessage: true,
          ModalDetal: true,
          ModalProduct: true,
          ModalCbed: true,
          ModalMaterialInformation: true,
          ModalOpenFile: true
        }
      }
    });

    try {
      const button = wrapper.get(
        '[data-testid="NotificationModal-Buttons-ReadAll"]'
      );
      expect(button.text()).toBe('Прочитать все');
      expect(button.attributes('disabled')).toBeUndefined();
      await button.trigger('click');

      expect(api.markAllAsRead).toHaveBeenCalledTimes(1);
      expect(api.markAsRead).not.toHaveBeenCalled();
      expect(store.unreadCount).toBe(0);
      expect(button.attributes('disabled')).toBeDefined();
    } finally {
      wrapper.unmount();
    }
  });

  it.each([2, 2000])(
    'uses one request for %i unread even with only one loaded page',
    async count => {
      const store = useNotificationStore();
      store.notifications = [notification('loaded')];
      store.unreadCount = count;

      await store.markAllRead();

      expect(api.markAllAsRead).toHaveBeenCalledTimes(1);
      expect(api.markAsRead).not.toHaveBeenCalled();
      expect(api.fetchNotifications).not.toHaveBeenCalled();
      expect(api.fetchUnreadCount).not.toHaveBeenCalled();
      expect(store.unreadCount).toBe(0);
      expect(store.notifications[0].isRead).toBe(true);
      expect(channel.postMessage).toHaveBeenCalledWith({
        type: 'MARK_ALL_READ',
        readBefore
      });
    }
  );

  it('blocks duplicate clicks while preserving new notifications after the server boundary', async () => {
    const store = useNotificationStore();
    store.notifications = [notification('old')];
    store.unreadCount = 2000;
    let complete!: (value: {
      success: boolean;
      affectedCount: number;
      readBefore: string;
    }) => void;
    api.markAllAsRead.mockReturnValueOnce(
      new Promise(resolve => {
        complete = resolve;
      })
    );

    const pending = store.markAllRead();
    await store.markAllRead();
    store.notifications.push(notification('new', '2026-10-22T10:00:01Z'));
    expect(store.isMarkingAllRead).toBe(true);
    complete({ success: true, affectedCount: 2000, readBefore });
    await pending;

    expect(api.markAllAsRead).toHaveBeenCalledTimes(1);
    expect(store.notifications.map(item => item.isRead)).toEqual([true, false]);
    expect(store.unreadCount).toBe(1);
    expect(store.isMarkingAllRead).toBe(false);
  });

  it('leaves unread state intact on failure and allows retry', async () => {
    const store = useNotificationStore();
    store.notifications = [notification('old')];
    store.unreadCount = 2000;
    api.markAllAsRead.mockRejectedValueOnce(new Error('offline'));
    vi.spyOn(console, 'error').mockImplementation((): void => {});

    await store.markAllRead();

    expect(store.notifications[0].isRead).toBe(false);
    expect(store.unreadCount).toBe(2000);
    expect(store.markAllReadError).toContain('Попробуйте ещё раз');
    expect(store.isMarkingAllRead).toBe(false);
    await store.markAllRead();
    expect(store.markAllReadError).toBe('');
    expect(store.unreadCount).toBe(0);
    vi.restoreAllMocks();
  });

  it('does not let an older unread-count response restore the badge', async () => {
    const store = useNotificationStore();
    let complete!: (value: { count: number }) => void;
    api.fetchUnreadCount.mockReturnValueOnce(
      new Promise(resolve => {
        complete = resolve;
      })
    );
    const pending = store.loadUnreadCount();
    await store.markAllRead();
    complete({ count: 2000 });
    await pending;

    expect(store.unreadCount).toBe(0);
  });

  it('restarts pagination after reordering, deduplicates rows and normalizes stale pages', async () => {
    const store = useNotificationStore();
    store.notifications = [notification('loaded')];
    await store.markAllRead();
    api.fetchNotifications.mockResolvedValueOnce([
      notification('loaded'),
      notification('previously-unloaded')
    ]);

    await store.loadMore();

    expect(api.fetchNotifications).toHaveBeenCalledWith(0);
    expect(store.notifications.map(item => item.uuid)).toEqual([
      'loaded',
      'previously-unloaded'
    ]);
    expect(store.unreadNotifications).toHaveLength(0);
  });

  it('updates the second tab and removes read popup notifications without HTTP', async () => {
    const store = useNotificationStore();
    store.notifications = [notification('old')];
    store.unreadCount = 2000;
    api.enrichNotifications.mockResolvedValueOnce([notification('popup')]);
    api.fetchUnreadCount.mockResolvedValue({ count: 2000 });
    store.enqueueNotification(notification('popup'));
    await store.flushQueue();
    expect(store.getPushNotifications).toHaveLength(1);
    store.initCrossTabSync();
    vi.clearAllMocks();

    channel.onmessage?.(
      new MessageEvent('message', {
        data: { type: 'MARK_ALL_READ', readBefore }
      })
    );

    expect(store.unreadCount).toBe(0);
    expect(store.unreadNotifications).toHaveLength(0);
    expect(store.getPushNotifications).toHaveLength(0);
    expect(api.markAllAsRead).not.toHaveBeenCalled();
    expect(api.fetchNotifications).not.toHaveBeenCalled();
  });

  it('advances past a full duplicate page after mass reading', async () => {
    const store = useNotificationStore();
    store.notifications = Array.from({ length: 20 }, (_, i) =>
      notification(`loaded-${i}`)
    );
    await store.markAllRead();
    api.fetchNotifications
      .mockResolvedValueOnce(
        Array.from({ length: 20 }, (_, i) => notification(`loaded-${i}`))
      )
      .mockResolvedValueOnce([notification('next-page')]);

    await store.loadMore();
    expect(store.notifications).toHaveLength(20);
    expect(store.hasMore).toBe(true);
    expect(store.paginationRevision).toBe(1);
    await store.loadMore();

    expect(api.fetchNotifications.mock.calls.map(call => call[0])).toEqual([
      0, 20
    ]);
    expect(store.notifications).toHaveLength(21);
    expect(store.notifications[20].isRead).toBe(true);
    expect(store.hasMore).toBe(false);
  });

  it('retains the existing single-notification read request', async () => {
    setActivePinia(createPinia());
    const store = useNotificationStore();
    store.notifications = [notification('single')];
    store.unreadCount = 2;

    await store.markRead('single');

    expect(api.markAsRead).toHaveBeenCalledWith('single');
    expect(api.markAllAsRead).not.toHaveBeenCalled();
    expect(store.unreadCount).toBe(1);
  });
});
