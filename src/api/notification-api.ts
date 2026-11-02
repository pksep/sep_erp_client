import notificationApi from '@/utils/api/notification-api';
import serverApi from '@/utils/api/server-api';
import { IS_NOTIFICATION_SERVICE_ENABLED } from '@/utils/notification-service';
import type { IMarkAllNotificationsReadResult } from './interface/mark-all-notifications-read.interface';
import type {
  INotification,
  INotificationSettings,
  ICreateUserNotificationSettingsPayload,
  IUpdateUserNotificationSettingsPayload
} from '@/types/notification';

const useNotificationApi = () => {
  /**
   * Получить список уведомлений с пагинацией (по 20 штук).
   */
  const fetchNotifications = async (
    offset: number = 0,
    limit?: number
  ): Promise<INotification[]> => {
    // Отключённый сервис не запрашивается из модалок и фоновых обновлений.
    if (!IS_NOTIFICATION_SERVICE_ENABLED) return [];

    const query = new URLSearchParams({
      offset: String(offset)
    });

    if (typeof limit === 'number') {
      query.set('limit', String(limit));
    }

    const response = await notificationApi.get(
      `/notifications?${query.toString()}`,
      {
        parsed: true
      }
    );
    return response;
  };

  /**
   * Получить количество непрочитанных уведомлений.
   */
  const fetchUnreadCount = async (): Promise<{ count: number }> => {
    // Бейдж остаётся пустым без обращения к сервису.
    if (!IS_NOTIFICATION_SERVICE_ENABLED) return { count: 0 };

    const response = await notificationApi.get('/notifications/unread-count', {
      parsed: true
    });
    return response;
  };

  /**
   * Отметить уведомление как прочитанное.
   */
  const markAsRead = async (uuid: string): Promise<{ success: boolean }> => {
    // Не выдаём пропущенную запись за успешное сохранение на сервере.
    if (!IS_NOTIFICATION_SERVICE_ENABLED) return { success: false };

    const response = await notificationApi.post(
      `/notifications/${uuid}/read`,
      {},
      {
        parsed: true
      }
    );
    return response;
  };

  /**
   * Отметить все уведомления как прочитанные.
   */
  const markAllAsRead = async (): Promise<IMarkAllNotificationsReadResult> => {
    // Отключение не меняет серверные отметки прочтения.
    if (!IS_NOTIFICATION_SERVICE_ENABLED) {
      return { success: false, affectedCount: 0 };
    }

    const response = await notificationApi.post(
      '/notifications/read-all',
      {},
      {
        parsed: true
      }
    );
    return response;
  };

  /**
   * Получить настройки уведомлений для роли.
   */
  const fetchUserSettings = async (
    userId: number
  ): Promise<INotificationSettings | null> => {
    // Экран настроек использует существующее пустое состояние.
    if (!IS_NOTIFICATION_SERVICE_ENABLED) return null;

    const response = await notificationApi.get(
      `/notifications/settings/${userId}`,
      {
        parsed: true
      }
    );
    return response;
  };

  /**
   * Создать настройки уведомлений для роли.
   */
  const createUserSettings = async (
    data: ICreateUserNotificationSettingsPayload
  ): Promise<INotificationSettings> => {
    // Явный отказ не позволяет интерфейсу сообщить о несуществующем сохранении.
    if (!IS_NOTIFICATION_SERVICE_ENABLED) {
      throw new Error('Сервис уведомлений отключён');
    }

    const response = await notificationApi.post(
      '/notifications/settings',
      data,
      {
        parsed: true
      }
    );
    return response;
  };

  /**
   * Обновить настройки уведомлений для роли.
   */
  const updateUserSettings = async (
    userId: number,
    data: IUpdateUserNotificationSettingsPayload
  ): Promise<INotificationSettings> => {
    // Сохраняем контракт ошибки записи без вызова внешнего сервиса.
    if (!IS_NOTIFICATION_SERVICE_ENABLED) {
      throw new Error('Сервис уведомлений отключён');
    }

    const response = await notificationApi.patch(
      `/notifications/settings/${userId}`,
      data,
      {
        parsed: true
      }
    );
    return response;
  };

  const enrichNotifications = async (
    payload: Array<{
      uuid: string;
      userId?: number;
      entityId?: number;
      isSystem?: boolean;
      domain?: string;
      entity?: string;
      event?: string;
    }>
  ): Promise<INotification[]> => {
    // При выключенном сервисе ERP также не обогащает отсутствующие уведомления.
    if (!IS_NOTIFICATION_SERVICE_ENABLED) return [];

    const response = await serverApi.post(
      `/external/notifications/enrich/batch`,
      payload,
      { parsed: true }
    );
    return response;
  };

  return {
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    fetchUserSettings,
    createUserSettings,
    updateUserSettings,
    enrichNotifications
  };
};

export default useNotificationApi;
