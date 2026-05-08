import notificationApi from '@/utils/api/notification-api';
import serverApi from '@/utils/api/server-api';
import type {
  INotification,
  IRoleNotificationSetting,
  IRoleNotificationSettings
} from '@/types/notification';

const useNotificationApi = () => {
  /**
   * Получить список уведомлений с пагинацией (по 20 штук).
   */
  const fetchNotifications = async (
    offset: number = 0
  ): Promise<INotification[]> => {
    const response = await notificationApi.get(
      `/notifications?offset=${offset}`,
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
      {
        parsed: true
      }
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
      {
        parsed: true
      }
    );
    return response;
  };

  /**
   * Получить настройки уведомлений для роли.
   */
  const fetchRoleSettings = async (
    roleId: number
  ): Promise<IRoleNotificationSetting[]> => {
    const response = await notificationApi.get(
      `/notifications/settings/${roleId}`,
      {
        parsed: true
      }
    );
    return response;
  };

  /**
   * Создать настройки уведомлений для роли.
   */
  const createRoleSettings = async (
    data: Omit<IRoleNotificationSetting, 'uuid' | 'createdAt' | 'updatedAt'>
  ): Promise<IRoleNotificationSetting> => {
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
  const updateRoleSettings = async (
    roleId: number,
    data: { settings: IRoleNotificationSettings }
  ): Promise<IRoleNotificationSetting> => {
    const response = await notificationApi.patch(
      `/notifications/settings/${roleId}`,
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
    fetchRoleSettings,
    createRoleSettings,
    updateRoleSettings,
    enrichNotifications
  };
};

export default useNotificationApi;
