import { ref } from 'vue';
import { defineStore } from 'pinia';
import useNotificationApi from '@/api/notification-api';
import type {
  IRoleNotificationEventState,
  IRoleNotificationSettings,
  IRoleNotificationSetting
} from '@/types/notification';
import { useNotificationStore } from './erp-notifications';
import {
  normalizeRoleNotificationSettings,
  resolveNextRoleNotificationEventState
} from '@/utils/helpers/notification-settings';

export const useNotificationSettingsStore = defineStore(
  'notification-settings',
  () => {
    const currentSettings = ref<IRoleNotificationSettings>({});
    const isLoading = ref(false);
    const isError = ref(false);
    const currentRoleSetting = ref<IRoleNotificationSetting | null>(null);

    /**
     * Нормализует запись role_settings к актуальному формату вложенных событий.
     *
     * @param roleSetting Исходная запись настроек роли.
     */
    const normalizeRoleSetting = (
      roleSetting: IRoleNotificationSetting
    ): IRoleNotificationSetting => {
      // Для legacy-настроек используем даты самой записи role_settings.
      const fallbackCreatedAt = roleSetting.createdAt ?? '';
      const fallbackUpdatedAt = roleSetting.updatedAt ?? '';

      return {
        ...roleSetting,
        settings: normalizeRoleNotificationSettings(
          roleSetting.settings,
          fallbackCreatedAt,
          fallbackUpdatedAt
        )
      };
    };

    /**
     * Загружает запись настроек роли напрямую из notification service.
     *
     * @param roleId Идентификатор роли.
     */
    const fetchRoleSettingByRoleId = async (
      roleId: number
    ): Promise<IRoleNotificationSetting | null> => {
      const api = useNotificationApi();
      const response = await api.fetchRoleSettings(roleId);

      // В бекенде используется массив, поэтому берём только первую найденную запись.
      if (!response || response.length === 0) {
        return null;
      }

      return normalizeRoleSetting(response[0]);
    };

    /**
     * Загрузить настройки для конкретной роли.
     */
    const fetchSettings = async (roleId: number): Promise<void> => {
      isLoading.value = true;

      try {
        isError.value = false;
        const roleSetting = await fetchRoleSettingByRoleId(roleId);

        // Сохраняем нормализованную запись для режима администрирования.
        currentRoleSetting.value = roleSetting;
        currentSettings.value = roleSetting?.settings ?? {};
      } catch (error) {
        console.error('Ошибка при загрузке настроек уведомлений:', error);
        isError.value = true;
        currentSettings.value = {};
        currentRoleSetting.value = null;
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
          currentRoleSetting.value = normalizeRoleSetting(
            await api.updateRoleSettings(roleId, {
              settings: currentSettings.value
            })
          );
        } else {
          currentRoleSetting.value = normalizeRoleSetting(
            await api.createRoleSettings({
              roleId,
              settings: currentSettings.value
            })
          );
        }

        // Обновляем локальную форму редактирования актуальным ответом сервера.
        currentSettings.value = currentRoleSetting.value.settings;
        const notificationStore = useNotificationStore();
        await notificationStore.loadUnreadCount();

        return true;
      } catch (error) {
        console.error('Ошибка при сохранении настроек уведомлений:', error);
        return false;
      }
    };

    /**
     * Возвращает текущее состояние события из матрицы настроек.
     *
     * @param domain Домен уведомления.
     * @param entity Сущность уведомления.
     * @param event Событие уведомления.
     */
    const getCurrentEventState = (
      domain: string,
      entity: string,
      event: string
    ): IRoleNotificationEventState | null => {
      // Достаём вложенную настройку и возвращаем null, если её ещё нет.
      return currentSettings.value[domain]?.[entity]?.[event] ?? null;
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
      // Создаём родительский объект домена при первом изменении.
      if (!currentSettings.value[domain]) {
        currentSettings.value[domain] = {};
      }

      // Создаём объект сущности, если он ещё не был инициализирован.
      if (!currentSettings.value[domain][entity]) {
        currentSettings.value[domain][entity] = {};
      }

      // Фиксируем текущее время, чтобы фронт и бэкенд одинаково понимали момент выдачи доступа.
      const nowIsoString = new Date().toISOString();

      // Обновляем объект события в новом формате с датами createdAt/updatedAt.
      currentSettings.value[domain][entity][event] =
        resolveNextRoleNotificationEventState(
          getCurrentEventState(domain, entity, event),
          value,
          nowIsoString
        );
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
      // Последовательно применяем одинаковое состояние ко всем сущностям группы.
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
