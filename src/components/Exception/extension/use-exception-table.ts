import useException from '@/api/exception';
import { IExceptionItem } from '@/components/Exception/interface';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { IzdType, ModelExclusion } from '@pksep/zod-shared';
import { reactive } from 'vue';

const useExceptionTable = (
  entityType: IzdType,
  options?: IExtenstionOptions
) => {
  const { fetchExceptionPagination } = useException();

  const state = reactive<{
    items: IExceptionItem[];
    itemsTotalCount: number;
    page: number;
    isLoading: boolean;
    isPagination: boolean;
  }>({
    items: [],
    page: 0,
    isLoading: false,
    isPagination: false,
    itemsTotalCount: 0
  });

  const getExceptionItems = (res: ModelExclusion[]): IExceptionItem[] => {
    return res.map(item => ({
      entityType: item.entityType,
      exceptiontype: item.exclusionType,
      id: item.id,
      value: item.exclusion
    }));
  };

  const fetchExceptions = async (): Promise<void> => {
    const func = async (): Promise<void> => {
      const res = await fetchExceptionPagination({
        entityType: entityType,
        page: state.page
      });

      state.items = state.items.concat(getExceptionItems(res.rows));
      state.itemsTotalCount = res.count;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    try {
      state.isPagination = true;
      state.page = state.page + 1;
      await fetchExceptions();
    } catch {
      state.page--;
    } finally {
      state.isPagination = false;
    }
  };

  const callPagination = (event: Event): void => {
    if (state.isPagination) return;
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.itemsTotalCount,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const clearData = (): void => {
    state.items = [];
    state.itemsTotalCount = 0;
    state.page = 0;
  };

  return {
    state,
    callPagination,
    clearData,
    paginationFetch,
    fetchExceptions,
    getExceptionItems
  };
};

export default useExceptionTable;
