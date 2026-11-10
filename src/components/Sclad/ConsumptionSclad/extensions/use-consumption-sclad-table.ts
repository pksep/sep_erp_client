import useCalendar from '@/extensions/use-calendar';
import useExpenditureApi from '@/api/expenditure';
import type {
  IConsumptionTable,
  IConsumptionTableState,
  TConsumptionTableOptions
} from '../interfaces/table';
import { handleScroll } from '@/utils/pagination';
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
import { nextTick, reactive, ref, watch } from 'vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import { getLocalDate } from '@/utils/date/date-to-locale';
import useFilters from '@/extensions/filters/use-filter';

/** Хранит строки расхода и параметры пагинации одного экрана. */
const useConsumptionScladTable = (
  options?: TConsumptionTableOptions
): IConsumptionTable => {
  const expenditureApi = useExpenditureApi();
  const { setQueries } = useFilters();

  const getExpenditures = ref<ModelExpenditureConsumption[]>([]);
  const getExpendituresCount = ref(0);

  const { range, handleChange: handleRange } = useCalendar({
    // При повторном открытии страницы восстанавливаем диапазон из query.
    defaultRange: options?.filters?.range || {
      start: new Date(),
      end: new Date()
    }
  });

  const state = reactive<IConsumptionTableState>({
    isScrolling: false,
    isPaginating: false,
    loader: false,
    isErrorFetch: false,
    page: 0,
    // Начальное значение поиска поднимаем из query-параметров.
    searchString: options?.filters?.q || '',
    consumer: null,
    items: [],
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

  watch(
    () => state.searchString,
    async () => {
      syncQueries();
      clearPagination();
      state.loader = true;
      await fetchConsumptions();
    }
  );

  watch(
    [range, () => state.type],
    async () => {
      syncQueries();
      clearPagination();
      await nextTick();
      state.loader = true;
      await fetchConsumptions();
    },
    {
      deep: true
    }
  );

  /** Загружает страницу расхода с текущими фильтрами и декораторами. */
  const fetchConsumptions = async (): Promise<
    ModelExpenditureConsumption[] | null
  > => {
    const func = async (): Promise<ModelExpenditureConsumption[] | null> => {
      const date = getTimeForRequest(range.value);

      const customer: ExpenditureTypeEnum | null = state.type[0] || null;

      const res = await expenditureApi.fetchGetExpenditures({
        page: state.page,
        customer,
        dateRange: date,
        searchString: state.searchString
      });

      if (!res) {
        // Пустой ответ API также считаем ошибкой загрузки данных.
        state.isErrorFetch = true;
        return null;
      }

      // Добавляем страницу только после успешного ответа.
      getExpenditures.value.push(...res.rows);
      getExpendituresCount.value = res.count;
      state.items = getConsumptionOrder(getExpenditures.value);

      return res.rows;
    };

    // Скрываем предыдущую ошибку перед каждым новым запросом.
    state.isErrorFetch = false;

    try {
      // Сохраняем поддержку декоратора запроса экрана.
      if (options?.decorators?.fetch) {
        return await options.decorators.fetch(func)();
      }

      // Выполняем запрос напрямую, если декоратор не передан.
      return await func();
    } catch {
      // Показываем встроенное состояние ошибки, не очищая текущие строки.
      state.isErrorFetch = true;
      return null;
    } finally {
      // Завершаем основную загрузку при любом результате запроса.
      state.loader = false;
    }
  };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;
    try {
      state.isPaginating = true;
      const result = await fetchConsumptions();

      // Возвращаем номер страницы, если данные пагинации не загрузились.
      if (!result) state.page = Math.max(0, state.page - 1);
    } finally {
      state.isPaginating = false;
    }
  };

  /** Запускает догрузку при прокрутке таблицы. */
  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getExpendituresCount.value,
      itemsLength: getExpenditures.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  /** Сбрасывает пагинацию с поддержкой декоратора экрана. */
  const clearPagination = (): void => {
    /** Сбрасывает страницу и накопленные строки текущей таблицы. */
    const func = (): void => {
      state.page = 0;
      // Счётчик, как и прежде, обновляется следующим ответом API.
      getExpenditures.value = [];
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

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
    clearPagination();
    state.searchString = '';
  };

  const getConsumptionOrder = (
    orders: ModelExpenditureConsumption[]
  ): IConsumptionOrder[] => orders.map(order => getOneConsumptionOrder(order));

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

  const unmountChangeWaybill = (data: IUnmountSaveExpenditureWaybill): void => {
    const originItem = getExpenditures.value.find(
      item => item.id === data.expenditure
    );

    if (originItem) {
      const cloned: ModelExpenditureConsumption = JSON.parse(
        JSON.stringify(originItem)
      );

      cloned.waybill.description = data.waybill.description;
      cloned.waybill.documents = data.waybill.documents;

      const newOrder = getOneConsumptionOrder(cloned);

      const oldOrder = state.items.find(item => item.id === newOrder.id);

      if (oldOrder) Object.assign(oldOrder, newOrder);
    }
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
  };

  return {
    state,
    handleRange,
    range,
    fetchConsumptions,
    callPagination,
    resetFilters,
    clearPagination,
    getOneConsumptionOrder,
    unmountChangeWaybill,
    unmountSearch
  };
};

export default useConsumptionScladTable;
