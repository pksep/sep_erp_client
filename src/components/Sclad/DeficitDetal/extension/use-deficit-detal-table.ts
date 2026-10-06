import useDetal from '@/api/detal';
import useShipments from '@/api/shipments';
import useStockOrder from '@/api/stock-order';
import {
  IDeficitDetalTableOptions,
  IDeficitDetalTableItem,
  TDetalDeficitStatus
} from '@/components/Sclad/DeficitDetal/interface/interface';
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
  GetDetalDeficitDtoType,
  IResponseRowsPagination,
  lessPlusNum,
  ModelDetalDeficit,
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

export const useDeficitDetalTable = (options?: IDeficitDetalTableOptions) => {
  const { fetchDetalDeficit } = useDetal();
  const shipmentStore = useShipmentStore();
  const { fetchAllShipmentsById } = useShipments();
  const stockStore = useStockOrderStore();
  const { fetchOneStockOrder } = useStockOrder();

  const { setQueries } = useFilters();
  const { createUpdateDataSignal, signal } = useSignal();
  let resolvedDetalIds: number[] = [];
  let resolvedShipmentIds: number[] | null = null;

  const state = reactive<{
    isScrolling: boolean;
    selectEnumStatus: statusWorkingsDeficit;
    stockIds: number[];
    shipmentsIds: number[];
    searchString: string;
    page: number;
    typeEntity: OrderTypeEnum;
    isCanFetch: boolean;
    items: IDeficitDetalTableItem[];
    countTotalItems: number;
    loader: boolean;
    isErrorFetch: boolean;
    isPaginating: boolean;
    isDiscontinued: boolean;
    warehouseReadinessDateFilter: WarehouseReadinessDateFilterEnum;
    sortedThColumns: ITableSortThItem<TWarehouseReadinessSortField>[];
  }>({
    isScrolling: false,
    page: 0,
    isPaginating: false,
    isErrorFetch: false,
    loader: false,
    searchString: options?.filters?.searchString || '',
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
    isCanFetch: true,
    items: [],
    countTotalItems: 0,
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
      () => state.isDiscontinued,
      () => state.warehouseReadinessDateFilter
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
      // Сбрасываем прошлую ошибку перед новым запросом дефицита деталей.
      state.isErrorFetch = false;

      let detalIds: number[] = [];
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

        detalIds = shipmentsList.flatMap(shipment =>
          state.shipmentsIds.includes(shipment.id) && shipment.detals
            ? shipment.detals.map(detal => detal.id)
            : []
        );

        shipmentsIds = state.shipmentsIds;

        if (state.shipmentsIds.length && !detalIds.length) {
          resolvedDetalIds = [-1];
          resolvedShipmentIds = [...state.shipmentsIds];
          clearPagination();
          state.countTotalItems = 0;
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

        detalIds = stockOrderList
          .filter(
            stock =>
              state.stockIds.includes(stock.id) &&
              stock.items.some(item => item.detal_id)
          )
          .flatMap(stock => stock.items.map(item => item.detal_id));

        detalIds = detalIds.flat();

        if (state.stockIds.length && !detalIds.length) {
          resolvedDetalIds = [-1];
          resolvedShipmentIds = null;
          clearPagination();
          state.countTotalItems = 0;
          state.loader = false;
          return null;
        }
      }

      resolvedDetalIds = [...detalIds];
      resolvedShipmentIds = shipmentsIds ? [...shipmentsIds] : null;

      // функция запроса данных
      const func =
        async (): Promise<IResponseRowsPagination<ModelDetalDeficit> | null> => {
          // Создаем signal текущего запроса до try, чтобы проверить отмену в catch.
          const currentSignal = createUpdateDataSignal();

          // Сохраняем signal для отмены при запуске следующего запроса.
          signal.value = currentSignal;

          try {
            const res = await fetchDetalDeficit(
              { ...getExcelExportFilters(), page: state.page },
              currentSignal
            );

            // Не применяем результат отмененного запроса.
            if (currentSignal.aborted) return;

            state.items = state.items.concat(res.rows.map(getDeficitDetal));
            state.countTotalItems = res.count;

            state.loader = false;
            return res;
          } catch (error) {
            // Отмененный предыдущим запросом вызов не считается ошибкой загрузки.
            if (currentSignal.aborted) return null;

            // Переключаем таблицу в состояние ошибки с возможностью обновления.
            state.isErrorFetch = true;

            if (isClientError(error)) {
              showMessage('', error.message, 'e');
            }

            // Снимаем skeleton и сохраняем текущие строки таблицы.
            state.loader = false;
            return null;
          } finally {
            nextTick(() => {
              state.isCanFetch = true;
            });
          }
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

  const getExcelExportFilters = (): Omit<GetDetalDeficitDtoType, 'page'> => ({
    statusWorking: state.selectEnumStatus,
    shipmentIds: resolvedShipmentIds
      ? [...resolvedShipmentIds]
      : resolvedShipmentIds,
    detalIds: [...resolvedDetalIds],
    searchString: state.searchString,
    sort: state.sortedThColumns.filter(column => column.sortDesc !== undefined),
    isDiscontinued: state.isDiscontinued,
    warehouseReadinessDateFilter: state.warehouseReadinessDateFilter
  });

  const paginationFetch = async (): Promise<void> => {
    try {
      state.page = state.page + 1;
      state.isPaginating = true;
      await fetchProductDeficit();
    } catch {
      state.page--;
    } finally {
      state.isPaginating = false;
    }
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.countTotalItems,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      state.items = [];
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const getDeficitDetal = (
    originDetal: ModelDetalDeficit & {
      warehouseReadinessDate?: string | null;
    }
  ): IDeficitDetalTableItem => {
    let statusColor: TDetalDeficitStatus = 'red';
    let status = statusWorkingsDeficit.notOrder;

    const cnc = isCnc(originDetal) ? 'yes' : 'no';

    const normalTime = getTimeFromHour(+getNormalTime(originDetal));

    const deficitTakeIntoAccount = lessPlusNum(
      originDetal.deficit + originDetal.production_ordered
    );

    if (
      originDetal.production_ordered +
        originDetal.quantity -
        originDetal.deficit_by_sclad >=
      originDetal.min_remaining
    ) {
      status = statusWorkingsDeficit.order;
      statusColor = 'green';
    } else {
      status = statusWorkingsDeficit.notOrder;
      statusColor = 'red';
    }

    return {
      id: originDetal.id,
      cnc,
      deficitTakeIntoAccount,
      normalTime,
      status,
      statusType: statusColor,
      deficit: originDetal.deficit,
      demand: originDetal.deficit_by_sclad,
      designation: originDetal.designation,
      description: originDetal.description,
      document: originDetal.documents,
      minRemaining: originDetal.min_remaining,
      recommendedRemaining: originDetal.min_remaining * 3,
      myQuantity: originDetal.myQuantity,
      name: originDetal.name,
      parametrs: originDetal.parametrs,
      productionOrdered: originDetal.production_ordered,
      quantity: originDetal.quantity,
      realRemaining: deficitTakeIntoAccount,
      techProcess: originDetal.techProcesses,
      attention: originDetal.attention,
      shipment: originDetal.shipment,
      actualShipmentId: originDetal.actual_shipment_id,
      discontinued: originDetal.discontinued,
      isOrderedByStockOrder: originDetal.isOrderedByStockOrder,
      shipmentsCount: originDetal.shipments_kolvo || 0,
      warehouseReadinessDate: getLocalDate(
        originDetal.warehouseReadinessDate,
        '-'
      )
    };
  };

  const isCnc = (detal: ModelDetalDeficit): boolean => {
    if (!detal?.techProcesses?.operations?.length) return false;
    const op = detal.techProcesses.operations;
    for (const item of op) {
      const typeOperation = (
        item as typeof item & { typeOperation?: { cpu?: boolean } }
      ).typeOperation;

      if (typeOperation?.cpu) return true;
    }
    return false;
  };

  const getNormalTime = (detal: ModelDetalDeficit): string => {
    if (!detal.techProcesses?.id) return '0';
    try {
      let time =
        detal?.techProcesses?.operations?.reduce((sum, operation) => {
          if (operation.ban) return sum;
          sum += operation.preTime + operation.helperTime + operation.mainTime;

          return sum;
        }, 0) ?? 0;

      time = time / 60;

      return time.toFixed(2);
    } catch (e) {
      console.error(e);
      return '0';
    }
  };

  /**
   * Сбрасывает фильтры дефицита деталей и загружает исходную выборку.
   */
  const resetFilters = async (): Promise<void> => {
    // Временно отключаем watcher, чтобы массовый сброс выполнил один запрос.
    state.isCanFetch = false;
    // Очищаем строки таблицы и пагинацию.
    clearPagination();
    // Очищаем строку поиска.
    state.searchString = '';
    // Возвращаем фильтр статуса к варианту «Все».
    state.selectEnumStatus = statusWorkingsDeficit.all;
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
      await fetchProductDeficit();
    } finally {
      // Возвращаем автоматическую загрузку для следующих изменений фильтров.
      state.isCanFetch = true;
    }
  };

  const setPath = (): void => {
    const ordersIds =
      state.typeEntity === OrderTypeEnum.buyer
        ? state.shipmentsIds
        : state.stockIds;

    setQueries({
      q: state.searchString || undefined,
      statusWorking:
        state.selectEnumStatus === statusWorkingsDeficit.all
          ? undefined
          : state.selectEnumStatus,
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

  // выбор в фильтре тега
  const unmountSelectFilter = (
    select: string,
    value: statusWorkingsDeficit | enumDeficit
  ): void => {
    if (value.length > 0) {
      state[select] = value[0];
    } else {
      if (Object.values(enumDeficit).some(val => val === value)) {
        state[select] = enumDeficit.all;
      } else {
        state[select] = statusWorkingsDeficit.all;
      }
    }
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

    console.log('stockOrderItem', stockOrderItem);

    changeMyQuantity(stockOrderItem.detal_id, value);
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
    changeMyQuantity(newItem.detal_id, value);
  };

  const changeMyQuantity = (id: number, minusValue: number): void => {
    const item = state.items.find(item => item.id === id);
    if (!item) return;

    item.myQuantity = moreMinusNum(item.myQuantity - minusValue);
    item.productionOrdered = item.productionOrdered + minusValue;
    item.realRemaining = item.realRemaining + minusValue;
    item.deficitTakeIntoAccount = item.deficitTakeIntoAccount + minusValue;

    let status = statusWorkingsDeficit.order;
    let statusColor: TDetalDeficitStatus = 'green';
    if (
      item.productionOrdered + item.quantity - item.demand >=
      item.minRemaining
    ) {
      status = statusWorkingsDeficit.order;
      statusColor = 'green';
    } else {
      status = statusWorkingsDeficit.notOrder;
      statusColor = 'red';
    }

    item.status = status;
    item.statusType = statusColor;
  };

  return {
    state,
    fetchProductDeficit,
    callPagination,
    staticOrderIds,
    clearPagination,
    resetFilters,
    getExcelExportFilters,
    getDeficitDetal,
    unmountSelectOrderFilter,
    unmountChangeTypeOrderFilter,
    unmountSelectFilter,
    unmountChangeSortTh,
    changeMyQuantity,
    unmountChangeStockOrderItem,
    unmountDeleteStockOrderItem,
    unmountDeleteStockOrder
  };
};
