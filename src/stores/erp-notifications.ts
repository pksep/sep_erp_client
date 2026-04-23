import { defineStore } from 'pinia';
import useNotificationApi, { type INotification } from '@/api/notification-api';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from './auth';

const api = useNotificationApi();

/**
 * Стор уведомлений ERP-системы.
 * Управляет состоянием списка уведомлений, счетчиком непрочитанных
 * и видимостью модального окна.
 */
export const useNotificationStore = defineStore('notification', {
  state: () => ({
    _notifications: [] as INotification[],
    _unreadCount: 0,
    _isModalOpen: false,
    _isLoading: false,
    _socket: null as Socket | null,

    _notificationQueue: [] as INotification[],
    _queueTimer: null as ReturnType<typeof setTimeout> | null
  }),

  getters: {
    getNotifications: state => {
      return [...state._notifications].sort((a, b) => {
        // Сначала непрочитанные
        if (a.isRead !== b.isRead) {
          return a.isRead ? 1 : -1;
        }
        // Внутри групп — по дате (новые сверху)
        return (
          new Date(b.createdAt as string).getTime() -
          new Date(a.createdAt as string).getTime()
        );
      });
    },
    getUnreadCount: state => state._unreadCount,
    isModalOpen: state => state._isModalOpen,
    isLoading: state => state._isLoading
  },

  actions: {
    /**
     * Поместить в очередь уведомления для дальнейшего обогащения данными
     */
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

        this.loadUnreadCount();
      } catch (e) {
        console.error('Batch enrichment failed', e);
        batch.forEach(n => this._notifications.unshift(n));
      }
    },

    /** Загрузить последние 20 уведомлений */
    async loadNotifications(offset = 0) {
      this._isLoading = true;
      try {
        const batch = await api.fetchNotifications(offset);
        const enrichedMap = await api.enrichNotifications(batch);
        this._notifications = enrichedMap;
      } catch (err) {
        console.error('Ошибка загрузки уведомлений:', err);
      } finally {
        this._isLoading = false;
      }
    },

    /** Загрузить количество непрочитанных уведомлений (для бейджа) */
    async loadUnreadCount() {
      try {
        const result = await api.fetchUnreadCount();
        this._unreadCount = result.count;
      } catch (err) {
        console.error('Ошибка загрузки счётчика непрочитанных:', err);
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
    },

    /** Отметить одно уведомление как прочитанное */
    async markRead(notificationUuid: string) {
      try {
        await api.markAsRead(notificationUuid);
        const item = this._notifications.find(n => n.uuid === notificationUuid);
        if (item) item.isRead = true;
        if (this._unreadCount > 0) this._unreadCount--;
      } catch (err) {
        console.error('Ошибка отметки уведомления:', err);
      }
    },

    /** Настройка WebSocket соединения для получения уведомлений в реальном времени */
    setupWebSockets() {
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

      const url = import.meta.env.VITE_NOTIFICATION_SERVICE_URL;

      this._socket = io(url, {
        path: '/api/notifications',
        auth: {
          token: `Bearer ${token}`
        },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5
      });

      this._socket.on('connect', () => {
        console.log('WebSocket: подключено к сервису уведомлений');
      });

      this._socket.on('notification', (notification: INotification) => {
        this.enqueueNotification(notification);
      });

      this._socket.on('disconnect', reason => {
        console.log('WebSocket: отключено от сервиса уведомлений:', reason);
      });

      this._socket.on('connect_error', err => {
        console.log(err);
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
