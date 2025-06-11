import { useProductStore } from '@/stores/product';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { handleScroll } from '@/utils/pagination';
import {
  enumDeficit,
  IResponseRowsPagination,
  ModelProductDeficit,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, watch } from 'vue';

export const useDeficitIzdTable = (options?: {
  decorators?: {
    fetch?: <T extends (...args: any[]) => Promise<any>>(
      calle: T
    ) => (...args: Parameters<T>) => Promise<ReturnType<T>>;
    clearPagination?: <T extends () => any>(calle: T) => () => void;
  };
}) => {
  const productStore = useProductStore();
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
    shipmentsIds: [],
    stockIds: [],
    typeEntity: OrderTypeEnum.buyer
  });

  const { allProductsCount, allProduct } = storeToRefs(productStore);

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
      state.shipmentsIds = [];
      state.stockIds = [];
      await fetchProductDeficit();
    }
  );

  const fetchProductDeficit =
    async (): Promise<IResponseRowsPagination<ModelProductDeficit> | null> => {
      let productIds = [];
      let shipmentsIds = null;

      if (state.typeEntity === OrderTypeEnum.buyer) {
        productIds = shipmentStore.getShipments
          .filter(
            shipment =>
              state.shipmentsIds.includes(shipment.id) && shipment.product
          )
          .map(shipment => shipment.product.id);

        shipmentsIds = state.shipmentsIds;

        if (state.shipmentsIds.length && !productIds.length) {
          clearPagination();
          return null;
        }
      } else if (state.typeEntity === OrderTypeEnum.sclad) {
        productIds = stockStore.getStockOrders
          .filter(
            stock =>
              state.stockIds.includes(stock.id) &&
              stock.items.some(item => item.product_id)
          )
          .flatMap(stock => stock.items.map(item => item.product_id));

        productIds = productIds.flat();

        if (state.stockIds.length && !productIds.length) {
          clearPagination();
          return null;
        }
      }
      // функция запроса данных
      const func =
        async (): Promise<IResponseRowsPagination<ModelProductDeficit> | null> => {
          const res = await productStore.fetchDeficit({
            stautsWorking: state.selectEnumStatus,
            statusDeficit: state.selectEnumDeficit,
            shipmentIds: shipmentsIds,
            productIds: productIds,
            searchString: state.searchString,
            page: state.page
          });

          return res;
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

    await fetchProductDeficit();
  };

  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: allProductsCount.value,
      allFilesLength: allProduct.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      productStore.clearProduct();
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
    resetFilters
  };
};
