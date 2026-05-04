import { ref } from 'vue';

const useSignal = () => {
  let updateDataController: AbortController | null = null;
  const signal = ref<AbortSignal | null>(null);

  // Обрывает предыдущий запрос таблицы и создает controller для нового запроса.
  const createUpdateDataSignal = (): AbortSignal => {
    updateDataController?.abort();
    updateDataController = new AbortController();

    return updateDataController.signal;
  };

  return {
    createUpdateDataSignal,
    updateDataController,
    signal
  };
};

export default useSignal;
