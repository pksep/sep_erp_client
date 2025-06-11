import { OrderToWayProviderEnum } from '@/components/Sclad/OrderToWay/enum';
import {
  IOrderToWayTableOrder,
  TOrderToWayTableOrder,
  TOrderToWayTableOrderColor,
  IOrderToWayTooltip
} from '@/components/Sclad/OrderToWay/interface';
import useCalendar from '@/extensions/use-calendar';
import useTransate from '@/extensions/use-translate';
import { useStockOrderStore } from '@/stores/stock-order';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { getUTCDate } from '@/utils/date/get-utc-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  ActionEntityTypes,
  DateRangeType,
  dateToFormat,
  IResponseRowsPagination,
  ModelStockOrder
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import printJS from 'print-js';
import { reactive, watch } from 'vue';

const useOrderToWayTable = (options?: IExtenstionOptions) => {
  const useStockOrder = useStockOrderStore();
  const { getStockOrders, getStockOrdersCount } = storeToRefs(useStockOrder);

  const { $tt } = useTransate();

  const { range, handleChange: handleRange } = useCalendar({
    defaultRange: {
      end: new Date(),
      start: new Date(2020, 0, 1)
    }
  });

  const state = reactive<{
    isScrolling: boolean;
    searchString: string;
    page: number;
  }>({
    isScrolling: false,
    page: 0,
    searchString: ''
  });

  watch(
    () => state.searchString,
    async newSearchString => {
      state.searchString = newSearchString;
      state.page = 0;
      clearPagination();
      await fetchOrderToWay();
    }
  );

  watch(
    range,
    async () => {
      state.page = 0;
      clearPagination();
      await fetchOrderToWay();
    },
    {
      deep: true
    }
  );

  const fetchOrderToWay =
    async (): Promise<IResponseRowsPagination<ModelStockOrder> | null> => {
      const func =
        async (): Promise<IResponseRowsPagination<ModelStockOrder> | null> => {
          const date: DateRangeType = {
            start: range.value.start
              ? getUTCDate(range.value.start)
              : getUTCDate(new Date(2000, 0, 1)),
            end: range.value.end
              ? getUTCDate(range.value.end)
              : getUTCDate(new Date(2100, 0, 1))
          };
          const res = await useStockOrder.fetchAllStockOrdersToWayPagination({
            searchString: state.searchString,
            page: state.page,
            dateRange: date
          });

          return res;
        };

      if (options?.decorators?.fetch) {
        const res = await options.decorators.fetch(func)();

        return res;
      }

      return await func();
    };

  const paginationFetch = async (): Promise<void> => {
    state.page++;
    await fetchOrderToWay();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: getStockOrdersCount.value,
      allFilesLength: getStockOrders.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot',
      doc: document
    });
  };

  const resetFilter = (): void => {
    state.page = 0;
    state.searchString = '';
    clearPagination();
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      useStockOrder.clearStockOrders();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const printOrders = (orders: ModelStockOrder[]) => {
    const ordersToWay = getStockOrdersToWay(orders);

    const printedOrders = ordersToWay.map((order, idx) => ({
      ...order,
      idx: idx + 1,
      type: $tt(`orderToWay.table.body.providerType.${order.type}`),
      date_order: getLocalDate(String(order.date_order)),
      createdAt: getLocalDate(String(order.createdAt))
    }));

    printJS({
      printable: printedOrders,
      type: 'json',
      properties: [
        {
          field: 'idx',
          displayName: '№'
        },

        {
          field: 'number_order',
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
          field: 'name',
          displayName: $tt('orderToWay.table.headers.nameProveder')
        },

        {
          field: 'date_order',
          displayName: $tt('orderToWay.table.headers.numberWaybillAndDate')
        },

        {
          field: 'sum',
          displayName: $tt('orderToWay.table.headers.sum')
        }
      ],
      header: 'Заказано/в пути',
      style: 'td:last-child { text-align: center }'
    });
  };

  const getStockOrdersToWay = (
    orders: ModelStockOrder[]
  ): IOrderToWayTableOrder[] => {
    const result = orders.map<IOrderToWayTableOrder>(order => {
      const numberOrder = getNumberOrder(order);
      const [type, typeColor] = getTypeOrder(order);
      const sum = '-';
      const name = getName(order);
      const items = getItems(order);

      return {
        ...order,
        isSelected: false,
        numberOrder,
        typeColor,
        sum,
        name,
        items,
        type
      };
    });

    return result;
  };

  const getNumberOrder = (item: ModelStockOrder): string => {
    let numberOrder = '-';

    if (item.number_order) {
      numberOrder = item.number_order;

      if (item.createdAt) {
        numberOrder += ` от ${dateToFormat(item.createdAt)}`;
      }
    }

    return numberOrder;
  };

  const getTypeOrder = (
    item: ModelStockOrder
  ): [TOrderToWayTableOrder, TOrderToWayTableOrderColor] => {
    switch (item.type) {
      case 'ass':
        return [OrderToWayProviderEnum.assembly, 'violet'];

      case 'metall':
        return [OrderToWayProviderEnum.metallowirking, 'blue'];

      default:
        return [OrderToWayProviderEnum.company, 'green'];
    }
  };

  const getName = (item: ModelStockOrder): string => {
    switch (item.type) {
      case ActionEntityTypes.ass:
        return $tt('orderToWay.table.body.names.assembly');

      case 'metall':
        return $tt('orderToWay.table.body.names.metalloworking');

      default:
        return $tt('orderToWay.table.body.names.assembly');
    }
  };

  const getItems = (order: ModelStockOrder): IOrderToWayTooltip[] | null => {
    if (order.items?.length) {
      const result: IOrderToWayTooltip[] = [];

      order.items.forEach(item => {
        let resultItem = null;
        if (item.detal) resultItem = item.detal;
        if (item.cbed) resultItem = item.cbed;
        if (item.product) resultItem = item.product;
        resultItem.count_shipments = item.count_shipments;

        if (resultItem) result.push(resultItem);
      });

      return result;
    }

    return null;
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
    getStockOrdersToWay
  };
};

export default useOrderToWayTable;
