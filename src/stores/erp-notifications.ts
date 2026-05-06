import { defineStore } from 'pinia';
import useNotificationApi, { type INotification } from '@/api/notification-api';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from './auth';
import { v4 as uuidv4 } from 'uuid';
import {
  IS_NOTIFICATION_SERVICE_ENABLED,
  NOTIFICATION_SERVICE_URL
} from '@/utils/notification-service';

const api = useNotificationApi();

const bc = new BroadcastChannel('notifications-channel');

const TAB_ID = uuidv4();

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    _notifications: [] as INotification[],
    _unreadCount: 0,
    _isModalOpen: false,
    _isLoading: false,
    _socket: null as Socket | null,

    _notificationQueue: [] as INotification[],
    _queueTimer: null as ReturnType<typeof setTimeout> | null,

    _hasMore: true,
    _pageSize: 20,
    _lastUnreadRequestId: 0,
    _broadcastTimer: null as ReturnType<typeof setTimeout> | null
  }),

  getters: {
    allSortedNotifications: state => {
      return [...state._notifications].sort((a, b) => {
        if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
    },

    unreadNotifications: state => {
      return [...state._notifications]
        .filter(n => !n.isRead)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    },

    readNotifications: state => {
      return [...state._notifications]
        .filter(n => n.isRead)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    },

    getNotifications: state => state._notifications,
    hasMore: state => state._hasMore,

    getUnreadCount: state => state._unreadCount,
    isModalOpen: state => state._isModalOpen,
    isLoading: state => state._isLoading
  },

  actions: {
    /**
     * Cross-tab synchronization setup
     */
    initCrossTabSync() {
      bc.onmessage = event => {
        if (!event.data) return;

        if (event.data.from === TAB_ID) return;

        if (event.data.type === 'UNREAD_UPDATED') {
          this.setUnreadCount(event.data.count);
        }

        if (event.data.type === 'SYNC_UNREAD') {
          this.loadUnreadCount();
        }

        if (event.data.type === 'SYNC_NOTIFICATIONS') {
          this.loadNotifications();
        }
      };

      window.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          this.loadUnreadCount();
        }
      });
    },

    setUnreadCount(count: number) {
      this._unreadCount = count;
    },

    syncUnreadCount(count: number) {
      this.setUnreadCount(count);
      this.broadcastUnread(count);
    },

    broadcastUnread(count: number) {
      if (this._broadcastTimer) {
        clearTimeout(this._broadcastTimer);
      }

      this._broadcastTimer = setTimeout(() => {
        bc.postMessage({
          type: 'UNREAD_UPDATED',
          count,
          from: TAB_ID
        });
      }, 50);
    },

    resetPagination() {
      this._hasMore = true;
      this._notifications = [];
    },

    async loadMore() {
      if (this._isLoading) return;

      this._isLoading = true;

      try {
        const offset = this._notifications.length;

        const batch = await api.fetchNotifications(offset);
        const enriched = await api.enrichNotifications(batch);

        const sorted = enriched.sort((a, b) => {
          if (a.isRead !== b.isRead) {
            return a.isRead ? 1 : -1;
          }
          return (
            new Date(b.createdAt as string).getTime() -
            new Date(a.createdAt as string).getTime()
          );
        });

        this._notifications.push(...sorted);

        this._hasMore = batch.length >= this._pageSize;
      } catch (err) {
        console.error('Ошибка loadMore:', err);
      } finally {
        this._isLoading = false;
      }
    },

    async loadNotifications(offset = 0) {
      this._isLoading = true;

      try {
        if (offset === 0) {
          this.resetPagination();
        }

        const batch = await api.fetchNotifications(offset);
        const enriched = await api.enrichNotifications(batch);
        this._notifications = enriched.sort((a, b) => {
          if (a.isRead !== b.isRead) {
            return a.isRead ? 1 : -1;
          }
          return (
            new Date(b.createdAt as string).getTime() -
            new Date(a.createdAt as string).getTime()
          );
        });

        this._hasMore = batch.length >= this._pageSize;
      } catch (err) {
        console.error('Ошибка загрузки уведомлений:', err);
      } finally {
        this._isLoading = false;
      }
    },

    enqueueNotification(notification: INotification) {
      this._notificationQueue.push(notification);

      if (!this._queueTimer) {
        this._queueTimer = setTimeout(() => this.flushQueue(), 100);
      }
    },

    async flushQueue() {
      const batch = [...this._notificationQueue];
      this._notificationQueue.length = 0;
      this._queueTimer = null;

      try {
        const enrichedMap = await api.enrichNotifications(batch);

        enrichedMap.forEach((item: INotification) => {
          this._notifications.unshift(item);
        });

        if (this._notifications.length > 50) {
          this._notifications.length = 50;
        }

        const count = await this.loadUnreadCount();

        this.setUnreadCount(count);

        this.broadcastUnread(count);
      } catch (e) {
        console.error('Batch enrichment failed', e);
        batch.forEach(n => this._notifications.unshift(n));
      }
    },

    /** Загрузить количество непрочитанных уведомлений (для бейджа) */
    async loadUnreadCount(): Promise<number> {
      // При выключенном сервисе уведомлений запрос за бейджем не выполняем.
      if (!IS_NOTIFICATION_SERVICE_ENABLED) {
        this._unreadCount = 0;
        return 0;
      }

      const requestId = ++this._lastUnreadRequestId;

      try {
        const result = await api.fetchUnreadCount();

        // защита от race condition
        if (requestId !== this._lastUnreadRequestId) {
          return this._unreadCount;
        }

        this._unreadCount = result.count;
        return result.count;
      } catch (err) {
        console.error('Ошибка загрузки счётчика непрочитанных:', err);
        return this._unreadCount;
      }
    },

    /** Открыть/закрыть модальное окно уведомлений */
    toggleModal() {
      this._isModalOpen = !this._isModalOpen;
      if (this._isModalOpen) {
        this.loadNotifications();
      }
    },

    /** Закрыть модальное окно */
    closeModal() {
      this._isModalOpen = false;
      this.resetPagination();
    },

    /** Отметить одно уведомление как прочитанное */
    async markRead(notificationUuid: string) {
      try {
        await api.markAsRead(notificationUuid);

        const item = this._notifications.find(n => n.uuid === notificationUuid);
        if (item) item.isRead = true;

        const count = await this.loadUnreadCount();

        this.setUnreadCount(count);

        this.broadcastUnread(count);
      } catch (err) {
        console.error('Ошибка отметки уведомления:', err);
      }
    },

    /** Настройка WebSocket соединения для получения уведомлений в реальном времени */
    setupWebSockets() {
      // При выключенном сервисе не создаем соединение и чистим старый сокет.
      if (!IS_NOTIFICATION_SERVICE_ENABLED) {
        this.cleanupWebSockets();
        return;
      }

      const authStore = useAuthStore();
      const token = authStore.getAuth?.token;

      if (!token) {
        console.warn('WebSocket: токен отсутствует, соединение невозможно');
        this.cleanupWebSockets();
        return;
      }

      // Если сокет уже есть, не пересоздаем его без необходимости
      // В будущем можно добавить проверку соответствия токена,
      // но для простоты принудительно пересоздаем при вызове из вотчера
      this.cleanupWebSockets();

      this._socket = io(NOTIFICATION_SERVICE_URL, {
        path: '/api/ws/notifications',
        auth: {
          token: `Bearer ${token}`
        },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5
      });

      this._socket.on('connect', () => {
        console.log('WebSocket: подключено к сервису уведомлений');
        this.loadUnreadCount();
      });

      this._socket.on('notification', async (notification: INotification) => {
        if (!notification.isRead) {
          this.syncUnreadCount(this._unreadCount + 1);
        }

        this.enqueueNotification(notification);

        const count = await this.loadUnreadCount();

        this.syncUnreadCount(count);
      });

      this._socket.on('disconnect', reason => {
        console.log('WebSocket: отключено от сервиса уведомлений:', reason);
      });

      this._socket.on('connect_error', err => {
        console.error('WebSocket: ошибка подключения:', err.message);
      });
    },

    /** Закрытие WebSocket соединения */
    cleanupWebSockets() {
      if (this._socket) {
        this._socket.disconnect();
        this._socket = null;
      }
    }
  }
});
