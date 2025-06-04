import { useDetalStore } from '@/stores/detal';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { handleScroll } from '@/utils/pagination';
import {
  enumDeficit,
  IResponseRowsPagination,
  ModelDetalDeficit,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, watch } from 'vue';

export const useDeficitDetalTable = (options?: {
  decorators?: {
    fetch?: <T extends (...args: any[]) => Promise<any>>(
      calle: T
    ) => (...args: Parameters<T>) => Promise<ReturnType<T>>;
    clearPagination?: <T extends () => any>(calle: T) => () => void;
  };
}) => {
  const detalStore = useDetalStore();
  const shipmentStore = useShipmentStore();
  const stockStore = useStockOrderStore();

  const state = reactive<{
    isScrolling: boolean;
    selectEnumDeficit: enumDeficit;
    selectEnumStatus: statusWorkingsDeficit;
    stockIds: number[];
    shipmentsIds: number[];
    searchString: string;
    page: number;
    typeEntity: OrderTypeEnum;
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    selectEnumDeficit: enumDeficit.all,
    selectEnumStatus: statusWorkingsDeficit.all,
    stockIds: [],
    shipmentsIds: [],
    typeEntity: OrderTypeEnum.buyer
  });

  const { allDetal, allDetalCount } = storeToRefs(detalStore);

  watch(
    [
      () => state.searchString,
      () => state.typeEntity,
      () => state.selectEnumDeficit,
      () => state.selectEnumStatus,
      () => state.stockIds,
      () => state.shipmentsIds
    ],
    async () => {
      clearPagination();
      await fetchProductDeficit();
    }
  );

  watch(
    () => state.typeEntity,
    async () => {
      clearPagination();
      state.stockIds = [];
      state.shipmentsIds = [];
      await fetchProductDeficit();
    }
  );

  const fetchProductDeficit =
    async (): Promise<IResponseRowsPagination<ModelDetalDeficit> | null> => {
      let detalIds = [];
      let shipmentsIds = null;

      if (state.typeEntity === OrderTypeEnum.buyer) {
        detalIds = shipmentStore.getShipments.flatMap(shipment =>
          state.shipmentsIds.includes(shipment.id) && shipment.detals
            ? shipment.detals.map(detal => detal.id)
            : []
        );

        shipmentsIds = state.shipmentsIds;

        if (state.shipmentsIds.length && !detalIds.length) {
          clearPagination();
          return null;
        }
      } else if (state.typeEntity === OrderTypeEnum.sclad) {
        detalIds = stockStore.getStockOrders
          .filter(
            stock =>
              state.stockIds.includes(stock.id) &&
              stock.items.some(item => item.detal_id)
          )
          .flatMap(stock => stock.items.map(item => item.detal_id));

        detalIds = detalIds.flat();

        if (state.stockIds.length && !detalIds.length) {
          clearPagination();
          return null;
        }
      }

      // функция запроса данных
      const func =
        async (): Promise<IResponseRowsPagination<ModelDetalDeficit> | null> => {
          const res = await detalStore.fetchDeficit({
            stautsWorking: state.selectEnumStatus,
            statusDeficit: state.selectEnumDeficit,
            shipmentIds: shipmentsIds,
            detalIds: detalIds,
            searchString: state.searchString,
            page: state.page
          });

          return res;
        };

      // если передан декоратор, то оборачиваем функию запрос в нее
      // в основном для loder
      if (options?.decorators?.fetch) {
        const res = await options.decorators.fetch(func)();

        return res;
      }

      const res = await func();

      return res;
    };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;

    await fetchProductDeficit();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: allDetalCount.value,
      allFilesLength: allDetal.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      detalStore.clearDetal();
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
    state.selectEnumDeficit = enumDeficit.all;
    state.selectEnumStatus = statusWorkingsDeficit.all;
    state.shipmentsIds = [];
    state.stockIds = [];
  };

  return {
    state,
    fetchProductDeficit,
    callPagination,
    clearPagination,
    resetFilters,
    allDetal
  };
};
