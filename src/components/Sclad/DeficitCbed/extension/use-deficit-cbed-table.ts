import useCbed from '@/api/cbed';
import useShipments from '@/api/shipments';
import useStockOrder from '@/api/stock-order';
import { ITagOption } from '@/components/interface';
import {
  IDeficitCbedItem,
  IDeficitCbedTableOptions
} from '@/components/Sclad/DeficitCbed/interface/interface';
import {
  getQueryBoolean,
  setQueryBoolean
} from '@/extensions/filters/query-filter-utils';
import useFilters from '@/extensions/filters/use-filter';
import useSignal from '@/extensions/use-signal';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import { showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import type { TWarehouseReadinessSortField } from '@/utils/interface/sorting';
import { handleScroll } from '@/utils/pagination';
import { getTimeFromHour } from '@/utils/time';
import { isClientError } from '@pksep/reqi';
import {
  enumDeficit,
  GetDeficitDtoZodType,
  IResponseRowsPagination,
  ModelCbed,
  ModelStockOrder,
  ModelStockOrderItem,
  moreMinusNum,
  OrderTypeEnum,
  ProductionPlanSortField,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import { nextTick, reactive, watch } from 'vue';
import {
  getWarehouseReadinessDateFilter,
  getWarehouseReadinessDateFilterQuery,
  WarehouseReadinessDateFilterEnum
} from '@/utils/filters/warehouse-readiness-date-filter';

const useDeficitCbedTable = (options?: IDeficitCbedTableOptions) => {
  const shipmentStore = useShipmentStore();
  const { fetchAllShipmentsById } = useShipments();
  const stockStore = useStockOrderStore();
  const { fetchOneStockOrder } = useStockOrder();

  const { fetchPaginateDeficit } = useCbed();
  const { setQueries } = useFilters();
  const { createUpdateDataSignal, signal } = useSignal();
  let resolvedCbedIds: number[] = [];
  let resolvedShipmentIds: number[] | null = null;

  const state = reactive<{
    searchValue: string;
    page: number;
    statusWorking: statusWorkingsDeficit;
    optionsWorking: ITagOption<statusWorkingsDeficit>[];
    optionsDeficit: ITagOption<enumDeficit>[];
    stockIds: number[];
    shipmentsIds: number[];
    typeEntity: OrderTypeEnum;
    items: IDeficitCbedItem[];
    itemsTotalCount: number;
    isCanFetch: boolean;
    isPaginating: boolean;
    isErrorFetch: boolean;
    loader: boolean;
    isDiscontinued: boolean;
    warehouseReadinessDateFilter: WarehouseReadinessDateFilterEnum;
    sortedThColumns: ITableSortThItem<TWarehouseReadinessSortField>[];
  }>({
    searchValue: options?.filters?.searchValue || '',
    page: 0,
    statusWorking: options?.filters?.statusWorking || statusWorkingsDeficit.all,
    stockIds:
      options?.filters?.orderType === OrderTypeEnum.sclad
        ? options?.filters?.ordersIds || []
        : [],
    shipmentsIds:
      options?.filters?.orderType === OrderTypeEnum.buyer
        ? options?.filters?.ordersIds || []
        : [],
    typeEntity: options?.filters?.orderType || OrderTypeEnum.buyer,
    items: [],
    itemsTotalCount: 0,
    isCanFetch: false,
    isPaginating: false,
    isErrorFetch: false,
    loader: false,
    isDiscontinued: options?.filters?.isDiscontinued
      ? getQueryBoolean(options.filters.isDiscontinued)
      : false,
    warehouseReadinessDateFilter: getWarehouseReadinessDateFilter(
      options?.filters?.warehouseReadinessDateFilter
    ),
    sortedThColumns: [
      {
        sortDesc: undefined,
        sortField: ProductionPlanSortField.warehouseReadinessDate
      }
    ],
    optionsWorking: [
      {
        label: 'Заказано',
        value: statusWorkingsDeficit.order,
        type: 'green'
      },
      {
        label: 'Не заказано',
        value: statusWorkingsDeficit.notOrder,
        type: 'red'
      }
    ],
    optionsDeficit: [
      {
        label: 'Общие',
        value: enumDeficit.common,
        type: 'blue'
      },
      {
        label: 'Заказы покупателя',
        value: enumDeficit.customerOrders,
        type: 'green'
      }
    ]
  });

  // используется для первой иницилизации фильтра по заказам, при переходе на страницу с сохраненными query параметрами
  const staticOrderIds = options?.filters?.ordersIds || [];

  watch(
    [
      () => state.searchValue,
      () => state.statusWorking,
      () => state.stockIds,
      () => state.shipmentsIds,
      () => state.sortedThColumns,
      () => state.isDiscontinued,
      () => state.warehouseReadinessDateFilter
    ],
    async () => {
      setPath();
      if (!state.isCanFetch) return;
      clearPagination();
      state.loader = true;
      await fetchCbedDeficit();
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

  const unmountSearch = (value: string): void => {
    state.searchValue = value;
  };

  const unmountPaginate = async (value: boolean): Promise<void> => {
    if (!state.isCanFetch || !value) return;
    if (state.items.length >= state.itemsTotalCount) return;
    state.isCanFetch = false;

    await paginationFetch();
  };

  const unmountChangeStatusWorking = (value: statusWorkingsDeficit[]): void => {
    state.statusWorking = value[0] || statusWorkingsDeficit.all;
  };

  /**
   * Обрабатывает изменение сортировки таблицы.
   * @param items правила сортировки, выбранные в заголовке таблицы
   */
  const unmountChangeSortTh = async (
    items: ITableSortThItem<TWarehouseReadinessSortField>[]
  ): Promise<void> => {
    // Сохраняем выбранные правила, чтобы следующий запрос ушел с актуальной сортировкой.
    state.sortedThColumns = items;
  };

  const fetchCbedDeficit = async (): Promise<
    IResponseRowsPagination<ModelCbed>
  > => {
    // Храним signal текущего API-запроса для корректной обработки отмены.
    let currentSignal: AbortSignal | null = null;

    try {
      // Сбрасываем прошлую ошибку перед новым запросом дефицита сборочных единиц.
      state.isErrorFetch = false;

      let cbedIds: number[] = [];
      let shipmentsIds: number[] | null = null;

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

        cbedIds = shipmentsList
          .filter(
            shipment =>
              state.shipmentsIds.includes(shipment.id) && shipment.product
          )
          .flatMap(shipment => shipment.cbeds)
          .map(cbed => cbed.id);

        shipmentsIds = state.shipmentsIds;

        if (state.shipmentsIds.length && !cbedIds.length) {
          resolvedCbedIds = [-1];
          resolvedShipmentIds = [...state.shipmentsIds];
          clearPagination();
          state.loader = false;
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

        cbedIds = stockOrderList
          .filter(
            stock =>
              state.stockIds.includes(stock.id) &&
              stock.items.some(item => item.cbed_id)
          )
          .flatMap(stock => stock.items.map(item => item.cbed_id));

        cbedIds = cbedIds.flat();

        if (state.stockIds.length && !cbedIds.length) {
          resolvedCbedIds = [-1];
          resolvedShipmentIds = null;
          clearPagination();
          state.loader = false;
          return null;
        }
      }

      resolvedCbedIds = [...cbedIds];
      resolvedShipmentIds = shipmentsIds ? [...shipmentsIds] : null;

      const func = async (): Promise<IResponseRowsPagination<ModelCbed>> => {
        // Создаем signal текущего запроса и сохраняем его для последующей отмены.
        currentSignal = createUpdateDataSignal();
        signal.value = currentSignal;

        const res = await fetchPaginateDeficit(
          { ...getExcelExportFilters(), page: state.page },
          currentSignal
        );

        if (currentSignal.aborted) {
          state.isCanFetch = true;
          return null;
        }

        state.items = state.items.concat(res.rows.map(getDeficiCbedItem));
        state.itemsTotalCount = res.count;

        nextTick(() => {
          state.isCanFetch = true;
        });

        state.loader = false;

        return res;
      };

      if (options?.decorators?.fetch) {
        const res = await options.decorators.fetch(func)();
        return res;
      }

      return await func();
    } catch (error) {
      // Отмененный предыдущим запросом вызов не считается ошибкой загрузки.
      if (currentSignal?.aborted) return null;

      // Переключаем таблицу в состояние ошибки с возможностью обновления.
      state.isErrorFetch = true;

      if (isClientError(error)) {
        showMessage('', error.message, 'e');
      }

      // Разрешаем повторный запрос и сохраняем текущие строки таблицы.
      state.isCanFetch = true;
      state.loader = false;
      return null;
    }
  };

  const getExcelExportFilters = (): Omit<GetDeficitDtoZodType, 'page'> => ({
    statusWorking: state.statusWorking,
    cbedIds: [...resolvedCbedIds],
    shipmentIds: resolvedShipmentIds
      ? [...resolvedShipmentIds]
      : resolvedShipmentIds,
    searchString: state.searchValue,
    sort: state.sortedThColumns.filter(column => column.sortDesc !== undefined),
    isDiscontinued: state.isDiscontinued,
    warehouseReadinessDateFilter: state.warehouseReadinessDateFilter
  });

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;

    try {
      state.isPaginating = true;
      await fetchCbedDeficit();
    } catch {
      state.page--;
    } finally {
      state.isPaginating = false;
    }
  };

  const clearPagination = (): void => {
    const func = (): void => {
      state.page = 0;
      state.items = [];
      state.itemsTotalCount = 0;
    };

    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.itemsTotalCount,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  /**
   * Сбрасывает фильтры дефицита сборочных единиц и загружает исходную выборку.
   */
  const resetFilters = async (): Promise<void> => {
    // Временно отключаем watcher, чтобы массовый сброс выполнил один запрос.
    state.isCanFetch = false;
    // Очищаем строки таблицы и пагинацию.
    clearPagination();
    // Очищаем строку поиска.
    state.searchValue = '';
    // Возвращаем фильтр статуса к варианту «Все».
    state.statusWorking = statusWorkingsDeficit.all;
    // Очищаем выбранные заказы покупателей.
    state.shipmentsIds = [];
    // Очищаем выбранные заказы склада.
    state.stockIds = [];
    // Отключаем фильтр снятых с производства позиций.
    state.isDiscontinued = false;
    // Отключаем фильтр несоответствия требуемой дате.
    state.warehouseReadinessDateFilter = WarehouseReadinessDateFilterEnum.all;
    // Возвращаем сортировку таблицы к исходному состоянию.
    state.sortedThColumns = [
      {
        sortDesc: undefined,
        sortField: ProductionPlanSortField.warehouseReadinessDate
      }
    ];

    // Даём watcher синхронизировать URL при отключённой автоматической загрузке.
    await nextTick();
    // Показываем загрузку исходной выборки.
    state.loader = true;

    try {
      // Выполняем единственный запрос с очищенными фильтрами.
      await fetchCbedDeficit();
    } finally {
      // Возвращаем автоматическую загрузку для следующих изменений фильтров.
      state.isCanFetch = true;
    }
  };

  const getDeficiCbedItem = (
    cbed: ModelCbed & {
      warehouseReadinessDate: string | null;
      isOrderedByStockOrder?: boolean;
    }
  ): IDeficitCbedItem => {
    const statusType: 'green' | 'red' =
      cbed.production_ordered > 0 &&
      cbed.production_ordered + cbed.quantity - cbed.deficit_by_sclad >=
        cbed.min_remaining
        ? 'green'
        : 'red';

    let status: 'Заказано' | 'Не заказано' = 'Не заказано';
    if (statusType === 'green') {
      status = 'Заказано';
    }
    return {
      id: cbed.id,
      name: cbed.name,
      designation: cbed.designation,
      attention: cbed.attention,
      discontinued: cbed.discontinued,
      description: cbed.description,
      deficit: cbed.deficit,
      demand: cbed.deficit_by_sclad,
      remaining: cbed.quantity,
      minRemaining: cbed.min_remaining,
      recommendedRemaining: cbed.min_remaining * 3,
      timeNorm: cbed.parametrs[0]?.znach
        ? getTimeFromHour(+cbed.parametrs[0]?.znach)
        : '0 / 0',
      myQuantity: moreMinusNum(
        cbed.deficit_by_sclad - cbed.quantity - cbed.production_ordered
      ),
      orderedByProduction: cbed.production_ordered,
      realRemaining:
        cbed.production_ordered + cbed.quantity - cbed.deficit_by_sclad,
      status,
      statusType,
      shipmentsCount: cbed.shipments_kolvo,
      listCbed: cbed.listCbed,
      warehouseReadinessDate: getLocalDate(cbed.warehouseReadinessDate, '-'),
      actualShipment: cbed.actual_shipment,
      isOrderedByStockOrder: cbed.isOrderedByStockOrder
    };
  };

  const setCbedById = (cbed: IDeficitCbedItem): void => {
    const item = state.items.find(item => item.id === cbed.id);

    if (item) {
      Object.assign(item, cbed);
    }
  };

  /**
   * Изменяем количество "реального остатка" и "заказано на приозводстве"
   * @param id
   * @param minusValue
   */
  const changeMyQuantity = (
    id: number,
    minusValue: number,
    isChild: boolean = false
  ): void => {
    const item = state.items.find(item => item.id === id);

    if (!isChild) {
      item.myQuantity = moreMinusNum(item.myQuantity - minusValue);
      item.orderedByProduction = item.orderedByProduction + minusValue;
    } else {
      item.deficit = item.deficit - minusValue;
      item.demand = item.demand + minusValue;
    }

    item.realRemaining =
      item.orderedByProduction + item.remaining - item.demand;

    const statusType: 'green' | 'red' =
      item.orderedByProduction > 0 &&
      item.orderedByProduction + item.remaining - item.demand >=
        item.minRemaining
        ? 'green'
        : 'red';

    let status: 'Заказано' | 'Не заказано' = 'Не заказано';
    if (statusType === 'green') {
      status = 'Заказано';
    }

    item.status = status;
    item.statusType = statusType;

    for (const childrenCbed of item.listCbed) {
      const childrenItem = state.items.find(
        item => item.id === childrenCbed.id
      );

      if (!childrenItem) {
        continue;
      }

      const value = minusValue * childrenCbed.quantity;

      changeMyQuantity(childrenItem.id, value, true);
    }

    setCbedById(item);
  };

  /**
   * Обрабатывает перенос заказа склада в архив
   * @param item
   */
  const unmountDeleteStockOrder = (item: ModelStockOrder): void => {
    const unfinishedStockOrderItems = item.items.filter(item => !item.ban);

    unfinishedStockOrderItems.forEach(orderItem => {
      unmountDeleteStockOrderItem(orderItem);
    });
  };

  /**
   * Обрабатывает перенос в архив элемента заказа склада
   * @param stockOrderItem
   */
  const unmountDeleteStockOrderItem = (
    stockOrderItem: ModelStockOrderItem
  ): void => {
    const value = -stockOrderItem.count_shipments;

    changeMyQuantity(stockOrderItem.cbed_id, value);
  };

  /**
   * Обрабатывает изменения элемента заказа склада
   * @param newItem
   * @param oldItem
   */
  const unmountChangeStockOrderItem = (
    newItem: ModelStockOrderItem,
    oldItem: ModelStockOrderItem
  ): void => {
    const value = newItem.count_shipments - oldItem.count_shipments;
    changeMyQuantity(newItem.cbed_id, value);
  };

  // Получение id выбранных заказов в фильтре заказа
  const unmountSelectOrderFilter = (ids: number[]): void => {
    switch (state.typeEntity) {
      case OrderTypeEnum.buyer:
        state.shipmentsIds = ids;
        break;

      case OrderTypeEnum.sclad:
        state.stockIds = ids;
        break;
    }
  };

  // Смена типа в фильтре заказов
  const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
    state.typeEntity = type;
  };

  const setPath = (): void => {
    const ordersIds =
      state.typeEntity === OrderTypeEnum.buyer
        ? state.shipmentsIds
        : state.stockIds;

    setQueries({
      q: state.searchValue || undefined,
      statusWorking:
        state.statusWorking === statusWorkingsDeficit.all
          ? undefined
          : state.statusWorking,
      ordersIds: ordersIds.length
        ? ordersIds.map(order => order.toString())
        : undefined,
      orderType: ordersIds.length ? state.typeEntity : undefined,
      isDiscontinued: setQueryBoolean(state.isDiscontinued),
      warehouseReadinessDateFilter: getWarehouseReadinessDateFilterQuery(
        state.warehouseReadinessDateFilter
      )
    });
  };

  return {
    state,
    staticOrderIds,
    fetchCbedDeficit,
    clearPagination,
    resetFilters,
    getExcelExportFilters,
    callPagination,
    unmountSearch,
    unmountPaginate,
    changeMyQuantity,
    unmountChangeStockOrderItem,
    unmountDeleteStockOrderItem,
    unmountDeleteStockOrder,
    unmountChangeStatusWorking,
    unmountChangeSortTh,
    unmountSelectOrderFilter,
    unmountChangeTypeOrderFilter
  };
};

export default useDeficitCbedTable;
