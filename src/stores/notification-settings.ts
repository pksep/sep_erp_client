import { ref } from 'vue';
import { defineStore } from 'pinia';
import useNotificationApi from '@/api/notification-api';
import type {
  INotificationDomainSettings,
  INotificationEventState,
  INotificationSettings
} from '@/types/notification';
import {
  normalizeUserNotificationSettings,
  resolveNextUserNotificationEventState
} from '@/utils/helpers/notification-settings';

const isNotFoundError = (error: unknown): boolean => {
  const errorWithStatus = error as {
    status?: number;
    response?: {
      status?: number;
    };
  };

  return (
    errorWithStatus?.status === 404 || errorWithStatus?.response?.status === 404
  );
};

export const useNotificationSettingsStore = defineStore(
  'notification-settings',
  () => {
    const currentSettings = ref<INotificationDomainSettings>({});
    const isLoading = ref(false);
    const isError = ref(false);
    const currentUserSettings = ref<INotificationSettings | null>(null);

    /**
     * Загружает запись настроек пользователя из сервиса уведомлений.
     */
    const fetchUserSettingsByUserId = async (userId: number): Promise<void> => {
      isLoading.value = true;

      try {
        isError.value = false;
        const api = useNotificationApi();
        const result = await api.fetchUserSettings(userId);
        const normalizedSettings = normalizeUserNotificationSettings(
          result?.settings ?? {},
          result?.createdAt,
          result?.updatedAt
        );

        currentUserSettings.value = result
          ? {
              ...result,
              settings: normalizedSettings
            }
          : null;
        currentSettings.value = normalizedSettings;
      } catch (error) {
        if (isNotFoundError(error)) {
          isError.value = false;
          currentSettings.value = {};
          currentUserSettings.value = null;
          return;
        }

        console.error('Ошибка при загрузке настроек уведомлений:', error);
        isError.value = true;
        currentSettings.value = {};
        currentUserSettings.value = null;
      } finally {
        isLoading.value = false;
      }
    };

    /**
     * Создать или обновить настройки для роли.
     */
    const saveSettings = async (userId: number): Promise<boolean> => {
      const api = useNotificationApi();
      isLoading.value = true;

      try {
        isError.value = false;

        const result = currentUserSettings.value?.uuid
          ? await api.updateUserSettings(userId, {
              settings: currentSettings.value
            })
          : await api.createUserSettings({
              userId,
              settings: currentSettings.value
            });

        const normalizedSettings = normalizeUserNotificationSettings(
          result.settings ?? {},
          result.createdAt,
          result.updatedAt
        );

        currentUserSettings.value = {
          ...result,
          settings: normalizedSettings
        };
        currentSettings.value = normalizedSettings;

        return true;
      } catch (error) {
        console.error('Ошибка при сохранении настроек уведомлений:', error);
        return false;
      } finally {
        isLoading.value = false;
      }
    };

    /**
     * Возвращает текущее состояние события из матрицы настроек.
     */
    const getCurrentEventState = (
      domain: string,
      entity: string,
      event: string
    ): INotificationEventState | null => {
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
        resolveNextUserNotificationEventState(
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
      currentUserSettings,
      fetchUserSettingsByUserId,
      saveSettings,
      updateLocalSettings,
      updateGroupSettings
    };
  }
);
