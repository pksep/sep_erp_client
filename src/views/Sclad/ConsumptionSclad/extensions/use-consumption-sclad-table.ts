import useCalendar from '@/extensions/use-calendar';
import { useExpenditureStore } from '@/stores/expenditure';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { ModelCompany } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';

const useConsumptionScladTable = (options?: IExtenstionOptions) => {
  const useExpenditure = useExpenditureStore();

  const { range, handleChange: handleRange } = useCalendar({
    defaultRange: {
      start: new Date(),
      end: new Date()
    }
  });

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
    consumer: ModelCompany | null;
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    consumer: null
  });

  const fetchConsumptions = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {};

    if (options?.decorators?.fetch) {
      return await options.decorators.fetch(func)();
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;

    await fetchConsumptions();
  };

  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: 0,
      itemsLength: 0,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const resetFilters = (): void => {
    clearPagination();
    state.searchString = '';
  };

  return {
    state,
    handleRange,
    range,
    fetchConsumptions,
    callPagination,
    resetFilters,
    clearPagination
  };
};

export default useConsumptionScladTable;
