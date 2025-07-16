import { IMetalloworkingTableOperationItem } from '@/components/Metalloworking/interfaces/interfaces';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { MetalloworkingStatus, ParentType } from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, watch } from 'vue';

const useTableOperation = (
  typeOperationId: number,
  options?: IExtenstionOptions
) => {
  const metalloworkinStore = useMetalworkingStore();

  const { getMetaloworkings, getMetaloworkingsCount } =
    storeToRefs(metalloworkinStore);

  const state = reactive<{
    isScrolling: boolean;
    items: IMetalloworkingTableOperationItem[];
    page: number;
    searchString: string;
    status: MetalloworkingStatus;
    isCanWatch: boolean;
    parentData: {
      parentId: number | null;
      parentType: ParentType;
    } | null;
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    isCanWatch: true,
    items: [],
    status: MetalloworkingStatus.all,
    parentData: null
  });

  watch([() => state.searchString], async () => {
    if (state.isCanWatch) {
      clearPagination();
      await fetchOperations();
    }
  });

  const fetchOperations = async (): Promise<any | null> => {
    // функция запроса данных
    const func = async (): Promise<any | null> => {
      await metalloworkinStore.fetchAllMetalloworkingOperationPagination({
        page: state.page,
        parentData: state.parentData,
        detalIds: [],
        shipmentId: 1,
        searchString: state.searchString,
        operationId: typeOperationId,
        status: state.status
      });
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для loader
    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    const res = await func();

    return res;
  };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;

    await fetchOperations();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getMetaloworkingsCount.value,
      itemsLength: getMetaloworkings.value.length,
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

  // const getOperationItems = (item:)

  return {
    state,
    resetFilters,
    clearPagination,
    callPagination,
    fetchOperations,
    paginationFetch
  };
};

export default useTableOperation;
