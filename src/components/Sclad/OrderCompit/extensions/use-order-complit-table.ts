import useCalendar from '@/extensions/use-calendar';
import { useShipmentStore } from '@/stores/shipments';
import getUTCDate from '@/utils/date/get-utc-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { DateRangeType } from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive } from 'vue';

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

  const fetchShComplitPagination = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      const date: DateRangeType = {
        start: range.value.start ? getUTCDate(range.value.start) : '',
        end: range.value.end ? getUTCDate(range.value.end) : ''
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
      state.page = 0;
      state.searchString = '';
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
      filesCount: getShComplitsCount.value,
      allFilesLength: getShComplits.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  return {
    fetchShComplitPagination,
    paginationFetch,
    clearPagination,
    callPagination,
    range,
    handleRange
  };
};

export default useOrderComplitTable;
