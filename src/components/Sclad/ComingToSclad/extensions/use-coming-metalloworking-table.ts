import { IComing } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';

import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  EnumMetalloworkinCominFilter,
  ModelMetaloworkingComing,
  ProductionPlanSortField
} from '@pksep/zod-shared';
import type {
  IComingMetalloworkingTable,
  IComingTableState
} from '../interfaces/coming-table';

import { reactive, toValue, watch } from 'vue';
import { useComingMetalworkingTable } from '@/extensions/use-metalworking-table';

/** Изолирует приход деталей, его серверную сортировку и доступность. */
const useComingMetalloworkingTable = (
  options: IExtenstionOptions & { isCanWatch: () => boolean }
): IComingMetalloworkingTable => {
  const metalworkingTable = useComingMetalworkingTable();
  const { getMetaloworkings, getMetaloworkingsCount } = metalworkingTable;

  const state = reactive<IComingTableState<EnumMetalloworkinCominFilter>>({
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
        // Переключение фильтра или сортировки сохраняет подсветку до ответа.
        clearPagination(
          filter !== previousFilter || sortDesc !== previousSortDesc
        );
        state.isRefreshing = true;

        try {
          await fetchMetaloworkingComing();
        } finally {
          state.isRefreshing = false;
        }
      }
    }
  );

  /** Обновляет страницу и общий признак доступности до ограничения страницы. */
  const fetchMetaloworkingComing = async (): Promise<void> => {
    /** Устаревший ответ не изменяет подсветку актуальной выборки. */
    const func = async (): Promise<void> => {
      const result = await metalworkingTable.fetchMetaloworkingComing({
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

      if (result) state.hasAvailableComing = result.hasAvailableComing ?? false;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  /** Догружает следующую страницу с текущим направлением сортировки. */
  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchMetaloworkingComing();
  };

  /** Запускает пагинацию текущего экземпляра таблицы. */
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

  /** Сбрасывает выборку; подсветку можно сохранить до смены фильтра. */
  const clearPagination = (preserveAvailability = false): void => {
    /** Очищает локальные строки и отменяет применение ожидающих ответов. */
    const func = (): void => {
      state.page = 0;
      if (!preserveAvailability) state.hasAvailableComing = false;

      metalworkingTable.clearMetallworking();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  /** Дополняет ответ данными выбора, сохраняя серверные даты и просрочку. */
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
