import {
  EnumOrderSuppliers,
  EnumOrderSuppliersItemStatus
} from '@/components/Sclad/OrderSuppliers/enum';
import {
  IOrderSuppliersItem,
  IOrderSuppliersTootilip
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import useCalendar from '@/extensions/use-calendar';
import useSwitch from '@/extensions/use-switch';
import useTransate from '@/extensions/use-translate';
import { useDeliveriesStore } from '@/stores/deliveries';
import { useStockOrderStore } from '@/stores/stock-order';
import { getUTCDate } from '@/utils/date/get-utc-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  AllStockOrderPaginationDtoZodType,
  DateRangeType,
  dateToFormat,
  ModelStockOrder,
  ModelStockOrderItem,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive, watch } from 'vue';

const useOrderSuppliersTable = (options?: IExtenstionOptions) => {
  const stockOrderStore = useStockOrderStore();
  const deliveriesStore = useDeliveriesStore();

  const { $tt } = useTransate();
  const { range, handleChange: handleRange } = useCalendar();
  const { types: switchType, handleSwitch } = useSwitch([
    {
      label: 'Все',
      value: 1
    },
    {
      label: 'От Поставщика',
      value: 2
    },
    {
      label: 'Только Сборки',
      value: 3
    },
    {
      label: 'Только Металлообработка',
      value: 4
    },
    {
      label: 'Архив',
      value: 5
    }
  ]);

  const { getStockOrders, getStockOrdersCount } = storeToRefs(stockOrderStore);
  const { getAllDeliveries, getAllDeliveriesCount } =
    storeToRefs(deliveriesStore);

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
    // todo переделать потом на enum
    type: number;
    items: IOrderSuppliersItem[];
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    type: 0,
    items: []
  });

  watch([() => state.type, () => state.searchString, range], async () => {
    clearPagination();
    await fetchOrderSuppliers();
  });

  /**
   * Получает заказы у поставщиков
   * @returns
   */
  const fetchOrderSuppliers = async (): Promise<void> => {
    const isArchive = state.type === 5;
    const func = async (): Promise<void> => {
      const date: DateRangeType = {
        start: range.value.start
          ? getUTCDate(range.value.start)
          : getUTCDate(new Date(2000, 0, 1)),
        end: range.value.end
          ? getUTCDate(range.value.end)
          : getUTCDate(new Date(2100, 0, 1))
      };

      const stocks = await fetchStockOrder({
        isArchive,
        page: state.page,
        typeFilter: state.type,
        dateRange: date,
        modelsInclude: '[]',
        searchString: state.searchString
      });

      let newOrders = [];

      if (stocks) newOrders.push(...getOrderSuppliersItemByStock(stocks));

      newOrders = newOrders.sort((a, b) => {
        const aDate = a?.dateCreation || a?.date_shipments;
        const bDate = b?.dateCreation || b?.date_shipments;

        return new Date(bDate).getTime() - new Date(aDate).getTime();
      });

      state.items.push(...newOrders);
    };

    // если есть декоратор, то оборачиваем основную функцию в него
    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  /**
   * Подгружает внутренние заказы
   * @param data
   * @returns
   */
  const fetchStockOrder = async (
    data: AllStockOrderPaginationDtoZodType
  ): Promise<ModelStockOrder[] | null> => {
    const result =
      await stockOrderStore.fetchAllStockOrdersWithPagination(data);

    if (result) return result.rows;

    return null;
  };

  const paginationFetch = async (): Promise<void> => {
    state.page += 1;
    await fetchOrderSuppliers();
  };

  // Форматирует данные stockOrder в OrderSupplier
  const getOrderSuppliersItemByStock = (
    stocks: ModelStockOrder[]
  ): IOrderSuppliersItem[] => {
    const result: IOrderSuppliersItem[] = stocks.map(stock => {
      return getOneOrderSupplyItem(stock);
    });
    return result;
  };

  /**
   * Получает 1 отформатированный элемент
   * @param stock
   * @returns
   */
  const getOneOrderSupplyItem = (
    stock: ModelStockOrder
  ): IOrderSuppliersItem => {
    const badgesStatus = stock.ban ? 'pink' : 'yellow';
    const status = stock.ban
      ? $tt(
          `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.archive}`
        )
      : $tt(
          `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.onTheWay}`
        );
    const tooltips = getTooltipItems(stock.items);

    const name =
      stock.type === StockOrderType.ass ? 'Сборка' : 'Металлообработка';
    return {
      badgesStatus,
      dateArrival: '-',
      dateCreation: dateToFormat(stock.createdAt),
      id: stock.id,
      name,
      numberBill: dateToFormat(stock.date_order),
      numberOrder: stock.number_order,
      sum: 0,
      type: EnumOrderSuppliers.stock,
      status,
      tooltips
    };
  };

  /**
   * Получаем список элементов для таблицы из подсказки
   * @param items
   * @returns
   */
  const getTooltipItems = (
    items: ModelStockOrderItem[]
  ): IOrderSuppliersTootilip[] => {
    return items.map(item => {
      const name =
        item?.cbed?.name || item?.detal?.name || item?.product?.name || '';
      const designation =
        item?.cbed?.designation ||
        item?.detal?.designation ||
        item?.product?.designation ||
        '';

      return {
        name,
        designation,
        note: item.description,
        quantity: item.count_shipments
      };
    });
  };

  /**
   * Добавляет в массив 1 заказ.
   *
   * Если нет комплектаций в переданном заказе, то она подгрузится
   * @param stockOrder
   */
  const addOrderSupply = async (stockOrder: ModelStockOrder): Promise<void> => {
    const order: ModelStockOrder = JSON.parse(JSON.stringify(stockOrder));
    if (!order.items)
      order.items = await stockOrderStore.fetchGetStockOrderItemByStockOrerdId(
        order.id
      );

    const formated = getOneOrderSupplyItem(order);

    // Проеверка текущего выбранного типа
    // и возможности добавления переданного элемента
    let isCanToAddByType = false;
    const isStockType =
      (order.type === StockOrderType.ass && state.type === 3) ||
      (order.type === StockOrderType.metall && state.type === 4);
    if (state.type === 1 || isStockType) isCanToAddByType = true;

    if (isCanToAddByType) state.items.unshift(formated);
  };

  /**
   * Очищает данные
   * @returns
   */
  const clearPagination = (): void => {
    const func = (): void => {
      stockOrderStore.clearStockOrders();
      deliveriesStore.clearDelivery();

      state.items = [];
      state.page = 0;
    };

    // если есть декоратор, то оборачиваем основную функцию в него
    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  /**
   * Обрабатывает скрола таблицы
   * @param event
   */
  const callPagination = (event: Event): void => {
    const itemsCount = Math.max(
      getAllDeliveriesCount.value,
      getStockOrdersCount.value
    );

    const itemsLength = Math.max(
      getAllDeliveries.value.length,
      getStockOrders.value.length
    );

    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount,
      itemsLength,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  /**
   * Обрабатывает изменения в YSwitch при измененных заголовках
   * @param choosed
   */
  const unmountSwitch = (choosed: { index: number; value: number }): void => {
    const type = handleSwitch(choosed);

    if (type) state.type = type;
  };

  return {
    range,
    handleRange,
    state,
    addOrderSupply,
    fetchOrderSuppliers,
    callPagination,
    paginationFetch,
    clearPagination,
    switchType,
    unmountSwitch
  };
};

export default useOrderSuppliersTable;
