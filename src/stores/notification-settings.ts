import { ref } from 'vue';
import { defineStore } from 'pinia';
import useNotificationApi from '@/api/notification-api';
import type {
  IRoleNotificationSettings,
  IRoleNotificationSetting
} from '@/types/notification';
import { useNotificationStore } from './erp-notifications';

export const useNotificationSettingsStore = defineStore(
  'notification-settings',
  () => {
    const currentSettings = ref<IRoleNotificationSettings>({});
    const isLoading = ref(false);
    const isError = ref(false);
    const currentRoleSetting = ref<IRoleNotificationSetting | null>(null);

    /**
     * Загрузить настройки для конкретной роли.
     */
    const fetchSettings = async (roleId: number): Promise<void> => {
      isLoading.value = true;

      const api = useNotificationApi();

      try {
        isError.value = false;

        const response = await api.fetchRoleSettings(roleId);

        // В бекенде это массив, берем первый элемент или пустую матрицу
        if (response && response.length > 0) {
          currentRoleSetting.value = response[0];
          currentSettings.value = response[0].settings;
        } else {
          currentRoleSetting.value = null;
          currentSettings.value = {};
        }
      } catch (error) {
        console.error('Ошибка при загрузке настроек уведомлений:', error);
        isError.value = true;
        currentSettings.value = {};
      } finally {
        isLoading.value = false;
      }
    };

    /**
     * Создать или обновить настройки для роли.
     */
    const saveSettings = async (roleId: number): Promise<boolean> => {
      const api = useNotificationApi();

      try {
        if (currentRoleSetting.value) {
          await api.updateRoleSettings(roleId, {
            settings: currentSettings.value
          });
        } else {
          const newSetting = await api.createRoleSettings({
            roleId,
            settings: currentSettings.value
          });

          currentRoleSetting.value = newSetting;
        }

        const notificationStore = useNotificationStore();
        await notificationStore.loadUnreadCount();

        return true;
      } catch (error) {
        console.error('Ошибка при сохранении настроек уведомлений:', error);
        return false;
      }
    };

    /**
     * Обновить локальное состояние настроек.
     */
    const updateLocalSettings = (
      domain: string,
      entity: string,
      event: string,
      value: boolean
    ): void => {
      if (!currentSettings.value[domain]) {
        currentSettings.value[domain] = {};
      }

      if (!currentSettings.value[domain][entity]) {
        currentSettings.value[domain][entity] = {};
      }

      currentSettings.value[domain][entity][event] = value;
    };

    /**
     * Обновить локальное состояние настроек для группы сущностей.
     */
    const updateGroupSettings = (
      domain: string,
      entities: string[],
      event: string,
      value: boolean
    ): void => {
      entities.forEach(entity => {
        updateLocalSettings(domain, entity, event, value);
      });
    };

    return {
      currentSettings,
      isLoading,
      isError,
      currentRoleSetting,
      fetchSettings,
      saveSettings,
      updateLocalSettings,
      updateGroupSettings
    };
  }
);
