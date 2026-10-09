import useCalendar from '@/extensions/use-calendar';
import { useShipmentStore } from '@/stores/shipments';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { ModelShComplit } from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, watch } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { IRangeForDatePicker } from '@pksep/yui';
import useFilters from '@/extensions/filters/use-filter';
import { printFromHtml } from '@/utils/print/print-from-html';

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
    isErrorFetch: boolean;
  }>({
    isScrolling: false,
    page: 0,
    // Поиск должен переживать перезагрузку страницы и переход по ссылке.
    searchString: options?.filters?.q || '',
    items: [],
    loader: false,
    isPaginating: false,
    isErrorFetch: false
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

      if (!res) {
        // Пустой ответ API также считаем ошибкой загрузки данных.
        state.isErrorFetch = true;
        return null;
      }

      state.items = getShComplits.value;
      return res;
    };

    // Скрываем предыдущую ошибку перед каждым новым запросом.
    state.isErrorFetch = false;

    try {
      // Сохраняем поддержку декоратора запроса экрана.
      if (options?.decorators?.fetch) {
        return await options.decorators.fetch(func)();
      }

      // Выполняем запрос напрямую, если декоратор не передан.
      return await func();
    } catch {
      // Показываем встроенное состояние ошибки, не очищая текущие строки.
      state.isErrorFetch = true;
      return null;
    } finally {
      // Завершаем основную загрузку при любом результате запроса.
      state.loader = false;
    }
  };

  const paginationFetch = async (): Promise<void> => {
    if (getShComplits.value.length) {
      try {
        state.isPaginating = true;
        state.page += 1;
        const result = await fetchShComplitPagination();

        // Возвращаем номер страницы, если данные пагинации не загрузились.
        if (!result) state.page = Math.max(0, state.page - 1);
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

  /**
   * Печатает прежнее представление отгруженных заказов.
   */
  const printOrder = async (
    columnSelection: ReadonlySet<string>
  ): Promise<void> => {
    await printFromHtml('#order-complect', { columnSelection });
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
