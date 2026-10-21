import useEquipment from '@/api/equipment';
import { IOption } from '@/components/interface';
import useFilters from '@/extensions/filters/use-filter';
import type {
  IEquipmentFilter,
  IEquipmentFilterOptions,
  IEquipmentFilterState
} from './interface/equipment-filter';
import { useEquipmentStore } from '@/stores/equipment';
import { showMessage } from '@/utils';
import { ModelEquipment } from '@pksep/zod-shared';
import { nextTick, reactive, watch } from 'vue';

/** Загружает оборудование для фильтра просмотра или назначения ресурса операции. */
const useEquipemntesFilter = (
  typeOperationId?: number | number[],
  options?: IEquipmentFilterOptions
): IEquipmentFilter => {
  const { fetchAllEquipment, fetchEquipmentPaginate } = useEquipment();
  const equipmentStore = useEquipmentStore();
  const { setQueries } = useFilters();
  let allEquipmentRequest: Promise<ModelEquipment[]> | undefined;

  const state = reactive<IEquipmentFilterState>({
    equipmentIds: options?.equipmentIds || [],
    options: [],
    optionsByTypeOperationId: {},
    equipments: [],
    equipmentsByTypeOperationId: {},
    searchString: '',
    page: 0,
    pageByTypeOperationId: {},
    totalCount: 0,
    totalCountByTypeOperationId: {},
    isCanFetch: true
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
  const loadEquipmentForFilter = async (
    typeOperationIdFunc?: number | number[]
  ): Promise<void> => {
    try {
      // Назначения разных типов могут открываться одновременно и заполняют отдельные кеши.
      if (!state.isCanFetch && !options?.includeAllEquipment) return;
      state.isCanFetch = false;
      let res;

      const typeOperationIdBlock = typeOperationIdFunc || typeOperationId;

      if (options?.includeAllEquipment && typeOperationIdBlock) {
        // Назначения используют весь справочник; связи задают только зелёную отметку.
        const equipments = await (allEquipmentRequest ||=
          fetchAllEquipment(true));
        const typeIds = Array.isArray(typeOperationIdBlock)
          ? typeOperationIdBlock
          : [typeOperationIdBlock];
        const linkedEquipment: ModelEquipment[][] = await Promise.all(
          typeIds.map(id => equipmentStore.getEquipmentsByTypeOperation(id))
        );

        state.equipments = equipments;

        typeIds.forEach((id, index) => {
          const linkedIds = new Set(
            linkedEquipment[index].map(item => item.id)
          );
          const visibleEquipment = equipments.filter(item =>
            item.name
              .toLocaleLowerCase()
              .includes(state.searchString.toLocaleLowerCase())
          );
          const equipmentOptions = getOptions(visibleEquipment)
            .map(item => ({ ...item, used: linkedIds.has(Number(item.key)) }))
            .sort(
              (left, right) =>
                Number(right.used) - Number(left.used) ||
                left.value.localeCompare(right.value)
            );

          // Полный список заменяет кеш, поэтому прокрутка не добавляет дубликаты.
          state.optionsByTypeOperationId[id] = equipmentOptions;
          state.equipmentsByTypeOperationId[id] = equipments;
          state.totalCountByTypeOperationId[id] = equipmentOptions.length;
          state.pageByTypeOperationId[id] = 0;
          state.options = equipmentOptions;
          state.totalCount = equipmentOptions.length;
        });

        return;
      }

      // Если ищем по определенному типу операции
      if (typeOperationIdBlock && typeof typeOperationIdBlock === 'number') {
        res = await fetchEquipmentPaginate({
          page: typeOperationIdFunc
            ? state.pageByTypeOperationId[typeOperationIdBlock] || 0
            : state.page,
          searchString: state.searchString,
          typeOperationId: typeOperationIdBlock
        });

        state.options = state.options.concat(getOptions(res.rows));

        state.optionsByTypeOperationId[typeOperationIdBlock] =
          state.optionsByTypeOperationId?.[typeOperationIdBlock]?.concat(
            getOptions(res.rows)
          ) || getOptions(res.rows);

        state.totalCount = res.count;
        state.totalCountByTypeOperationId[typeOperationIdBlock] = res.count;
        state.equipments = state.equipments.concat(res.rows);

        state.equipmentsByTypeOperationId[typeOperationIdBlock] =
          state.equipmentsByTypeOperationId?.[typeOperationIdBlock]?.concat(
            res.rows
          ) || res.rows;
      } else if (typeOperationIdBlock && Array.isArray(typeOperationIdBlock)) {
        for (const typeoperationid of typeOperationIdBlock) {
          async () => {
            res = await fetchEquipmentPaginate({
              page: state.page,
              searchString: state.searchString,
              typeOperationId: typeoperationid
            });

            state.optionsByTypeOperationId[typeoperationid] =
              state.optionsByTypeOperationId[typeoperationid] || [];

            state.totalCountByTypeOperationId[typeoperationid] = res.count;
            state.equipmentsByTypeOperationId[typeoperationid] =
              state.equipmentsByTypeOperationId[typeoperationid].concat(
                res.rows
              );
          };
        }
      } else {
        res = options?.includeAllEquipment
          ? await (allEquipmentRequest ||= fetchAllEquipment(true))
          : await fetchAllEquipment();
        state.options = getOptions(res);

        state.equipments = state.equipments = res;
      }
    } catch (error) {
      // Не кешируем неудачный запрос: следующее открытие списка сможет повторить загрузку.
      allEquipmentRequest = undefined;
      showMessage('', error.message, 'e');
    } finally {
      state.isCanFetch = true;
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
  const paginate = async (typeOperationId?: number): Promise<void> => {
    if (typeOperationId) {
      if (
        state.optionsByTypeOperationId?.[typeOperationId]?.length &&
        state.optionsByTypeOperationId[typeOperationId].length >=
          state.totalCountByTypeOperationId[typeOperationId]
      )
        return;
    } else if (state.options.length >= state.totalCount) return;

    if (typeOperationId) {
      if (state.pageByTypeOperationId[typeOperationId] !== undefined) {
        state.pageByTypeOperationId[typeOperationId]++;
      } else {
        state.pageByTypeOperationId[typeOperationId] = 0;
      }
    } else {
      state.page++;
    }

    loadEquipmentForFilter(typeOperationId);
  };

  /**
   * Сбросывает параметров
   */
  const resetParams = (): void => {
    allEquipmentRequest = undefined;
    state.searchString = '';
    state.page = 0;
    state.options = [];
    state.equipments = [];
    state.equipmentIds = [];
    state.equipmentsByTypeOperationId = {};
    state.optionsByTypeOperationId = {};
    state.pageByTypeOperationId = {};
    state.totalCountByTypeOperationId = {};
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

  /**
   * Возвращает модель оборудования по id
   * @param id
   * @returns
   */
  const getEquipmentById = (
    id: string | number
  ): ModelEquipment | undefined => {
    id = +id;
    return state.equipments.find(equipment => equipment.id === id);
  };

  return {
    state,
    loadEquipmentForFilter,
    resetParams,
    paginate,
    getEquipmentById
  };
};

export default useEquipemntesFilter;
