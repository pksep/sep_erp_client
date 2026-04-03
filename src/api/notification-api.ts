import { Reqi } from '@pksep/reqi';

/**
 * API-клиент для сервиса уведомлений.
 * Использует отдельный инстанс Reqi, указывающий на VITE_NOTIFICATION_SERVICE_URL.
 */
const NOTIFICATION_SERVICE_URL =
  import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:3001';

const notificationApi = new Reqi(NOTIFICATION_SERVICE_URL + '/api', {
  credentials: 'include'
});

// Перехватчик: добавление JWT токена из localStorage
notificationApi.request.use(request => {
  const user = localStorage.getItem('auth')
    ? JSON.parse(localStorage.getItem('auth'))
    : null;

  const token = user?.token || null;

  if (token) {
    request.headers.set('Authorization', `Bearer ${token}`);
  }
  return request;
});

/** Интерфейс уведомления */
export interface INotification {
  id: number;
  uuid: string;
  event: string;
  entityId: number;
  entityType: string;
  title: string;
  message: string;
  authorId: number;
  userInfo: {
    id: number;
    avatar: string | null;
    name: string;
  } | null;
  isRead: boolean;
  createdAt: string;
}

const useNotificationApi = () => {
  /**
   * Получить список уведомлений с пагинацией (по 20 штук).
   */
  const fetchNotifications = async (offset = 0): Promise<INotification[]> => {
    const response = await notificationApi.get(
      `/notifications?offset=${offset}`,
      { parsed: true }
    );
    return response;
  };

  /**
   * Получить количество непрочитанных уведомлений.
   */
  const fetchUnreadCount = async (): Promise<{ count: number }> => {
    const response = await notificationApi.get('/notifications/unread-count', {
      parsed: true
    });
    return response;
  };

  /**
   * Отметить уведомление как прочитанное.
   */
  const markAsRead = async (uuid: string): Promise<{ success: boolean }> => {
    const response = await notificationApi.post(
      `/notifications/${uuid}/read`,
      {},
      { parsed: true }
    );
    return response;
  };

  /**
   * Отметить все уведомления как прочитанные.
   */
  const markAllAsRead = async (): Promise<{
    success: boolean;
    affectedCount: number;
  }> => {
    const response = await notificationApi.post(
      '/notifications/read-all',
      {},
      { parsed: true }
    );
    return response;
  };

  return {
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead
  };
};

export default useNotificationApi;
