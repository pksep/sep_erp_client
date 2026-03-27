import useUsers from '@/api/users';
import { useAuthStore } from '@/stores/auth';
import { ITableConfigItem } from '@/stores/interfaces/tables';
import { showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import { ModelUserTableConfig } from '@pksep/zod-shared';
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

    configTables.value = await fetchGetTableConfigByUserId(auth.id);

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
        return;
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
