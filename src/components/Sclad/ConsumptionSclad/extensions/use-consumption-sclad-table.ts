import useCalendar from '@/extensions/use-calendar';
import useExpenditureApi from '@/api/expenditure';
import type {
  IConsumptionTable,
  IConsumptionTableState,
  TConsumptionTableOptions
} from '../interfaces/table';
import { useTablePageWindow } from '@/extensions/use-table-page-window';
import {
  IConsumptionItem,
  IConsumptionOrder,
  IUnmountSaveExpenditureWaybill
} from '@/views/Sclad/ConsumptionSclad/interfaces/interface';
import {
  ExpenditureTypeEnum,
  ModelDocuments,
  ModelExpenditureConsumption,
  ModelShComplit,
  ModelWaybill,
  PositionItemType
} from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import { getLocalDate } from '@/utils/date/date-to-locale';
import useFilters from '@/extensions/filters/use-filter';

/** Хранит строки расхода и параметры пагинации одного экрана. */
const useConsumptionScladTable = (
  options?: TConsumptionTableOptions
): IConsumptionTable => {
  const expenditureApi = useExpenditureApi();
  const { setQueries } = useFilters();

  const pageWindow = useTablePageWindow({
    pageSize: 40,
    maxPages: 2,
    rowKey: (order: IConsumptionOrder): number => order.id,
    fetchPage: async (
      page,
      filters: Omit<
        Parameters<typeof expenditureApi.fetchGetExpenditures>[0],
        'page'
      >
    ) => {
      const response = await expenditureApi.fetchGetExpenditures({
        ...filters,
        page
      });
      if (!response) throw new Error('Не удалось загрузить расход со склада.');

      return {
        count: response.count,
        rows: response.rows.map(order =>
          reactive(getOneConsumptionOrder(order))
        )
      };
    }
  });

  const { range, handleChange: handleRange } = useCalendar({
    // При повторном открытии страницы восстанавливаем диапазон из query.
    defaultRange: options?.filters?.range || {
      start: new Date(),
      end: new Date()
    }
  });

  const state: IConsumptionTableState = reactive({
    isPaginating: computed(() => pageWindow.state.loadingDirection === 'down'),
    loader: computed(() => pageWindow.state.loader),
    isErrorFetch: computed(() => pageWindow.state.isErrorFetch),
    rowOffset: computed(() => pageWindow.state.rowOffset),
    // Начальное значение поиска поднимаем из query-параметров.
    searchString: options?.filters?.q || '',
    consumer: null,
    items: computed(() => pageWindow.state.items),
    type: options?.filters?.type || [],
    optionsType: [
      {
        label: 'Склад',
        type: 'light-blue',
        value: ExpenditureTypeEnum.waybill
      },
      {
        label: 'Покупатель',
        type: 'blue',
        value: ExpenditureTypeEnum.shipment
      }
    ]
  });

  /** Загружает расход с первой страницы по выбранному периоду и заказчику. */
  const fetchConsumptions = (): Promise<void> =>
    pageWindow.reload({
      customer: state.type?.[0] || null,
      dateRange: getTimeForRequest(range.value),
      searchString: state.searchString
    });

  watch(
    [() => state.searchString, range, () => state.type],
    async () => {
      syncQueries();
      await fetchConsumptions();
    },
    { deep: true }
  );

  /**
   * Сохраняет фильтры и строку поиска в query,
   * чтобы состояние страницы можно было восстановить по ссылке.
   */
  const syncQueries = (): void => {
    setQueries({
      q: state.searchString || undefined,
      rangeStart: range.value.start?.toISOString() || undefined,
      rangeEnd: range.value.end?.toISOString() || undefined,
      type:
        state.type && state.type.length
          ? state.type.length === 1
            ? state.type[0]
            : state.type
          : undefined
    });
  };

  const resetFilters = (): void => {
    pageWindow.clear();
    state.searchString = '';
  };

  /**
   * Возвращает форматированный элемент для таблицы из ModelExpenditureConsumption
   * @param order
   * @returns
   */
  const getOneConsumptionOrder = (
    order: ModelExpenditureConsumption
  ): IConsumptionOrder => {
    const type = order.sh_complit_id
      ? ExpenditureTypeEnum.shipment
      : ExpenditureTypeEnum.waybill;

    let document: ModelDocuments | null = null;

    let items: IConsumptionItem[] = [];

    let orderId = null;

    switch (type) {
      case ExpenditureTypeEnum.shipment:
        document = order.sh_complit?.documents[0] || null;
        orderId = order.sh_complit_id;
        if (order.sh_complit)
          items = getConsumptionItemsByShComplit(order.sh_complit);
        break;

      case ExpenditureTypeEnum.waybill:
        document = order.waybill?.documents[0] || null;
        orderId = order.waybill_id;
        if (order.waybill) items = getConsumptionItemsByWaybill(order.waybill);
        break;
    }

    return {
      type,
      base: document?.name || '',
      baseId: document?.id || null,
      date: getLocalDate(order.createdAt, '-'),
      id: order.id,
      orderId,
      items
    };
  };

  /**
   * Получение элементов заказа из заказа на отгрузку
   * @param shComplit
   * @returns
   */
  const getConsumptionItemsByShComplit = (
    shComplit: ModelShComplit
  ): IConsumptionItem[] => {
    const items: IConsumptionItem[] = [];

    for (const shipment of shComplit.shipments) {
      let consumator = 'Склад';
      let consumatorId = null;
      const typeLabel = 'ИЗД';

      if (shipment.company_id) {
        consumator = shipment.company.name;
        consumatorId = shipment.company_id;
      }

      if (shipment.buyer) {
        consumator = shipment.buyer.name;
        consumatorId = shipment.buyer.id;
      }

      const shipped = shComplit.shipped_shipments.find(
        shiiped => shiiped.id === shipment.id
      );
      let count = 0;

      if (shipped) {
        count = shipped.shipped;
      }

      const item: IConsumptionItem = {
        shipmentsId: shipment.id,
        consumator,
        consumatorId,
        count,
        entityId: shipment.product.id,
        entityType: PositionItemType.product,
        name: shipment.product.name,
        numberOrder: shipment.number_order,
        attention: shipment.product.attention || false,
        discontinued: shipment.product.discontinued || false,
        description: shipment.product.description,
        typeLabel
      };

      items.push(item);
    }

    return items;
  };

  /**
   * Получение элементов заказа из накладной
   * @param waybill
   * @returns
   */
  const getConsumptionItemsByWaybill = (
    waybill: ModelWaybill
  ): IConsumptionItem[] => {
    const items: IConsumptionItem[] = [];

    for (const product of waybill.waybill_product) {
      let consumator = 'Склад';
      let consumatorId = null;
      let typeLabel = 'Д';

      if (waybill.company) {
        consumator = waybill.company.name;
        consumatorId = waybill.company_id;
      }

      switch (product.entity_type) {
        case PositionItemType.cbed:
          typeLabel = 'СБ';
          break;

        case PositionItemType.equipment:
          typeLabel = 'ОБ';
          break;

        case PositionItemType.instrument:
          typeLabel = 'ИНС';
          break;

        case PositionItemType.inventary:
          typeLabel = 'ИНВ';
          break;

        case PositionItemType.material:
          typeLabel = 'Д';
          break;

        case PositionItemType.product:
          typeLabel = 'ИЗД';
          break;

        default:
          break;
      }

      const entity =
        product.cbed ||
        product.product ||
        product.detal ||
        product.equipment ||
        product.tools ||
        product.instrument ||
        product.inventary ||
        product.material;

      const item: IConsumptionItem = {
        consumator,
        consumatorId,
        count: product.quantity,
        entityId: entity.id,
        entityType: product.entity_type,
        name: entity.name,
        numberOrder: waybill.name,
        discontinued: entity?.discontinued || false,
        attention: entity?.attention || false,
        description: entity?.description || '',
        typeLabel
      };

      items.push(item);
    }

    return items;
  };

  /** Обновляет ссылку на документ расхода после сохранения накладной. */
  const unmountChangeWaybill = (data: IUnmountSaveExpenditureWaybill): void => {
    const order = state.items.find(item => item.id === data.expenditure);
    if (!order) return;

    const document = data.waybill.documents?.[0];
    order.base = document?.name || '';
    order.baseId = document?.id ?? null;
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
  };

  return {
    state,
    handleRange,
    range,
    fetchConsumptions,
    callPagination: pageWindow.handleScroll,
    retryConsumptions: pageWindow.retry,
    getPrintRows: pageWindow.getVisitedRows,
    resetFilters,
    getOneConsumptionOrder,
    unmountChangeWaybill,
    unmountSearch
  };
};

export default useConsumptionScladTable;
