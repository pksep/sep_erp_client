import useCalendar from '@/extensions/use-calendar';
import { useStockOrderStore } from '@/stores/stock-order';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { storeToRefs } from 'pinia';
import { reactive, watch } from 'vue';

const useOrderToWayTable = (options: IExtenstionOptions) => {
  const useStockOrder = useStockOrderStore();
  const { getStockOrders, getStockOrdersCount } = storeToRefs(useStockOrder);

  const { range, handleChange: handleRange } = useCalendar({
    defaultRange: {
      end: null,
      start: null
    }
  });

  const state = reactive<{
    isScrolling: boolean;
    searchString: string;
    page: number;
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
      await fetchOrderToWay();
    }
  );

  watch(range, () => {
    console.log(range.value);
  });

  const fetchOrderToWay = async (): Promise<any | null> => {
    const func = async (): Promise<any> => {
      const res = await useStockOrder.fetchAllStockOrdersToWayPagination({
        searchString: state.searchString,
        page: state.page
      });

      return res;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchOrderToWay();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: getStockOrdersCount.value,
      allFilesLength: getStockOrders.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot',
      doc: document
    });
  };

  const resetFilter = (): void => {
    state.page = 0;
    state.searchString = '';
    clearPagination();
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      useStockOrder.clearStockOrders();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  return {
    state,
    range,
    handleRange,
    callPagination,
    fetchOrderToWay,
    paginationFetch,
    resetFilter,
    clearPagination
  };
};

export default useOrderToWayTable;
