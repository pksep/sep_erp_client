import useCalendar from '@/extensions/use-calendar';
import { useShipmentStore } from '@/stores/shipments';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { ModelShComplit } from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, watch } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import { printFromHtml } from '@/utils/print/print-from-html';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { IRangeForDatePicker } from '@pksep/yui';
import useFilters from '@/extensions/filters/use-filter';

const useOrderComplitTable = (
  options?: IExtenstionOptions & {
    filters?: {
      q?: string;
      range?: IRangeForDatePicker;
    };
  }
) => {
  const shipmentsStore = useShipmentStore();
  const { setQueries } = useFilters();

  const { range, handleChange: handleRange } = useCalendar({
    // Диапазон дат восстанавливаем из query-параметров маршрута.
    defaultRange: options?.filters?.range
  });

  const { getShComplits, getShComplitsCount } = storeToRefs(shipmentsStore);

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
    items: ModelShComplit[];
    loader: boolean;
    isPaginating: boolean;
  }>({
    isScrolling: false,
    page: 0,
    // Поиск должен переживать перезагрузку страницы и переход по ссылке.
    searchString: options?.filters?.q || '',
    items: [],
    loader: false,
    isPaginating: false
  });

  watch(
    () => state.searchString,
    async newSearchString => {
      state.searchString = newSearchString;
      state.page = 0;
      clearPagination();
      state.loader = true;
      await fetchShComplitPagination();
    }
  );

  watch(
    range,
    async () => {
      state.page = 0;
      clearPagination();
      state.loader = true;
      await fetchShComplitPagination();
    },
    {
      deep: true
    }
  );

  watch(getShComplits, () => {
    state.items = getShComplits.value;
  });

  const fetchShComplitPagination = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      syncQueries();
      const date = getTimeForRequest(range.value);

      const res = await shipmentsStore.fetchShComplitPagination({
        page: state.page,
        searchString: state.searchString,
        dateRange: date
      });

      state.items = getShComplits.value;
      state.loader = false;

      return res;
    };

    if (options.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    if (getShComplits.value.length) {
      try {
        state.isPaginating = true;
        state.page += 1;
        await fetchShComplitPagination();
      } catch {
        state.page -= 1;
      } finally {
        state.isPaginating = false;
      }
    }
  };

  const clearPagination = (): void => {
    const func = (): void => {
      shipmentsStore.clearShipmentsComplit();
    };

    if (options.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getShComplitsCount.value,
      itemsLength: getShComplits.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const printOrder = (): void => {
    printFromHtml('#order-complect');
  };

  const getActulaShipmentDate = (date: Date): string => getLocalDate(date, '-');

  /**
   * Сохраняет строку поиска и период в query-параметры страницы.
   */
  const syncQueries = (): void => {
    setQueries({
      q: state.searchString || undefined,
      rangeStart: range.value.start?.toISOString() || undefined,
      rangeEnd: range.value.end?.toISOString() || undefined
    });
  };

  /**
   * Обработчик поиска с синхронизацией query.
   */
  const unmountSearch = (value: string): void => {
    state.searchString = value;
  };

  return {
    state,
    fetchShComplitPagination,
    paginationFetch,
    clearPagination,
    callPagination,
    range,
    handleRange,
    getActulaShipmentDate,
    printOrder,
    unmountSearch
  };
};

export default useOrderComplitTable;
