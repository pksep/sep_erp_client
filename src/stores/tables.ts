import useUsers from '@/api/users';
import { useAuthStore } from '@/stores/auth';
import { ITableConfigItem } from '@/stores/interfaces/tables';
import { showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import {
  createCorrectColumnConfig,
  ModelUserTableConfig,
  metalDeficitByAssembleTableConfig,
  metalloworkingTableConfig,
  onlineBoardProductionTableConfig,
  onlineBoardTableConfig,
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

  /**
   * Устанавливает конфиг таблиц
   * @returns
   */
  const getConfigTables = async (): Promise<void> => {
    if (isLoad.value) return;

    const auth = authStore.getAuth;

    if (!auth) return;

    const loadedConfig = await fetchGetTableConfigByUserId(auth.id);

    // Старый сохранённый конфиг дополняем новыми колонками через общий
    // алгоритм сервера, сохраняя порядок и явное скрытие пользователем.
    // Выполняется один раз при загрузке настроек, без дополнительных запросов.
    configTables.value = {
      ...loadedConfig,
      metalworking: createCorrectColumnConfig(
        loadedConfig.metalworking ?? [],
        metalloworkingTableConfig
      ),
      online_board: createCorrectColumnConfig(
        loadedConfig.online_board ?? [],
        onlineBoardTableConfig
      ),
      online_board_production: createCorrectColumnConfig(
        loadedConfig.online_board_production ?? [],
        onlineBoardProductionTableConfig
      ),
      metalworking_deficit_by_assemble: createCorrectColumnConfig(
        loadedConfig.metalworking_deficit_by_assemble ?? [],
        metalDeficitByAssembleTableConfig
      ),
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
  };

  /**
   * Очищает конфиг таблиц по пользователю
   */
  const clearConfigTables = (): void => {
    configTables.value = null;
    isLoad.value = false;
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

      isLoad.value = false;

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
