import {
  EnumOrderSuppliers,
  EnumOrderSuppliersItemStatus
} from '@/components/Sclad/OrderSuppliers/enum';
import {
  IOrderSuppliersItem,
  IOrderSuppliersTootilip,
  TOrderSuppliersBadges
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import useCalendar from '@/extensions/use-calendar';
import useSwitch from '@/extensions/use-switch';
import useTransate from '@/extensions/use-translate';
import { useDeliveriesStore } from '@/stores/deliveries';
import { useStockOrderStore } from '@/stores/stock-order';
import { showMessage } from '@/utils';
import { getUTCDate } from '@/utils/date/get-utc-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  AllDeliveryPaginationDtoZodType,
  AllStockOrderPaginationDtoZodType,
  DateRangeType,
  dateToFormat,
  EnumEntityDeliveryItem,
  EnumStatusDelivery,
  ModelDeliveries,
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
      label: 'От поставщика',
      value: 2
    },
    {
      label: 'Только сборки',
      value: 3
    },
    {
      label: 'Металлообработка',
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
    type: 1,
    items: []
  });

  watch(
    [() => state.type, () => state.searchString, range],
    async () => {
      clearPagination();
      await fetchOrderSuppliers();
    },
    {
      deep: true
    }
  );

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
      let stocks = [];

      if (state.type !== 2)
        stocks = await fetchStockOrder({
          isArchive,
          page: state.page,
          typeFilter: state.type,
          dateRange: date,
          modelsInclude: '[]',
          searchString: state.searchString
        });

      let deliveries = [];

      if (![3, 4].includes(state.type))
        deliveries = await fetchDeliveries({
          page: state.page,
          dateRange: date,
          searchString: state.searchString
        });

      let newOrders = [];

      if (stocks) newOrders.push(...getOrderSuppliersItemByStock(stocks));
      if (stocks)
        newOrders.push(...getOrderSuppliersItemsByDeliveries(deliveries));

      const parseDate = (dateStr: string): Date => {
        if (!dateStr || dateStr === '-') return null;

        const [day, month, year] = dateStr.split('.');
        return new Date(`${year}-${month}-${day}`);
      };

      newOrders = newOrders.sort((a, b) => {
        const aDateStr = a?.dateCreation || a?.date_shipments;
        const bDateStr = b?.dateCreation || b?.date_shipments;

        const aDate = parseDate(aDateStr);
        const bDate = parseDate(bDateStr);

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

  const fetchDeliveries = async (
    data: AllDeliveryPaginationDtoZodType
  ): Promise<ModelDeliveries[] | null> => {
    const result = await deliveriesStore.fetchGetDeliveriesPagination(data);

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

  const getOrderSuppliersItemsByDeliveries = (
    deliveries: ModelDeliveries[]
  ): IOrderSuppliersItem[] =>
    deliveries.map(delivery => getOneOrderSuppliersItemByDelivery(delivery));

  const getOneOrderSuppliersItemByDelivery = (
    delivery: ModelDeliveries
  ): IOrderSuppliersItem => {
    const currentDate = new Date();

    const isOverdue = currentDate > new Date(delivery.date_shipments);
    let badgesStatus: TOrderSuppliersBadges = 'yellow';
    let status = '';

    if (isOverdue) {
      badgesStatus = 'red';
      status = $tt(
        `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.overdue}`
      );
    } else {
      switch (delivery.status) {
        case EnumStatusDelivery.order:
          badgesStatus = 'yellow';
          break;

        case EnumStatusDelivery.done:
          badgesStatus = 'green';
          break;
      }

      switch (delivery.status) {
        case EnumStatusDelivery.order:
          status = $tt(
            `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.onTheWay}`
          );
          break;

        case EnumStatusDelivery.done:
          status = $tt(
            `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.shipped}`
          );
          break;
      }
    }

    const name = delivery?.company?.name;

    const tooltips = getTooltipItemsByDelivery(delivery);

    const createdAt = dateToFormat(delivery.createdAt);

    return {
      badgesStatus,
      dateArrival: dateToFormat(delivery.date_shipments),
      dateCreation: createdAt,
      id: delivery.id,
      companyId: delivery?.company_id,
      name: name,
      numberBill: delivery.number_check,
      numberOrder: delivery.number_order,
      status: status,
      sum: delivery.count,
      tooltips,
      type: EnumOrderSuppliers.provider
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
   * Получаем список для всплывающей подсказки по заказам от поставщиков
   * @param delivery
   * @returns
   */
  const getTooltipItemsByDelivery = (
    delivery: ModelDeliveries
  ): IOrderSuppliersTootilip[] => {
    const results: IOrderSuppliersTootilip[] = [];
    const items = delivery.delivery_position_list;
    if (!items) return;

    for (const item of items) {
      let entity;

      switch (item.type) {
        case EnumEntityDeliveryItem.material:
          entity = delivery.materials.find(
            material => item.entityId === material.id
          );
          break;

        case EnumEntityDeliveryItem.equipment:
          entity = delivery.equipments.find(
            equipment => item.entityId === equipment.id
          );
          break;

        case EnumEntityDeliveryItem.instrument:
          entity = delivery.materials.find(
            instrument => item.entityId === instrument.id
          );
          break;

        case EnumEntityDeliveryItem.inventary:
          entity = delivery.materials.find(
            invetary => item.entityId === invetary.id
          );
          break;
      }

      if (!entity) continue;

      const name = entity.name;

      results.push({
        name,
        designation: '-',
        note: item.description,
        quantity: item.quantity
      });
    }

    return results;
  };

  /**
   * Добавляет в массив 1 заказ.
   *
   * Если нет комплектаций в переданном заказе, то она подгрузится
   * @param stockOrder
   */
  const addOrderSupplyByStockOrder = async (
    stockOrder: ModelStockOrder
  ): Promise<void> => {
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

  const addOrderSupplyByDelivery = async (
    deliver: ModelDeliveries
  ): Promise<void> => {
    let order: ModelDeliveries = JSON.parse(JSON.stringify(deliver));

    if (
      !order.materials ||
      !order.company ||
      !order.equipments ||
      !order.inventary ||
      !order.tools ||
      !order.documents
    ) {
      order = await deliveriesStore.getOneDelivery(order.id);
    }

    if (!order) {
      showMessage('', 'Ошибка создания заказа', 'e');
      return;
    }

    const formated = getOneOrderSuppliersItemByDelivery(order);

    // Проеверка текущего выбранного типа
    // и возможности добавления переданного элемента
    let isCanToAddByType = false;
    if (state.type === 1 || state.type === 2) isCanToAddByType = true;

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

  /**
   * Убирает из списка элементов заказ, если фильтр не архивный
   * @param id
   */
  const unmountArchiveStockOrder = (id: number): void => {
    if (state.type !== 5) {
      state.items = state.items.filter(item => item.id !== id);
    }
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
  };

  return {
    range,
    handleRange,
    state,
    addOrderSupplyByStockOrder,
    addOrderSupplyByDelivery,
    fetchOrderSuppliers,
    callPagination,
    paginationFetch,
    clearPagination,
    switchType,
    unmountSwitch,
    unmountSearch,
    unmountArchiveStockOrder
  };
};

export default useOrderSuppliersTable;
