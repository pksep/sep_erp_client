import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import type {
  ITaskActivityEvent,
  ITaskActivityQuery
} from '@/views/TaskBoard/interface/task-activity';
import type { INotification } from '@/types/notification';

const harness = vi.hoisted(() => ({
  auth: { _sessionRevision: 0, getAuth: { id: 17 } },
  fetch: vi.fn(),
  counts: vi.fn(),
  read: vi.fn()
}));

vi.mock('@/stores/auth', () => ({
  useAuthStore: (): typeof harness.auth => harness.auth
}));
vi.mock('@/api/board', () => ({
  default: () => ({
    fetchTaskActivity: harness.fetch,
    fetchTaskActivityCounts: harness.counts,
    readTaskActivity: harness.read
  })
}));
vi.mock('@/stores/task-board-projects', async () => {
  const { defineStore } = await import('pinia');

  return {
    useTaskBoardProjectsStore: defineStore('notification-test-projects', {
      state: () => ({ usersOptions: [] })
    })
  };
});
vi.mock('@/UI/Avatar/Avatar.vue', () => ({
  default: { template: '<span data-testid="Avatar" />' }
}));
// События доски не должны загружать или открывать карточки ERP-сущностей.
vi.mock('@/components/BaseDetal/ModalDetal.vue', () => ({
  default: { template: '<span hidden />' }
}));
vi.mock('@/components/BaseProduct/ModalProduct.vue', () => ({
  default: { template: '<span hidden />' }
}));
vi.mock('@/components/CbEd/ModalCbed.vue', () => ({
  default: { template: '<span hidden />' }
}));
vi.mock('@/components/Materials/ModalMaterialInformation.vue', () => ({
  default: { template: '<span hidden />' }
}));
vi.mock('@/components/FileBase/ModalOpenFile.vue', () => ({
  default: { template: '<span hidden />' }
}));

import { useTaskActivityStore } from '@/stores/task-activity';
import { useNotificationsStore } from '@/stores/notifications';
import TaskActivityNotification from '@/views/TaskBoard/TaskActivityNotification.vue';
import NotificationPushMessage from '@/components/Notification/NotificationPushMessage.vue';
import NotificationMessage from '@/components/Notification/NotificationMessage.vue';

let records: ITaskActivityEvent[] = [];

/** Создаёт событие с настоящим контрактом, включая безопасно отображаемое имя задачи. */
function event(id: number, taskId = 42): ITaskActivityEvent {
  return {
    id,
    taskId,
    taskProjectId: 1,
    projectId: 1,
    projectPrefix: 'TEST',
    taskNumber: taskId,
    taskTitle: 'Новая задача <img src=x onerror=alert(1)>',
    entityId: String(taskId),
    entityType: 'task',
    actionType: 'updated',
    notificationKind: 'assigned',
    actorUserId: 7,
    actor: { id: 7, login: 'Иванов Иван Иванович', initial: null, image: null },
    changes: [
      { field: 'title', before: 'Старое название', after: 'Новое название' }
    ],
    metadata: {},
    createdAt: '2025-01-15T12:35:00Z',
    readAt: null,
    isRecipient: true
  };
}

beforeEach((): void => {
  vi.clearAllMocks();
  harness.auth._sessionRevision = 0;
  records = [event(10)];
  harness.fetch.mockImplementation(async (query: ITaskActivityQuery = {}) => {
    const items = records
      .filter(item => query.afterId === undefined || item.id > query.afterId)
      .sort((left, right) =>
        query.afterId === undefined ? right.id - left.id : left.id - right.id
      );
    const page = items.slice(0, 20);

    return {
      ok: true,
      status: 200,
      data: {
        items: structuredClone(page),
        nextCursor: items.length > 20 ? page[page.length - 1].id : null,
        accessibleProjectIds: [1],
        notificationSince: { assigned: '2025-01-01T00:00:00Z' }
      }
    };
  });
  harness.counts.mockResolvedValue({
    ok: true,
    status: 200,
    data: { total: 0, projects: {} }
  });
  harness.read.mockResolvedValue({
    ok: true,
    status: 200,
    data: { throughEventId: 11 }
  });
});

describe('task activity push notifications', () => {
  it('starts silently and receives personal events outside the projects page without changing the history scope', async (): Promise<void> => {
    const activity = useTaskActivityStore();
    activity.scope = 'all';
    await activity.refreshNotifications();
    expect(activity.pushNotifications).toEqual([]);
    records.push(event(11));
    activity.invalidateNotification(11);
    await activity.refreshNotifications();
    expect(activity.pushNotifications.map(item => item.id)).toEqual([11]);
    expect(harness.fetch).toHaveBeenLastCalledWith({
      scope: 'notifications',
      afterId: 10
    });
    expect(activity.scope).toBe('all');
    expect(activity.events).toEqual([]);
    await activity.refreshNotifications();
    activity.invalidateNotification(11);
    await activity.refreshNotifications();
    expect(activity.pushNotifications.map(item => item.id)).toEqual([11]);
  });

  it('скрывает показанную карточку после отключения подписки и пропускает события без разрешения', async (): Promise<void> => {
    const activity = useTaskActivityStore();
    await activity.refreshNotifications();
    records.push(event(11));
    await activity.refreshNotifications();
    expect(activity.pushNotifications.map(item => item.id)).toEqual([11]);
    harness.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      data: {
        items: [event(12)],
        nextCursor: null,
        accessibleProjectIds: [1],
        notificationSince: {}
      }
    });
    await activity.refreshNotifications();
    expect(activity.pushNotifications).toEqual([]);
  });

  it('handles pagination and a late commit with a smaller id without replaying old events', async (): Promise<void> => {
    const activity = useTaskActivityStore();
    await activity.refreshNotifications();
    records.push(
      ...Array.from({ length: 23 }, (_, index) => event(index + 12))
    );
    activity.invalidateNotification(12);
    await activity.refreshNotifications();
    expect(activity.hasMoreNotifications).toBe(true);
    await activity.refreshNotifications();
    expect(activity.hasMoreNotifications).toBe(false);
    expect(activity.pushNotifications[0].id).toBe(34);
    records.push(event(11));
    activity.invalidateNotification(11);
    await activity.refreshNotifications();
    expect(activity.seenNotificationIds).toContain(11);
    expect(new Set(activity.pushNotifications.map(item => item.id)).size).toBe(
      activity.pushNotifications.length
    );
  });

  it('does not replay unloaded old history when a delayed event predates the initial boundary', async (): Promise<void> => {
    records = Array.from({ length: 40 }, (_, index) => event(index + 1)).filter(
      item => item.id !== 19
    );
    const activity = useTaskActivityStore();
    await activity.refreshNotifications();
    expect(activity.notificationBaseline).toBe(40);
    records.push(event(19));
    activity.invalidateNotification(19);
    await activity.refreshNotifications();
    await activity.refreshNotifications();
    expect(activity.pushNotifications.map(item => item.id)).toEqual([19]);
  });

  it('keeps an event received while another delivery request is in flight', async (): Promise<void> => {
    const activity = useTaskActivityStore();
    await activity.refreshNotifications();
    let finish!: (value: unknown) => void;
    harness.fetch.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const request = activity.refreshNotifications();
    records.push(event(11), event(12));
    activity.invalidateNotification(12);
    finish({
      ok: true,
      status: 200,
      data: {
        items: [event(11)],
        nextCursor: null,
        accessibleProjectIds: [1],
        notificationSince: { assigned: '2025-01-01T00:00:00Z' }
      }
    });
    await request;
    expect(activity.hasMoreNotifications).toBe(true);
    await activity.refreshNotifications();
    expect(activity.pushNotifications.map(item => item.id)).toEqual([12, 11]);
  });

  it('closes only confirmed earlier notifications of the task and preserves them on a failed read', async (): Promise<void> => {
    const activity = useTaskActivityStore();
    await activity.refreshNotifications();
    records.push(event(11), event(12), event(13, 43));
    await activity.refreshNotifications();
    harness.read.mockResolvedValueOnce({ ok: false, status: 500, data: null });
    expect(await activity.markTaskRead(42, 11)).toBe(false);
    expect(activity.pushNotifications.map(item => item.id)).toEqual([
      13, 12, 11
    ]);
    expect(await activity.markTaskRead(42, 11)).toBe(true);
    expect(harness.read).toHaveBeenLastCalledWith({
      taskId: 42,
      throughEventId: 11
    });
    expect(activity.pushNotifications.map(item => item.id)).toEqual([13, 12]);
  });

  it('synchronizes read state and access revocation without showing read events', async (): Promise<void> => {
    const activity = useTaskActivityStore();
    await activity.refreshNotifications();
    records.push(event(11), { ...event(12), readAt: '2025-01-15T13:00:00Z' });
    await activity.refreshNotifications();
    expect(activity.pushNotifications.map(item => item.id)).toEqual([11]);
    records[1].readAt = '2025-01-15T13:00:00Z';
    activity.invalidateNotification(undefined, true);
    await activity.refreshNotifications();
    expect(activity.pushNotifications).toEqual([]);
    records.push(event(13));
    await activity.refreshNotifications();
    harness.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      data: { items: [], nextCursor: null, accessibleProjectIds: [] }
    });
    await activity.refreshNotifications();
    expect(activity.pushNotifications).toEqual([]);
  });

  it('shows a delayed unread commit even when its id is below an earlier read boundary', async (): Promise<void> => {
    const activity = useTaskActivityStore();
    await activity.refreshNotifications();
    records.push(event(11));
    await activity.refreshNotifications();
    await activity.markTaskRead(42, 11);
    await flushPromises();
    expect(activity.pushNotifications).toEqual([]);
    records.push(event(9));
    activity.invalidateNotification(9);
    await activity.refreshNotifications();
    expect(activity.pushNotifications.map(item => item.id)).toEqual([9]);
  });

  it('retries a failed delivery and rejects responses from a previous session', async (): Promise<void> => {
    const activity = useTaskActivityStore();
    await activity.refreshNotifications();
    records.push(event(11));
    activity.invalidateNotification(11);
    harness.fetch.mockRejectedValueOnce(new Error('offline'));
    await activity.refreshNotifications();
    expect(activity.pendingNotificationCursor).toBe(10);
    await activity.refreshNotifications();
    expect(activity.pushNotifications.map(item => item.id)).toEqual([11]);

    let finish!: (value: unknown) => void;
    harness.fetch.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const request = activity.refreshNotifications();
    activity.resetSessionState();
    harness.auth._sessionRevision++;
    finish({
      ok: true,
      status: 200,
      data: { items: [event(12)], nextCursor: null }
    });
    await request;
    expect(activity.pushNotifications).toEqual([]);
    expect(activity.notificationCursor).toBeNull();
  });

  it('renders the author, project link and canonical description, and keeps failed reads visible', async (): Promise<void> => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/projects', component: { template: '<div />' } }]
    });
    await router.push('/projects');
    const activity = useTaskActivityStore();
    activity.notificationCursor = 11;
    activity.pushNotifications = [event(11)];
    harness.read.mockResolvedValueOnce({ ok: false, status: 500, data: null });
    const wrapper = mount(TaskActivityNotification, {
      props: { event: event(11) },
      global: { plugins: [pinia, router] }
    });

    try {
      await flushPromises();
      expect(wrapper.text()).toContain('Иванов И.И.');
      expect(wrapper.text()).toContain('Проекты:');
      expect(wrapper.text()).toContain('Новое название');
      expect(wrapper.find('img').exists()).toBe(false);
      const link = wrapper.get('a');
      expect(link.attributes('href')).toBe(
        '/projects?view=main&taskProject=1&task=42'
      );
      expect(link.text()).toContain('<img src=x onerror=alert(1)>');
      await wrapper
        .get('[data-testid="TaskActivityNotification-11-Read"]')
        .trigger('click');
      await flushPromises();
      expect(harness.read).toHaveBeenCalledWith({
        taskId: 42,
        throughEventId: 11
      });
      expect(activity.pushNotifications).toHaveLength(1);
      expect(
        useNotificationsStore().getUserActionNotified[0].message
      ).toContain('Не удалось отметить');
    } finally {
      wrapper.unmount();
    }
  });

  it('shows task cards in the shared popup without requiring an ERP notification', async (): Promise<void> => {
    const pinia = createPinia();
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/projects', component: { template: '<div />' } }]
    });
    await router.push('/projects');
    const wrapper = mount(NotificationPushMessage, {
      props: {
        open: true,
        notifications: [],
        taskNotifications: [event(11), event(12), event(13), event(14)]
      },
      global: { plugins: [pinia, router] }
    });

    try {
      await flushPromises();
      expect(wrapper.findAllComponents(TaskActivityNotification)).toHaveLength(
        3
      );
      expect(harness.read).not.toHaveBeenCalled();
      await wrapper.setProps({ open: false });
      expect(
        wrapper.find('[data-testid="NotificationPushMessage"]').exists()
      ).toBe(false);
    } finally {
      wrapper.unmount();
    }
  });

  it('preserves the default ERP notification content and read event when slots are not supplied', async (): Promise<void> => {
    const notification: INotification = {
      id: 1,
      uuid: 'erp-existing',
      event: 'info',
      entityId: 1,
      entityType: 'detal',
      title: 'Существующее уведомление ERP',
      message: 'Описание действия ERP',
      changes: null,
      authorId: 7,
      userInfo: { id: 7, name: 'Иванов Иван Иванович', avatar: null },
      isRead: false,
      isSystem: false,
      createdAt: '2025-01-15T12:35:00Z'
    };
    const wrapper = mount(NotificationMessage, { props: { notification } });

    try {
      expect(wrapper.text()).toContain(notification.title);
      expect(wrapper.text()).toContain(notification.message);
      expect(wrapper.find('.modal-notification-icon').exists()).toBe(true);
      await wrapper
        .get('[data-testid="NotificationMessage-erp-existing-ReadButton"]')
        .trigger('click');
      expect(wrapper.emitted('read')).toHaveLength(1);
      expect(harness.read).not.toHaveBeenCalled();
    } finally {
      wrapper.unmount();
    }
  });
});
