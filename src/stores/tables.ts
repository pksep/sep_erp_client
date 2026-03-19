import useUsers from '@/api/users';
import { useAuthStore } from '@/stores/auth';
import { ModelUserTableConfig } from '@pksep/zod-shared';
import { defineStore } from 'pinia';
import { ref } from 'vue';

const useTablesStore = defineStore('tables', () => {
  const authStore = useAuthStore();
  const { fetchGetTableConfigByUserId } = useUsers();
  const configTables = ref<ModelUserTableConfig>(null);

  /**
   * Устанавливает конфиг таблиц
   * @returns
   */
  const getConfigTables = async (): Promise<void> => {
    if (configTables.value) return;

    const auth = authStore.getAuth;

    if (!auth) return;

    configTables.value = await fetchGetTableConfigByUserId(auth.id);
  };

  /**
   * Очищает конфиг таблиц по пользователю
   */
  const clearConfigTables = (): void => {
    configTables.value = null;
  };

  return {
    configTables,
    getConfigTables,
    clearConfigTables
  };
});

export default useTablesStore;
