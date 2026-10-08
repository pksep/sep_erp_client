import {
  IOrderToWayTableOrder,
  TOrderToWayTableOrderColor
} from '@/components/Sclad/OrderToWay/interface';
import useCalendar from '@/extensions/use-calendar';
import useTransate from '@/extensions/use-translate';
import { useStockOrderStore } from '@/stores/stock-order';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  EnumStatusOrder,
  IResponseRowsPagination,
  ModelDeliveries,
  ModelStockOrder,
  StockOrderType
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { computed, nextTick, reactive, watch } from 'vue';
import { createJsonPrintTable } from '@/utils/print/create-json-print-table';
import { printTableSafely } from '@/utils/print/print-html-safely';
import { getTimeForRequest } from '@/utils/date/default-date';
import { useRoute, useRouter } from 'vue-router';
import { IRangeForDatePicker } from '@pksep/yui';
import useSwitch from '@/extensions/use-switch';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import { useDeliveriesStore } from '@/stores/deliveries';
import useOrderTooltip from '@/components/Sclad/Order/extension/use-order-tooltip';
import { TOrderTypeTooltip } from '@/components/Sclad/Order/interface';

const useOrderToWayTable = (
  options?: IExtenstionOptions & {
    filters?: {
      q?: string;
      rangeStart?: Date | null;
      rangeEnd?: Date | null;
      type: number;
    };
  }
) => {
  const useStockOrder = useStockOrderStore();
  const deliveriesStore = useDeliveriesStore();
  const { getStockOrders, getStockOrdersCount } = storeToRefs(useStockOrder);
  const { getAllDeliveries, getAllDeliveriesCount } =
    storeToRefs(deliveriesStore);

  const route = useRoute();
  const router = useRouter();

  const { $tt } = useTransate();

  const { range, handleChange } = useCalendar({
    defaultRange: {
      start:
        options?.filters?.rangeStart !== undefined
          ? options.filters.rangeStart
          : new Date(),
      end:
        options?.filters?.rangeEnd !== undefined
          ? options.filters.rangeEnd
          : new Date()
    }
  });

  const {
    getTooltipByStockOrderItems,
    getTooltipTypeByStockOrder,
    getTooltipItemsByDelivery
  } = useOrderTooltip();

  const {
    types: switchType,
    handleSwitch,
    getLabelByValue
  } = useSwitch([
    {
      label: 'Сборка',
      value: 1
    },
    {
      label: 'Металлообработка',
      value: 2
    },
    {
      label: 'Компания',
      value: 3
    }
  ]);

  const state = reactive<{
    isScrolling: boolean;
    searchString: string;
    page: number;
    isCanFetch: boolean;
    type: number;
    items: IOrderToWayTableOrder[];
    isPagination: boolean;
    isErrorFetch: boolean;
    loader: boolean;
  }>({
    isScrolling: false,
    isPagination: false,
    isErrorFetch: false,
    loader: false,
    page: 0,
    searchString: options?.filters?.q || '',
    isCanFetch: true,
    type: options?.filters?.type || 1,
    items: []
  });

  const selecteSwitchLabel = computed(() => getLabelByValue(state.type));

  watch(
    () => state.searchString,
    async newSearchString => {
      if (!state.isCanFetch) return;
      state.searchString = newSearchString;
      state.page = 0;
      clearPagination();
      state.loader = true;
      await fetchOrderToWay();
    }
  );

  watch(
    [range, () => state.type],
    async () => {
      if (!state.isCanFetch) return;
      state.page = 0;
      clearPagination();
      state.loader = true;
      await fetchOrderToWay();
    },
    {
      deep: true
    }
  );

  const fetchOrderToWay =
    async (): Promise<IResponseRowsPagination<ModelStockOrder> | null> => {
      // Сбрасываем прошлую ошибку перед новым запросом заказов в пути.
      state.isErrorFetch = false;

      const func =
        async (): Promise<IResponseRowsPagination<ModelStockOrder> | null> => {
          const date = getTimeForRequest(range.value);

          let res;

          if ([1, 2].includes(state.type)) {
            const assing = {
              1: StockOrderType.ass,
              2: StockOrderType.metall
            };
            res = await useStockOrder.fetchAllStockOrdersToWayPagination({
              searchString: state.searchString,
              page: state.page,
              dateRange: date,
              type: assing[state.type]
            });

            if (res) {
              state.items = getStockOrdersToWay(getStockOrders.value);
            }
          }

          if (state.type === 3) {
            res = await deliveriesStore.fetchGetDeliveriesPagination({
              dateRange: date,
              page: state.page,
              searchString: state.searchString,
              status: [EnumStatusOrder.ordered, EnumStatusOrder.overdue]
            });

            if (res) {
              state.items = getAllDeliveries.value.map(getItemByDelivery);
            }
          }

          return res;
        };

      try {
        if (options?.decorators?.fetch) {
          const res = await options.decorators.fetch(func)();

          return res;
        }

        return await func();
      } catch {
        // Переключаем таблицу в состояние ошибки и сохраняем текущие строки.
        state.isErrorFetch = true;
        state.loader = false;
        return null;
      }
    };

  const paginationFetch = async (): Promise<void> => {
    state.isPagination = true;
    state.page++;
    try {
      await fetchOrderToWay();
    } finally {
      state.isPagination = false;
    }
  };

  const callPagination = (event: Event): void => {
    let itemsCount = 0;
    let itemsLength = 0;

    if ([1, 2].includes(state.type)) {
      itemsCount = getStockOrdersCount.value;
      itemsLength = getStockOrders.value.length;
    }

    if (state.type === 3) {
      itemsCount = getAllDeliveriesCount.value;
      itemsLength = getAllDeliveries.value.length;
    }

    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount,
      itemsLength,
      state: state,
      scrollElement: '.scroll-wrapper__slot',
      doc: document
    });
  };

  const resetFilter = (): void => {
    state.isCanFetch = false;
    state.page = 0;
    state.searchString = '';
    clearPagination();

    nextTick(() => {
      state.isCanFetch = true;
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      useStockOrder.clearStockOrders();
      deliveriesStore.clearDelivery();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const getStockOrdersToWay = (
    orders: ModelStockOrder[]
  ): IOrderToWayTableOrder[] => {
    const result = orders.map<IOrderToWayTableOrder>(order => {
      const numberOrder = getNumberOrder(order);
      const [type, typeColor] = getTypeOrder(order);
      const sum = '-';
      const name = getName(order);
      const tooltips = getTooltipByStockOrderItems(order.items);
      const tooltipType = getTooltipTypeByStockOrder(order);

      return {
        isSelected: false,
        numberOrder,
        typeColor,
        sum,
        name,
        type,
        tooltips,
        tooltipType,
        createdAt: order.createdAt,
        dateOrder: order.date_order.toString(),
        id: order.id
      };
    });

    return result;
  };

  const getItemByDelivery = (item: ModelDeliveries): IOrderToWayTableOrder => {
    const numberOrder = item.number_order;
    const numberBill =
      item.number_check + ' от ' + getLocalDate(item.createdAt, '-');
    const type = 'delivery';
    const sum = item.count.toString();
    const name = item.company?.name || '';
    const tooltips = getTooltipItemsByDelivery(item);
    const tooltipType: TOrderTypeTooltip = 'dilivery';
    const createdAt = item.createdAt;

    return {
      id: item.id,
      isSelected: false,
      companyId: item.company_id,
      numberOrder,
      numberBill,
      type,
      sum,
      name,
      tooltips,
      tooltipType,
      createdAt
    };
  };

  /**
   * Печатает прежнее табличное представление выбранных заказов в пути.
   */
  const printOrders = async (
    orders: ModelStockOrder[],
    columnSelection: ReadonlySet<string>,
    selectedIds: ReadonlySet<number>
  ): Promise<void> => {
    const ordersToWay =
      state.type === 3
        ? getAllDeliveries.value
            .filter(item => !selectedIds.size || selectedIds.has(item.id))
            .map(getItemByDelivery)
        : getStockOrdersToWay(orders);

    const printedOrders = ordersToWay.map((order, index) => ({
      ...order,
      idx: index + 1,
      type:
        state.type !== 3
          ? $tt(`orderToWay.table.body.providerType.${order.type}`)
          : order.name,
      dateOrder: order.dateOrder
        ? getLocalDate(String(order.dateOrder))
        : order.numberBill,
      createdAt: getLocalDate(String(order.createdAt))
    }));

    const columns = [
      { field: 'idx', displayName: '№' },
      {
        field: 'numberOrder',
        displayName: $tt('orderToWay.table.headers.number')
      },
      {
        field: 'createdAt',
        displayName: $tt('orderToWay.table.headers.dataCreate')
      },
      {
        field: 'type',
        displayName: $tt('orderToWay.table.headers.provider')
      },
      {
        field: 'dateOrder',
        displayName: $tt('orderToWay.table.headers.numberWaybillAndDate')
      },
      {
        field: 'sum',
        displayName: $tt('orderToWay.table.headers.sum')
      }
    ];
    const keys = ['number', 'order', 'date', 'provider', 'bill', 'sum'];
    const printable = document.createElement('div');
    const title = document.createElement('h3');

    title.textContent = 'Заказано/в пути';
    printable.append(
      title,
      createJsonPrintTable({
        rows: printedOrders,
        columns: columns.filter((_column, index) =>
          columnSelection.has(keys[index])
        )
      })
    );

    await printTableSafely({
      printable,
      type: 'html',
      documentTitle: 'Заказано/в пути',
      style:
        'td:last-child, td:first-child, td:nth-child(3), td:nth-child(5) { text-align: center }'
    });
  };

  const getNumberOrder = (item: ModelStockOrder): string => {
    let numberOrder = '-';

    if (item.number_order) {
      numberOrder = item.number_order;

      if (item.createdAt) {
        numberOrder += ` от ${getLocalDate(item.createdAt, '-')}`;
      }
    }

    return numberOrder;
  };

  const getTypeOrder = (
    item: ModelStockOrder
  ): [StockOrderType, TOrderToWayTableOrderColor] => {
    switch (item.type) {
      case 'ass':
        return [item.type, 'violet'];

      case 'metall':
        return [item.type, 'blue'];

      default:
        return [item.type, 'green'];
    }
  };

  const getName = (item: ModelStockOrder): string => {
    switch (item.type) {
      case StockOrderType.ass:
        return $tt('orderToWay.table.body.names.assembly');

      case 'metall':
        return $tt('orderToWay.table.body.names.metalloworking');

      default:
        return $tt('orderToWay.table.body.names.assembly');
    }
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
    setPath();
  };

  const handleRange = (range?: IRangeForDatePicker | null): void => {
    handleChange(range);
    setPath();
  };

  const unmountSwitch = (choosed: ISwitchEmitItem<number>): void => {
    const type = handleSwitch(choosed);

    if (type) state.type = type;
    setPath();
  };

  const setPath = (): void => {
    const { name } = route;

    const query = {
      ...route.query,

      q: state.searchString || undefined,

      type: state.type.toString(),

      rangeStart: range.value?.start ? range.value?.start.toString() : null,

      rangeEnd: range.value?.end ? range.value?.end.toString() : null
    };

    router.replace({
      name,
      query
    });
  };

  return {
    state,
    range,
    handleRange,
    callPagination,
    fetchOrderToWay,
    paginationFetch,
    resetFilter,
    clearPagination,
    printOrders,
    getStockOrders,
    getStockOrdersToWay,
    unmountSearch,
    switchType,
    unmountSwitch,
    selecteSwitchLabel
  };
};

export default useOrderToWayTable;
