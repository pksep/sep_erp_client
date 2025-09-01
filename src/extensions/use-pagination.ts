import { handleScroll } from '@/utils/pagination';
import { reactive } from 'vue';
import type { PaginationProps } from './interface/interface';

interface PaginationReturn {
  update?: () => Promise<void>;
  callPagination: (event: Event) => void;
  fetchData: () => Promise<void>;
}

export const usePagination = (props: PaginationProps): PaginationReturn => {
  /*
  const scrollToTop = (): void => {
    if (props.tableRef.value) {
      (
        props.tableRef.value as unknown as { scrollToTop: () => void }
      )?.scrollToTop();
    }
  };
   */

  const state = reactive({
    page: 0,
    isActive: false,
    isTableScrolling: false
  });

  const fetchData = async (page: number = 0): Promise<void> => {
    await props.paginationFunction({ page });
  };

  const paginationFetch = async (): Promise<void> => {
    state.page += 1;
    await fetchData(state.page);
  };

  const update = async (): Promise<void> => {
    // scrollToTop();
    clearPaginationData();
    await fetchData();
  };

  const clearPaginationData = (): void => {
    state.page = 0;
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: props.itemsCount,
      itemsLength: props.itemsLength,
      state: state,
      scrollElement: `.${props.type} .scroll-wrapper__slot`
    });
  };

  return {
    update,
    fetchData,
    callPagination
  };
};
