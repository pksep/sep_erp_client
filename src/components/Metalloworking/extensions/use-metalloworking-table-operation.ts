import { IMetalloworkingTableOperationItem } from '@/components/Metalloworking/interfaces/interfaces';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  MetalloworkingStatus,
  ModelMetaloworking,
  ParentType
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, toValue, watch } from 'vue';

const useMetalloworkingTableOperation = (
  typeOperationId: () => number,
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
      parentType: ParentType | null;
    };
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    isCanWatch: true,
    items: [],
    status: MetalloworkingStatus.all,
    parentData: {
      parentId: null,
      parentType: null
    }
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
      const res =
        await metalloworkinStore.fetchAllMetalloworkingOperationPagination({
          page: state.page,
          parentData: state.parentData,
          detalIds: [],
          shipmentId: null,
          searchString: state.searchString,
          operationId: toValue(typeOperationId),
          status: state.status
        });

      if (res) {
        state.items = state.items.concat(
          res.rows.map(item => getOperationItems(item))
        );
        return res;
      }

      console.log(state.items);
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
      metalloworkinStore.clearMetallworking();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const resetFilters = (): void => {
    state.isCanWatch = false;
    state.searchString = '';
    state.isCanWatch = true;
  };

  const getOperationItems = (
    item: ModelMetaloworking
  ): IMetalloworkingTableOperationItem => {
    return {
      id: item.id,
      complited: item.kolvo_create,
      count: item.kolvo_shipments,
      dataExecution: '2',
      dateShipment: '2',
      dateUrgency: '2',
      designation: 'designation',
      executer: 'executer',
      image: item.entity.ava_path || '',
      name: item.entity.name,
      operations: item?.entity?.techProcesses?.operations?.length || 0,
      parametrs: 'parametrs',
      remaining: item.kolvo_shipments - item.kolvo_create,
      standartTime: 'standartTime',
      status: 'working',
      worked: 1,
      workpiece: 'workpiece',
      prevOperation: 'prevOperation',
      nextOperation: 'nextOperation'
    };
  };

  return {
    state,
    resetFilters,
    clearPagination,
    callPagination,
    fetchOperations,
    paginationFetch
  };
};

export default useMetalloworkingTableOperation;
