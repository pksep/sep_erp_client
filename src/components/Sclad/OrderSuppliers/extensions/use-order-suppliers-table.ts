import { EnumOrderSuppliers } from '@/components/Sclad/OrderSuppliers/enum';
import type { IModelDeliveriesExtended } from '@/api/interface/delivery.interface';
import {
  IOrderSuppliersItem,
  TOrderSuppliersBadges,
  TOrderSuppliersNameBadges
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import useCalendar from '@/extensions/use-calendar';
import useSwitch from '@/extensions/use-switch';
import useTransate from '@/extensions/use-translate';

import { getDeliveryStatusBadge } from '@/utils/deliveries/get-delivery-status-badge.utils';
import {
  deliveryStatusFilterOptionsBase,
  overdueDeliveryStatusFilterOption
} from '@/utils/deliveries/delivery-status-filter-options.utils';
import { showMessage } from '@/utils';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  AllDeliveryPaginationDtoZodType,
  AllStockOrderPaginationDtoZodType,
  EnumStatusOrder,
  ModelStockOrder,
  ModelStockOrderItem,
  StockOrderType,
  WarehouseReadinessDateFilterEnum
} from '@pksep/zod-shared';

import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import { useRoute, useRouter } from 'vue-router';
import { IRangeForDatePicker } from '@pksep/yui';
import { ITagOption } from '@/components/interface';
import { TOrderTypeTooltip } from '@/components/Sclad/Order/interface';
import useOrderTooltip from '@/components/Sclad/Order/extension/use-order-tooltip';
import { getLocalDate } from '@/utils/date/date-to-locale';
import {
  getWarehouseReadinessDateFilter,
  getWarehouseReadinessDateFilterQuery
} from '@/utils/filters/warehouse-readiness-date-filter';
import { useDeliveryTable } from '@/extensions/use-delivery-table';
import useDelivery from '@/api/delivery';
import { useStockOrderTable } from '@/extensions/use-stock-order-table';
import useStockOrderApi from '@/api/stock-order';

const useOrderSuppliersTable = (
  options?: IExtenstionOptions & {
    filters?: {
      type?: number;
      rangeStart?: Date | null;
      rangeEnd?: Date | null;
      q?: string;
      status?: EnumStatusOrder[];
      warehouseReadinessDateFilter?: WarehouseReadinessDateFilterEnum;
    };
  }
) => {
  const stockOrdersTable = useStockOrderTable();
  const stockOrderApi = useStockOrderApi();
  const deliveriesTable = useDeliveryTable();
  const deliveryApi = useDelivery();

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

  const { getTooltipByStockOrderItems, getTooltipItemsByDelivery } =
    useOrderTooltip();

  const route = useRoute();
  const router = useRouter();

  const {
    types: switchType,
    handleSwitch,
    getLabelByValue
  } = useSwitch([
    {
      label: 'Сборка',
      value: 3
    },
    {
      label: 'Металлообработка',
      value: 4
    },
    {
      label: 'Компания',
      value: 2
    }
  ]);

  const { rows: getStockOrders, count: getStockOrdersCount } = stockOrdersTable;
  const { getAllDeliveries, getAllDeliveriesCount } = deliveriesTable;

  const overdueOptionStatus = overdueDeliveryStatusFilterOption;

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
    type: number;
    items: IOrderSuppliersItem[];
    status?: EnumStatusOrder[];
    optionStatus: ITagOption<EnumStatusOrder>[];
    isPagination?: boolean;
    isErrorFetch: boolean;
    loader?: boolean;
    isCanFetch: boolean;
    warehouseReadinessDateFilter: WarehouseReadinessDateFilterEnum;
  }>({
    isScrolling: false,
    isPagination: false,
    isErrorFetch: false,
    loader: false,
    page: 0,
    searchString: options?.filters?.q || '',
    type: options?.filters?.type || 3,
    items: [],
    status: options?.filters?.status || [],
    optionStatus: [...deliveryStatusFilterOptionsBase],
    isCanFetch: true,
    warehouseReadinessDateFilter: getWarehouseReadinessDateFilter(
      options?.filters?.warehouseReadinessDateFilter
    )
  });
  const selecteSwitchLabel = computed(() => getLabelByValue(state.type));

  watch(
    [
      () => state.type,
      () => state.searchString,
      range,
      () => state.status,
      () => state.warehouseReadinessDateFilter
    ],
    async () => {
      // Массовый сброс фильтров самостоятельно выполняет единственный запрос.
      if (!state.isCanFetch) return;

      state.loader = true;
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
    // Сбрасываем прошлую ошибку перед новым запросом заказов поставщиков.
    state.isErrorFetch = false;

    const isArchive = state.type === 5;
    const func = async (): Promise<void> => {
      const date = getTimeForRequest(range.value);
      let stocks = [];

      if (state.type !== 2) {
        stocks = await fetchStockOrder({
          isArchive,
          page: state.page,
          typeFilter: state.type,
          dateRange: date,
          modelsInclude: '[]',
          searchString: state.searchString,
          status: state.status,
          warehouseReadinessDateFilter: state.warehouseReadinessDateFilter
        });
      }

      let deliveries = [];

      if (state.type === 2) {
        deliveries = await fetchDeliveries({
          page: state.page,
          dateRange: date,
          searchString: state.searchString,
          status: state.status,
          // @ts-ignore Поле поддерживается сервером, но отсутствует в текущей версии shared DTO.
          warehouseReadinessDateFilter: state.warehouseReadinessDateFilter
        });
      }

      const newOrders = [];

      if (stocks.length)
        newOrders.push(...getOrderSuppliersItemByStock(stocks));

      if (deliveries.length)
        newOrders.push(...getOrderSuppliersItemsByDeliveries(deliveries));

      state.items.push(...newOrders);
    };

    try {
      // Если есть декоратор, оборачиваем основную функцию в него.
      if (options?.decorators?.fetch) {
        const res = await options.decorators.fetch(func)();

        return res;
      }

      return await func();
    } catch {
      // Переключаем таблицу в состояние ошибки и сохраняем текущие строки.
      state.isErrorFetch = true;
      state.loader = false;
    }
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
      await stockOrdersTable.fetchAllStockOrdersWithPagination(data);

    if (result) return result.rows;

    return null;
  };

  const fetchDeliveries = async (
    data: AllDeliveryPaginationDtoZodType
  ): Promise<IModelDeliveriesExtended[] | null> => {
    const result = await deliveriesTable.fetchGetDeliveriesPagination(data);

    if (result) return result.rows;

    return null;
  };

  const paginationFetch = async (): Promise<void> => {
    state.isPagination = true;
    state.page += 1;

    try {
      await fetchOrderSuppliers();
    } finally {
      state.isPagination = false;
    }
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
   * Возвращает timestamp даты готовности склада, если значение можно распарсить.
   * @param date Дата готовности склада из позиции stock-заказа.
   */
  const getWarehouseReadinessDateTime = (
    date?: Date | string | null
  ): number | null => {
    // Игнорируем пустые значения, чтобы они не участвовали в поиске максимума.
    if (!date) return null;

    // Приводим Date/string к timestamp одним способом для корректного сравнения.
    const dateTime = new Date(date).getTime();

    // Отбрасываем невалидные даты, которые могут прийти из неполного ответа API.
    if (Number.isNaN(dateTime)) return null;

    // Возвращаем timestamp валидной даты для дальнейшего сравнения.
    return dateTime;
  };

  /**
   * Получает самую позднюю дату плановой готовности склада из позиций stock-заказа.
   * @param items Позиции stock-заказа.
   */
  const getLatestWarehouseReadinessDate = (
    items?: ModelStockOrderItem[] | null
  ): Date | null => {
    // Если позиции не загружены, дату готовности определить невозможно.
    if (!items?.length) return null;

    // Накапливаем максимальный timestamp среди валидных дат позиций.
    const latestTime = items.reduce<number | null>((latest, item) => {
      // Получаем timestamp текущей даты позиции.
      const itemTime = getWarehouseReadinessDateTime(
        item.warehouse_readiness_date
      );

      // Пропускаем позицию без валидной даты готовности склада.
      if (itemTime === null) return latest;

      // Первая валидная дата становится текущим максимумом.
      if (latest === null) return itemTime;

      // Сохраняем более позднюю дату между текущим максимумом и датой позиции.
      return Math.max(latest, itemTime);
    }, null);

    // Возвращаем null, если валидных дат в позициях не было.
    if (latestTime === null) return null;

    // Преобразуем максимальный timestamp обратно в Date для форматирования.
    return new Date(latestTime);
  };

  /**
   * Получает 1 отформатированный элемент
   * @param stock
   * @returns
   */
  const getOneOrderSupplyItem = (
    stock: ModelStockOrder
  ): IOrderSuppliersItem => {
    let badgesStatus: TOrderSuppliersBadges = stock.ban ? 'pink' : 'yellow';
    const stockStatus = Object.values(EnumStatusOrder).includes(
      stock.status as EnumStatusOrder
    )
      ? (stock.status as EnumStatusOrder)
      : EnumStatusOrder.ordered;

    const status = $tt(`orderSuppliers.table.status.${stockStatus}`);

    if (stockStatus === EnumStatusOrder.shipped) {
      badgesStatus = 'green';
    }
    const tooltips = getTooltipByStockOrderItems(stock.items);

    const name =
      stock.type === StockOrderType.ass ? 'Сборка' : 'Металлообработка';

    // Устанавливаем цвет для наименования поставщика
    let nameBadgesStatus: TOrderSuppliersNameBadges = 'blue';
    if (stock.type === StockOrderType.ass) {
      nameBadgesStatus = 'violet';
    }

    const tooltipType: TOrderTypeTooltip = stock.type;

    const warehouseReadinessDate = getLatestWarehouseReadinessDate(stock.items);

    return {
      badgesStatus,
      dateArrival: getLocalDate(warehouseReadinessDate, '-'),
      dateCreation: getLocalDate(stock.createdAt, '-'),
      id: stock.id,
      name,
      nameBadgesStatus,
      stockType: stock.type,
      numberBill: getLocalDate(stock.date_order, '-'),
      numberOrder: stock.number_order,
      description: stock.description,
      sum: 0,
      type: EnumOrderSuppliers.stock,
      status,
      tooltips,
      tooltipType
    };
  };

  const getOrderSuppliersItemsByDeliveries = (
    deliveries: IModelDeliveriesExtended[]
  ): IOrderSuppliersItem[] =>
    deliveries.map(delivery => getOneOrderSuppliersItemByDelivery(delivery));

  const getOneOrderSuppliersItemByDelivery = (
    delivery: IModelDeliveriesExtended
  ): IOrderSuppliersItem => {
    const statusComputed = getDeliveryStatusBadge(delivery.status_computed);
    const badgesStatus: TOrderSuppliersBadges = statusComputed.badgeType;
    const status = statusComputed.statusValue;

    const name = delivery?.company?.name;

    const nameCheck =
      delivery.number_check + ' от ' + getLocalDate(delivery.createdAt, '-');

    const tooltips = getTooltipItemsByDelivery(delivery, {
      isShowCompletedPositions:
        delivery.status_computed === EnumStatusOrder.shipped
    });

    const createdAt = getLocalDate(delivery.createdAt, '-');

    return {
      badgesStatus,
      dateArrival: getLocalDate(delivery.date_shipments, '-'),
      dateCreation: createdAt,
      id: delivery.id,
      companyId: delivery?.company_id,
      name: name,
      numberBill: nameCheck,
      numberOrder: delivery.number_order,
      description: delivery.description,
      status: status,
      sum: delivery.count,
      tooltips,
      tooltipType: 'dilivery',
      type: EnumOrderSuppliers.provider
    };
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
      order.items = await stockOrderApi.fetchStockOrderItemsByOrderId(order.id);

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
    deliver: IModelDeliveriesExtended
  ): Promise<void> => {
    let order: IModelDeliveriesExtended = JSON.parse(JSON.stringify(deliver));

    if (
      !order.materials ||
      !order.company ||
      !order.equipments ||
      !order.inventary ||
      !order.tools ||
      !order.documents
    ) {
      order = await deliveryApi.getOneDelivery(order.id);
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
      stockOrdersTable.clear();
      deliveriesTable.clearDelivery();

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
   * Сбрасывает фильтры страницы, сохраняя выбранный тип заказов.
   */
  const resetFilters = async (): Promise<void> => {
    // Отключаем watcher, чтобы изменения состояния не создали несколько запросов.
    state.isCanFetch = false;
    // Очищаем текущие строки и возвращаем пагинацию на первую страницу.
    clearPagination();
    // Очищаем строку поиска.
    state.searchString = '';
    // Очищаем выбранные статусы.
    state.status = [];
    // Отключаем фильтр несоответствия требуемой дате.
    state.warehouseReadinessDateFilter = WarehouseReadinessDateFilterEnum.all;
    // Возвращаем диапазон даты создания к текущему дню.
    const today = new Date();
    // Передаём новый объект диапазона для обновления календаря и watcher.
    handleChange({ start: today, end: today });
    // Синхронизируем очищенные фильтры с URL.
    setPath();
    // Даём watcher обработать пакет изменений при отключённой загрузке.
    await nextTick();
    // Показываем загрузку исходной выборки.
    state.loader = true;

    try {
      // Выполняем единственный запрос с очищенными фильтрами.
      await fetchOrderSuppliers();
    } finally {
      // Возвращаем автоматическую загрузку для последующих изменений.
      state.isCanFetch = true;
    }
  };

  /**
   * Обрабатывает скрола таблицы
   * @param event
   */
  const callPagination = (event: Event): void => {
    let itemsCount = getStockOrdersCount.value;

    let itemsLength = getStockOrders.value.length;

    if (state.type === 2) {
      itemsCount = getAllDeliveriesCount.value;
      itemsLength = getAllDeliveries.value.length;
    }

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

    setTypeOptions();

    setPath();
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
    setPath();
  };

  const unmountChangeStatus = (value: EnumStatusOrder[]): void => {
    if (value.length) {
      state.status = value;
    } else {
      state.status = [];
    }
    setPath();
  };

  /**
   * Обновляет фильтр несоответствия требуемой складской дате.
   * @param value Новое значение фильтра.
   */
  const unmountWarehouseReadinessDateFilter = (
    value: WarehouseReadinessDateFilterEnum
  ): void => {
    // Сохраняем выбранное значение для запроса и состояния Chip.
    state.warehouseReadinessDateFilter = value;
    // Синхронизируем фильтр с URL страницы.
    setPath();
  };

  const handleRange = (range?: IRangeForDatePicker | null): void => {
    handleChange(range);
    setPath();
  };

  /**
   * Устанавливает в query путя значения фильтра
   */
  const setPath = (): void => {
    const { name } = route;

    const query = {
      ...route.query,

      q: state.searchString || undefined,

      rangeStart: range.value?.start ? range.value?.start.toString() : null,

      rangeEnd: range.value?.end ? range.value?.end.toString() : null,

      type: state.type.toString(),

      status: state.status || undefined,

      warehouseReadinessDateFilter: getWarehouseReadinessDateFilterQuery(
        state.warehouseReadinessDateFilter
      )
    };

    router.replace({
      name,
      query
    });
  };

  const setTypeOptions = (): void => {
    // Если выбрана сборка или металлообработка
    if ([4, 3].includes(state.type)) {
      state.optionStatus = state.optionStatus.filter(
        value => value.value !== EnumStatusOrder.overdue
      );
      // Если есть статусы пришедшие из route
      if (state.status) {
        // Ищем статус с "Просрочено"
        const overdue = state.status.find(
          value => value === EnumStatusOrder.overdue
        );

        // Если есть "Просрочено" убираем его
        if (overdue) {
          state.status = state.status.filter(
            value => value !== EnumStatusOrder.overdue
          );

          // Обновляем query с фильтрами
          setPath();
        }
      }
    } else {
      if (!state.optionStatus.includes(overdueOptionStatus))
        state.optionStatus = [...state.optionStatus, overdueOptionStatus];
    }
  };

  onMounted(async () => {
    setTypeOptions();
  });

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
    resetFilters,
    switchType,
    unmountSwitch,
    unmountSearch,
    unmountArchiveStockOrder,
    selecteSwitchLabel,
    unmountChangeStatus,
    unmountWarehouseReadinessDateFilter
  };
};

export default useOrderSuppliersTable;
