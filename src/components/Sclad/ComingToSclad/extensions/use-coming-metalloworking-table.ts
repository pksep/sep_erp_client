import { IComing } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  EnumMetalloworkinCominFilter,
  ModelMetaloworkingComing,
  ParentTypeEnum,
  ProductionPlanSortField
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, toValue, watch } from 'vue';

const useComingMetalloworkingTable = (
  options: IExtenstionOptions & { isCanWatch: () => boolean }
) => {
  const metalWorkingStore = useMetalworkingStore();
  const { getMetaloworkings, getMetaloworkingsCount } =
    storeToRefs(metalWorkingStore);

  const state = reactive<{
    isScrolling: boolean;
    isRefreshing: boolean;
    hasAvailableComing: boolean;
    requiredDateSortDesc: boolean | undefined;
    page: number;
    searchString: string;
    parentType: ParentTypeEnum | null;
    parentId: number | null;
    filters: EnumMetalloworkinCominFilter;
  }>({
    isScrolling: false,
    isRefreshing: false,
    hasAvailableComing: false,
    requiredDateSortDesc: false,
    page: 0,
    searchString: '',
    parentId: null,
    parentType: null,
    filters: EnumMetalloworkinCominFilter.all
  });

  watch(
    [
      () => state.searchString,
      () => state.filters,
      () => state.requiredDateSortDesc
    ],
    async (
      [, filter, sortDesc],
      [, previousFilter, previousSortDesc]
    ): Promise<void> => {
      if (toValue(options.isCanWatch)) {
        // Фильтр и сортировка сохраняют подсветку до ответа сервера.
        clearPagination(
          filter !== previousFilter || sortDesc !== previousSortDesc
        );
        // Перезагрузка выборки обновляет только таблицу, без общего loader модалки.
        state.isRefreshing = true;

        try {
          await fetchMetaloworkingComing();
        } finally {
          state.isRefreshing = false;
        }
      }
    }
  );

  /** Обновляет страницу и признак доступности, рассчитанный сервером до пагинации. */
  const fetchMetaloworkingComing = async (): Promise<void> => {
    const func = async (): Promise<void> => {
      const response = await metalWorkingStore.fetchMetaloworkingComing({
        page: state.page,
        searchString: state.searchString,
        filters: state.filters,
        sort:
          typeof state.requiredDateSortDesc === 'boolean'
            ? [
                {
                  sortField: ProductionPlanSortField.calculatedCreateTime,
                  sortDesc: state.requiredDateSortDesc
                }
              ]
            : [],
        parentData: {
          parentId: state.parentId,
          parentType: state.parentType
        }
      });

      // Устаревший ответ не меняет подсветку актуальной выборки.
      if (response)
        state.hasAvailableComing = response.hasAvailableComing ?? false;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchMetaloworkingComing();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getMetaloworkingsCount.value,
      itemsLength: getMetaloworkings.value.length,
      state: state,
      scrollElement: '.coming-table .scroll-wrapper__slot',
      doc: document
    });
  };

  /**
   * Сбрасывает строки при новой выборке или закрытии окна.
   * @param preserveAvailability Сохраняет подсветку Chip до ответа сервера.
   */
  const clearPagination = (preserveAvailability = false): void => {
    const func = (): void => {
      state.page = 0;
      if (!preserveAvailability) state.hasAvailableComing = false;
      metalWorkingStore.clearMetallworking();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const getMetalloworkingComing = (
    comming: ModelMetaloworkingComing[]
  ): IComing[] => {
    const result: IComing[] = comming.map(metalloworking => {
      const isSelected: boolean = false;
      const countParish = metalloworking.maxCreateKol;
      const discontinued = metalloworking?.detal?.discontinued || false;
      const attention = metalloworking?.detal?.attention || false;

      return {
        ...metalloworking,
        isSelected,
        countParish,
        discontinued,
        attention
      };
    });

    return result;
  };

  /** Возвращает начальные фильтры и сортировку по требуемой дате по возрастанию. */
  const resetFilter = (): void => {
    state.searchString = '';
    state.filters = EnumMetalloworkinCominFilter.all;
    state.requiredDateSortDesc = false;
  };

  return {
    state,
    fetchMetaloworkingComing,
    callPagination,
    paginationFetch,
    clearPagination,
    getMetalloworkingComing,
    getMetaloworkings,
    getMetaloworkingsCount,
    resetFilter
  };
};

export default useComingMetalloworkingTable;
