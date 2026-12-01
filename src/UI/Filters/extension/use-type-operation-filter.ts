import useOperation from '@/api/operation';
import { IOption } from '@/components/interface';
import { ModelTypeOperation, StockOrderType } from '@pksep/zod-shared';
import { reactive } from 'vue';

const useTypeOperationFilter = (type?: StockOrderType) => {
  const { fetchGetAllTypeOperationsStatic, getAllTypeOperations } =
    useOperation();

  const state = reactive<{
    options: IOption<string>[];
  }>({
    options: []
  });

  /**
   * Устанавливает в options типы операций
   *
   * Если передан массив, то будет устанавливатся из него, иначе будет получен с сервера полный список типов операций
   *
   * Если задан type, то будут выдаваться только опредленного типа операции ass | metall
   * @param options
   */
  const setOptions = async (
    options?: ModelTypeOperation[]
  ): Promise<ModelTypeOperation[]> => {
    let res: ModelTypeOperation[] = options;
    if (type) {
      if (!options) res = await fetchGetAllTypeOperationsStatic(type);

      state.options = res.map(item => ({
        value: item.name,
        key: String(item.id)
      }));
    } else {
      if (!options) res = await getAllTypeOperations(true);

      state.options = res.map(item => ({
        value: item.name,
        key: String(item.id)
      }));
    }

    // Передаём метаданные потребителю без повторной загрузки справочника.
    return res;
  };

  const reset = (): void => {
    state.options = [];
  };

  return {
    state,
    setOptions,
    reset
  };
};

export default useTypeOperationFilter;
