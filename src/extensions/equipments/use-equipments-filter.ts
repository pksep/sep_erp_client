import useEquipment from '@/api/equipment';
import { IOption } from '@/components/interface';
import useFilters from '@/extensions/filters/use-filter';
import { showMessage } from '@/utils';
import { ModelEquipment } from '@pksep/zod-shared';
import { nextTick, reactive, watch } from 'vue';

const useEquipemntesFilter = (
  typeOperationId?: number,
  options?: {
    equipmentIds?: string[];
  }
) => {
  const { fetchAllEquipment, fetchEquipmentPaginate } = useEquipment();
  const { setQueries } = useFilters();

  const state = reactive<{
    options: IOption<string>[];
    equipmentIds: string[];
    searchString: string;
    page: number;
    totalCount: number;
  }>({
    equipmentIds: options?.equipmentIds || [],
    options: [],
    searchString: '',
    page: 0,
    totalCount: 0
  });

  // Отслеживаем изменения поисковой строки
  watch([() => state.searchString], () => {
    state.page = 0;

    nextTick(() => {
      loadEquipmentForFilter();
    });
  });

  // Отслеживаем изменения выбора оборудования, для сохранение в query
  watch(
    () => state.equipmentIds,
    () => {
      setPath();
    }
  );

  /**
   * Подгружает оборудование для фильтра по оборудованию
   */
  const loadEquipmentForFilter = async (): Promise<void> => {
    try {
      let res;

      // Если ищем по определенному типу операции
      if (typeOperationId) {
        res = await fetchEquipmentPaginate({
          page: state.page,
          searchString: state.searchString,
          typeOperationId
        });

        state.options = state.options.concat(getOptions(res.rows));
        state.totalCount = res.count;
      } else {
        res = await fetchAllEquipment();
        state.options = getOptions(res);
      }
    } catch (error) {
      showMessage('', error.message, 'e');
    }
  };

  /**
   * Возвращает массив опций для фильтра
   * @param equipments
   * @returns
   */
  const getOptions = (equipments: ModelEquipment[]): IOption<string>[] => {
    return equipments.map(item => ({
      key: String(item.id),
      value: item.name
    }));
  };

  /**
   * Функция пагинации для подгрузки данных
   * @returns
   */
  const paginate = async (): Promise<void> => {
    if (state.options.length >= state.totalCount) return;
    state.page++;
    loadEquipmentForFilter();
  };

  /**
   * Сбросывает параметров
   */
  const resetParams = (): void => {
    state.searchString = '';
    state.page = 0;
    state.options = [];
  };

  /**
   * Устанавливает query в путь
   */
  const setPath = (): void => {
    const equipmentIds = state.equipmentIds
      ? state.equipmentIds.map(String)
      : undefined;

    setQueries({
      equipmentIdsFilter: equipmentIds
    });
  };

  return {
    state,
    loadEquipmentForFilter,
    resetParams,
    paginate
  };
};

export default useEquipemntesFilter;
