import { defineStore } from 'pinia';
import useNotificationApi from '@/api/notification-api';
import type {
  IRoleNotificationSettings,
  IRoleNotificationSetting
} from '@/types/notification';
import { useNotificationStore } from './erp-notifications';

export const useNotificationSettingsStore = defineStore(
  'notification-settings',
  {
    state: () => ({
      currentSettings: {} as IRoleNotificationSettings,
      isLoading: false,
      isError: false,
      currentRoleSetting: null as IRoleNotificationSetting | null
    }),

    actions: {
      /**
       * Загрузить настройки для конкретной роли.
       */
      async fetchSettings(roleId: number): Promise<void> {
        this.isLoading = true;
        const api = useNotificationApi();
        try {
          this.isError = false;
          const res = await api.fetchRoleSettings(roleId);
          // В бекенде это массив, берем первый элемент или пустую матрицу
          if (res && res.length > 0) {
            this.currentRoleSetting = res[0];
            this.currentSettings = res[0].settings;
          } else {
            this.currentRoleSetting = null;
            this.currentSettings = {};
          }
        } catch (error) {
          console.error('Ошибка при загрузке настроек уведомлений:', error);
          this.isError = true;
          this.currentSettings = {};
        } finally {
          this.isLoading = false;
        }
      },

      /**
       * Создать или обновить настройки для роли.
       */
      async saveSettings(roleId: number): Promise<boolean> {
        const api = useNotificationApi();
        try {
          if (this.currentRoleSetting) {
            // Обновляем
            await api.updateRoleSettings(roleId, {
              settings: this.currentSettings
            });
          } else {
            // Создаем
            const newSetting = await api.createRoleSettings({
              roleId,
              settings: this.currentSettings
            });
            this.currentRoleSetting = newSetting;
          }
          const notificationStore = useNotificationStore();
          await notificationStore.loadUnreadCount();

          return true;
        } catch (error) {
          console.error('Ошибка при сохранении настроек уведомлений:', error);
          return false;
        }
      },

      /**
       * Обновить локальное состояние настроек.
       */
      updateLocalSettings(
        domain: string,
        entity: string,
        event: string,
        value: boolean
      ): void {
        if (!this.currentSettings[domain]) {
          this.currentSettings[domain] = {};
        }
        if (!this.currentSettings[domain][entity]) {
          this.currentSettings[domain][entity] = {};
        }
        this.currentSettings[domain][entity][event] = value;
      },

      /**
       * Обновить локальное состояние настроек для группы сущностей.
       */
      updateGroupSettings(
        domain: string,
        entities: string[],
        event: string,
        value: boolean
      ): void {
        entities.forEach(entity => {
          this.updateLocalSettings(domain, entity, event, value);
        });
      }
    }
  }
);
