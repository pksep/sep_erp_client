import useCalendar from '@/extensions/use-calendar';
import { useShipmentStore } from '@/stores/shipments';
import { getUTCDate } from '@/utils/date/get-utc-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { DateRangeType, dateToFormat } from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, watch } from 'vue';
import { printFromHtml } from '@/utils/print/print-from-html';

const useOrderComplitTable = (options?: IExtenstionOptions) => {
  const shipmentsStore = useShipmentStore();
  const { range, handleChange: handleRange } = useCalendar({
    defaultRange: {
      start: new Date(2020, 0, 1),
      end: new Date()
    }
  });

  const { getShComplits, getShComplitsCount } = storeToRefs(shipmentsStore);

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
  }>({
    isScrolling: false,
    page: 0,
    searchString: ''
  });

  watch(
    () => state.searchString,
    async newSearchString => {
      state.searchString = newSearchString;
      state.page = 0;
      clearPagination();
      await fetchShComplitPagination();
    }
  );

  watch(
    range,
    async () => {
      state.page = 0;
      clearPagination();
      await fetchShComplitPagination();
    },
    {
      deep: true
    }
  );

  const fetchShComplitPagination = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      const date: DateRangeType = {
        start: range.value.start
          ? getUTCDate(range.value.start)
          : getUTCDate(new Date(2000, 0, 1)),
        end: range.value.end
          ? getUTCDate(range.value.end)
          : getUTCDate(new Date(2100, 0, 1))
      };

      const res = await shipmentsStore.fetchShComplitPagination({
        page: state.page,
        searchString: state.searchString,
        dateRange: date
      });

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
      state.page += 1;
      await fetchShComplitPagination();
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

  const getActulaShipmentDate = (date: Date): string =>
    date ? dateToFormat(date) : '-';

  return {
    state,
    fetchShComplitPagination,
    paginationFetch,
    clearPagination,
    callPagination,
    range,
    handleRange,
    getActulaShipmentDate,
    printOrder
  };
};

export default useOrderComplitTable;
