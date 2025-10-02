import useCalendar from '@/extensions/use-calendar';
import { useShipmentStore } from '@/stores/shipments';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { dateToFormat, ModelShComplit } from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, watch } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import { printFromHtml } from '@/utils/print/print-from-html';
import { convertUTCToLocal } from '@/utils/date/get-utc-date';

const useOrderComplitTable = (options?: IExtenstionOptions) => {
  const shipmentsStore = useShipmentStore();

  const { range, handleChange: handleRange } = useCalendar();

  const { getShComplits, getShComplitsCount } = storeToRefs(shipmentsStore);

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
    items: ModelShComplit[];
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    items: []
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

  watch(getShComplits, () => {
    state.items = getShComplits.value.map(getItem);
  });

  const fetchShComplitPagination = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      const date = getTimeForRequest(range.value);

      const res = await shipmentsStore.fetchShComplitPagination({
        page: state.page,
        searchString: state.searchString,
        dateRange: date
      });

      state.items = res.rows.map(getItem);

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

  const getItem = (shComplit: ModelShComplit): ModelShComplit => ({
    ...shComplit,
    date_shipments_fakt: new Date(
      convertUTCToLocal(shComplit.date_shipments_fakt)
    )
  });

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
