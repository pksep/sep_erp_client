import useFilters from '@/extensions/filters/use-filter';
import { useDetalStore } from '@/stores/detal';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  enumDeficit,
  IResponseRowsPagination,
  ModelDetalDeficit,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { nextTick } from 'process';
import { reactive, watch } from 'vue';

export const useDeficitDetalTable = (
  options?: IExtenstionOptions & {
    filters?: {
      searchString?: string;
      statusWorking?: statusWorkingsDeficit;
      statusDeficit?: enumDeficit;
      ordersIds?: number[];
      orderType?: OrderTypeEnum;
    };
  }
) => {
  const detalStore = useDetalStore();
  const shipmentStore = useShipmentStore();
  const stockStore = useStockOrderStore();

  const { setQueries } = useFilters();

  const state = reactive<{
    isScrolling: boolean;
    selectEnumDeficit: enumDeficit;
    selectEnumStatus: statusWorkingsDeficit;
    stockIds: number[];
    shipmentsIds: number[];
    searchString: string;
    page: number;
    typeEntity: OrderTypeEnum;
    isCanFetch: boolean;
  }>({
    isScrolling: false,
    page: 0,
    searchString: options?.filters?.searchString || '',
    selectEnumDeficit: options?.filters?.statusDeficit || enumDeficit.all,
    selectEnumStatus:
      options?.filters?.statusWorking || statusWorkingsDeficit.all,
    stockIds:
      options?.filters?.orderType === OrderTypeEnum.sclad
        ? options?.filters?.ordersIds || []
        : [],
    shipmentsIds:
      options?.filters?.orderType === OrderTypeEnum.buyer
        ? options?.filters?.ordersIds || []
        : [],
    typeEntity: options?.filters?.orderType || OrderTypeEnum.buyer,
    isCanFetch: true
  });

  const { allDetal, allDetalCount } = storeToRefs(detalStore);

  watch(
    [
      () => state.searchString,
      () => state.selectEnumDeficit,
      () => state.selectEnumStatus,
      () => state.stockIds,
      () => state.shipmentsIds
    ],
    async () => {
      setPath();
      if (!state.isCanFetch) return;
      clearPagination();
      await fetchProductDeficit();
    }
  );

  watch(
    () => state.typeEntity,
    async () => {
      // Если не были выбраны фильтро до, то ставим флаг на то, чтобы не грузить новый набор дефицитов
      if (!state.shipmentsIds.length && !state.stockIds.length) {
        state.isCanFetch = false;
        nextTick(() => {
          state.isCanFetch = true;
        });
      }

      state.shipmentsIds = [];
      state.stockIds = [];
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
            statusWorking: state.selectEnumStatus,
            statusDeficit: state.selectEnumDeficit,
            shipmentIds: shipmentsIds,
            detalIds: detalIds,
            searchString: state.searchString,
            page: state.page
          });

          nextTick(() => {
            state.isCanFetch = true;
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
      itemsCount: allDetalCount.value,
      itemsLength: allDetal.value.length,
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

  const setPath = (): void => {
    const ordersIds =
      state.typeEntity === OrderTypeEnum.buyer
        ? state.shipmentsIds
        : state.stockIds;

    setQueries({
      q: state.searchString,
      statusDeficit: state.selectEnumDeficit,
      statusWorking: state.selectEnumStatus,
      ordersIds: ordersIds.map(order => order.toString()),
      orderType: state.typeEntity
    });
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
