import useUsers from '@/api/users';
import { useAuthStore } from '@/stores/auth';
import { ITableConfigItem } from '@/stores/interfaces/tables';
import { showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import {
  createCorrectColumnConfig,
  ModelUserTableConfig,
  productionTaskByEquipmentTableConfig,
  productionTaskByOperationTableConfig,
  productionTaskByUserTableConfig
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';
import { ref } from 'vue';

const useTablesStore = defineStore('tables', () => {
  const authStore = useAuthStore();
  const { fetchGetTableConfigByUserId, fetchSetTableConfig } = useUsers();
  const configTables = ref<ModelUserTableConfig>(null);
  // Состояние загруженны ли данные
  const isLoad = ref<boolean>(false);
  const isSending = ref<boolean>(false);
  let pendingLoad: Promise<void> | null = null;
  let pendingUserId: number | null = null;
  let configRevision = 0;

  /** Отделяет следующую загрузку от ответов до очистки или сохранения. */
  const invalidateConfigLoad = (): void => {
    configRevision += 1;
    pendingLoad = null;
    pendingUserId = null;
    isLoad.value = false;
  };

  /**
   * Устанавливает конфиг таблиц
   * @returns
   */
  const getConfigTables = async (): Promise<void> => {
    if (isLoad.value) return;

    const auth = authStore.getAuth;

    if (!auth) return;

    // Вход и готовность маршрутизатора могут запросить один конфиг одновременно.
    if (pendingLoad && pendingUserId === auth.id) return pendingLoad;

    const loadRevision = ++configRevision;
    pendingUserId = auth.id;
    pendingLoad = (async (): Promise<void> => {
      const loadedConfig = await fetchGetTableConfigByUserId(auth.id);

      // Очистка, новый вход и сохранение делают прежний ответ неактуальным.
      if (
        loadRevision !== configRevision ||
        authStore.getAuth?.id !== auth.id
      ) {
        return;
      }

      // Старый сохранённый конфиг дополняем новыми колонками через общий
      // алгоритм сервера, сохраняя порядок и явное скрытие пользователем.
      // Выполняется один раз при загрузке настроек, без дополнительных запросов.
      configTables.value = {
        ...loadedConfig,
        production_task_by_user: createCorrectColumnConfig(
          loadedConfig.production_task_by_user ?? [],
          productionTaskByUserTableConfig
        ),
        production_task_by_operation: createCorrectColumnConfig(
          loadedConfig.production_task_by_operation ?? [],
          productionTaskByOperationTableConfig
        ),
        production_task_by_equipment: createCorrectColumnConfig(
          loadedConfig.production_task_by_equipment ?? [],
          productionTaskByEquipmentTableConfig
        )
      };

      isLoad.value = true;
    })();

    try {
      await pendingLoad;
    } finally {
      // Старый запрос не должен очистить ссылку на более новую загрузку.
      if (loadRevision === configRevision) {
        pendingLoad = null;
        pendingUserId = null;
      }
    }
  };

  /**
   * Очищает конфиг таблиц по пользователю
   */
  const clearConfigTables = (): void => {
    configTables.value = null;
    invalidateConfigLoad();
  };

  /**
   * Обновляет конфиг для таблицы
   * @param data
   * @returns
   */
  const setConfigTable = async (
    tableName: string,
    newConfigObject: ITableConfigItem[]
  ): Promise<void> => {
    try {
      isSending.value = true;
      const auth = authStore.getAuth;
      await fetchSetTableConfig({
        userId: auth.id,
        configKey: tableName,
        newConfigObject
      });

      // После записи нужен новый GET, даже если прежнее чтение ещё выполняется.
      invalidateConfigLoad();

      await getConfigTables();

      showMessage('', 'Настройки сохранены', 's');
    } catch (error) {
      if (isClientError(error)) {
        showMessage('', error.message, 'e');
      }

      throw error;
    } finally {
      isSending.value = false;
    }
  };

  return {
    configTables,
    getConfigTables,
    clearConfigTables,
    setConfigTable,
    isSending
  };
});

export default useTablesStore;
