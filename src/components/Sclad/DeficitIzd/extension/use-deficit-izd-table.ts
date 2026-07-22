import useProduct from '@/api/product';
import useShipments from '@/api/shipments';
import useStockOrder from '@/api/stock-order';
import {
  getQueryBoolean,
  setQueryBoolean
} from '@/extensions/filters/query-filter-utils';
import useFilters from '@/extensions/filters/use-filter';
import useSignal from '@/extensions/use-signal';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import { isAbortError, showMessage } from '@/utils';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { isClientError } from '@pksep/reqi';
import {
  IResponseRowsPagination,
  ModelProductDeficit,
  OrderTypeEnum,
  ProductionPlanSortField,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import { nextTick, reactive, watch } from 'vue';
import { LocationQueryValue } from 'vue-router';

export const useDeficitIzdTable = (
  options?: IExtenstionOptions & {
    filters?: {
      searchString?: string;
      selectEnumStatus?: statusWorkingsDeficit;
      ordersIds?: number[];
      orderType?: OrderTypeEnum;
      isDiscontinued?: LocationQueryValue;
    };
  }
) => {
  const { fetchDeficit } = useProduct();
  const shipmentStore = useShipmentStore();
  const { fetchAllShipmentsById } = useShipments();
  const stockStore = useStockOrderStore();
  const { fetchOneStockOrder } = useStockOrder();
  const { createUpdateDataSignal, signal } = useSignal();

  const { setQueries } = useFilters();

  const state = reactive<{
    isScrolling: boolean;
    isCanFetch: boolean;
    selectEnumStatus: statusWorkingsDeficit;
    stockIds: number[];
    shipmentsIds: number[];
    searchString: string;
    page: number;
    isPaginating: boolean;
    isErrorFetch: boolean;
    loader: boolean;
    typeEntity: OrderTypeEnum;
    isDiscontinued?: boolean;
    items: (ModelProductDeficit & {
      warehouseReadinessDate: string | null;
    })[];
    itemsTotalCount: number;
    sortedThColumns: ITableSortThItem<
      Extract<
        ProductionPlanSortField,
        ProductionPlanSortField.warehouseReadinessDate
      >
    >[];
  }>({
    isScrolling: false,
    isCanFetch: true,
    isPaginating: false,
    isErrorFetch: false,
    loader: false,
    isDiscontinued: options?.filters?.isDiscontinued
      ? getQueryBoolean(options?.filters?.isDiscontinued)
      : false,
    page: 0,
    searchString: options?.filters?.searchString || '',
    selectEnumStatus:
      options?.filters?.selectEnumStatus || statusWorkingsDeficit.all,
    shipmentsIds:
      options?.filters?.orderType === OrderTypeEnum.buyer
        ? options?.filters?.ordersIds || []
        : [],
    stockIds:
      options?.filters?.orderType === OrderTypeEnum.sclad
        ? options?.filters?.ordersIds || []
        : [],
    typeEntity: options?.filters?.orderType || OrderTypeEnum.buyer,
    items: [],
    itemsTotalCount: 0,
    sortedThColumns: [
      {
        sortDesc: undefined,
        sortField: ProductionPlanSortField.warehouseReadinessDate
      }
    ]
  });

  // используется для первой иницилизации фильтра по заказам, при переходе на страницу с сохраненными query параметрами
  const staticOrderIds = options?.filters?.ordersIds || [];

  watch(
    [
      () => state.searchString,
      () => state.selectEnumStatus,
      () => state.stockIds,
      () => state.shipmentsIds,
      () => state.sortedThColumns,
      () => state.isDiscontinued
    ],
    async () => {
      setPath();

      if (!state.isCanFetch) return;
      clearPagination();
      state.loader = true;
      await fetchProductDeficit();
    }
  );

  watch(
    () => state.typeEntity,
    () => {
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
    async (): Promise<IResponseRowsPagination<ModelProductDeficit> | null> => {
      // Храним signal текущего API-запроса для корректной обработки отмены.
      let currentSignal: AbortSignal | null = null;

      try {
        // Сбрасываем прошлую ошибку перед новым запросом дефицита изделий.
        state.isErrorFetch = false;

        let productIds = [];
        let shipmentsIds = null;

        if (state.typeEntity === OrderTypeEnum.buyer) {
          const shipmentsList = shipmentStore.getShipments;

          // Если данные не подгружены, но фильтры переданы, то подгружаем значения для фильтров отдельно
          // Для ситуаций с сохраненными фильтрами
          if (!shipmentsList.length && state.shipmentsIds.length) {
            const promises = [];

            state.shipmentsIds.forEach(id => {
              promises.push(
                (async () => {
                  const shipments = await fetchAllShipmentsById(id);

                  if (shipments) {
                    shipmentsList.push(shipments);
                  }
                })()
              );
            });

            await Promise.all(promises);
          }

          productIds = shipmentsList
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
          const stockOrderList = stockStore.getStockOrders;
          // Если данные не подгружены, но фильтры переданы, то подгружаем значения для фильтров отдельно
          // Для ситуаций с сохраненными фильтрами
          if (!stockOrderList.length && state.stockIds.length) {
            const promises = [];

            state.stockIds.forEach(id => {
              promises.push(
                (async () => {
                  const stockOrder = await fetchOneStockOrder({
                    id,
                    light: true
                  });

                  if (stockOrder) {
                    stockOrderList.push(stockOrder);
                  }
                })()
              );
            });

            await Promise.all(promises);
          }

          productIds = stockOrderList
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
            // Создаем signal текущего запроса и сохраняем его для последующей отмены.
            currentSignal = createUpdateDataSignal();
            signal.value = currentSignal;

            const res = await fetchDeficit(
              {
                statusWorking: state.selectEnumStatus,
                shipmentIds: shipmentsIds,
                productIds: productIds,
                searchString: state.searchString,
                page: state.page,
                sort: state.sortedThColumns.filter(
                  column => column.sortDesc !== undefined
                ),
                isDiscontinued: state.isDiscontinued
              },
              currentSignal
            );

            // Не применяем результат отмененного запроса.
            if (currentSignal.aborted) return;

            const rows = JSON.parse(JSON.stringify(res.rows));

            state.items = state.items.concat(rows);
            state.itemsTotalCount = res.count;
            state.loader = false;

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
      } catch (error) {
        // Отмененный предыдущим запросом вызов не считается ошибкой загрузки.
        if (isAbortError(error)) return null;

        // Переключаем таблицу в состояние ошибки с возможностью обновления.
        state.isErrorFetch = true;

        if (isClientError(error)) {
          showMessage('', error.message, 'e');
        }

        // Снимаем skeleton и сохраняем текущие строки для повторного запроса.
        state.loader = false;
        return null;
      }
    };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;

    try {
      state.isPaginating = true;
      await fetchProductDeficit();
    } catch {
      state.page--;
    } finally {
      state.isPaginating = false;
    }
  };

  const callPagination = (event: Event) => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.itemsTotalCount,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      state.items = [];
      state.itemsTotalCount = 0;
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const resetFilters = (): void => {
    state.isCanFetch = false;
    nextTick(() => {
      state.isCanFetch = true;
    });

    clearPagination();
    state.searchString = '';
    state.selectEnumStatus = statusWorkingsDeficit.all;
    state.shipmentsIds = [];
    state.stockIds = [];
  };

  /**
   * Сохраняет фильтры в url
   */
  const setPath = (): void => {
    const ordersIds =
      state.typeEntity === OrderTypeEnum.buyer
        ? state.shipmentsIds
        : state.stockIds;

    setQueries({
      q: state.searchString,
      statusWorking: state.selectEnumStatus,
      ordersIds: ordersIds.map(order => order.toString()),
      orderType: state.typeEntity,
      discontinued: setQueryBoolean(state.isDiscontinued)
    });
  };

  const unmountChangeSortTh = (
    items: ITableSortThItem<
      Extract<
        ProductionPlanSortField,
        ProductionPlanSortField.warehouseReadinessDate
      >
    >[]
  ): void => {
    state.sortedThColumns = items;
  };

  /**
   * Заменяем дефецит продукта по id
   * @param id
   * @param product
   */
  const setProductById = (id: number, product: ModelProductDeficit): void => {
    const item = state.items.find(item => item.id === id);

    if (item) {
      Object.assign(item, product);
    }
  };

  return {
    state,
    staticOrderIds,
    fetchProductDeficit,
    callPagination,
    clearPagination,
    resetFilters,
    setProductById,
    unmountChangeSortTh
  };
};
