import { IOptionWithHint } from '@/components/interface';
import { IMetalloworkingScladExtensionTableItem } from '@/components/Sclad/MetalloworkingSclad/interface';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import { showMessage } from '@/utils';
import { IExtensionDecorators } from '@/utils/extensions/interface';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import { handleScroll } from '@/utils/pagination';
import numword from '@/utils/word/numword';
import {
  getQueryBoolean,
  getQueryNumberArray,
  getQueryString,
  setQueryBoolean,
  setQueryNumberArray,
  setQueryString
} from '@/extensions/filters/query-filter-utils';
import useFilters from '@/extensions/filters/use-filter';
import {
  EntityTypes,
  type CreateMetalloworkingStockOrderExcelExportDtoZodType,
  IFiltersByByOrder,
  IFiltersByParents,
  ModelMetaloworking,
  ModelProductionOperationPos,
  ModelTechProcess,
  moreMinusNum,
  OrderTypeEnum,
  ProductionPlanSortField,
  returnDificit
} from '@pksep/zod-shared';
import { reactive, watch } from 'vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import useSignal from '@/extensions/use-signal';
import useMetalloworking from '@/api/metalloworking';
import type { LocationQueryValue } from 'vue-router';
import { isClientError } from '@pksep/reqi';
import {
  getWarehouseReadinessDateFilter,
  getWarehouseReadinessDateFilterQuery,
  WarehouseReadinessDateFilterEnum
} from '@/utils/filters/warehouse-readiness-date-filter';
import getInitialByParents from '@/utils/filters/get-initial-by-parents';

const useMetalloworkinScladTable = (options?: {
  decorators?: IExtensionDecorators & {
    archive?: <T extends () => any>(calle: T) => () => Promise<void>;
  };
  filters?: {
    q?: LocationQueryValue | LocationQueryValue[];
    parentIds?: LocationQueryValue | LocationQueryValue[];
    ordersIds?: LocationQueryValue | LocationQueryValue[];
    orderType?: LocationQueryValue | LocationQueryValue[];
    userId?: LocationQueryValue | LocationQueryValue[];
    isDiscontinued?: LocationQueryValue;
    warehouseReadinessDateFilter?: LocationQueryValue;
  };
}) => {
  const { fetchPagination, deleteMetalloworking } = useMetalloworking();
  const { setQueries } = useFilters();

  const { signal, createUpdateDataSignal } = useSignal();

  /**
   * Возвращает начальный тип заказа из query.
   * @returns Тип заказа для фильтра заказов.
   */
  const getInitialOrderType = (): OrderTypeEnum => {
    // Vue Router может передать массив, поэтому нормализуем значение.
    const orderType = getQueryString(options?.filters?.orderType);

    // Складской тип восстанавливается только по точному значению enum.
    if (orderType === OrderTypeEnum.sclad) return OrderTypeEnum.sclad;

    // Покупатель остается дефолтом для пустого и некорректного query.
    return OrderTypeEnum.buyer;
  };

  const initialOrderType = getInitialOrderType();

  const initialOrderIds = getQueryNumberArray(options?.filters?.ordersIds);

  const initialUserId = getQueryString(options?.filters?.userId);

  const state = reactive<{
    isScrolling: boolean;
    items: IMetalloworkingScladExtensionTableItem[];
    itemsCount: number;
    page: number;
    shipmentsIds: number[] | null;
    childrenByProductionTaskIds: number[];
    stockIds: number[];
    searchString: string;
    typeEntity: OrderTypeEnum | null;
    isCanWatch: boolean;
    usersOptions: IOptionWithHint[];
    usersId: string[];
    byParents: IFiltersByParents;
    loader: boolean;
    isErrorFetch: boolean;
    isPaginating: boolean;
    warehouseReadinessDateFilter: WarehouseReadinessDateFilterEnum;
    sortedThColumns: ITableSortThItem<ProductionPlanSortField>[];
    isDiscontinued: boolean;
  }>({
    isScrolling: false,
    items: [],
    itemsCount: 0,
    page: 0,
    childrenByProductionTaskIds: [],
    shipmentsIds:
      initialOrderType === OrderTypeEnum.buyer ? initialOrderIds : [],
    stockIds: initialOrderType === OrderTypeEnum.sclad ? initialOrderIds : [],
    searchString: getQueryString(options?.filters?.q),
    typeEntity: initialOrderType,
    isCanWatch: true,
    usersOptions: [],
    usersId: initialUserId ? [initialUserId] : [],
    byParents: options?.filters?.parentIds
      ? getInitialByParents(getQueryString(options.filters.parentIds))
      : {
          productIds: [],
          cbedIds: [],
          detalIds: []
        },
    loader: false,
    isErrorFetch: false,
    isPaginating: false,
    warehouseReadinessDateFilter: getWarehouseReadinessDateFilter(
      options?.filters?.warehouseReadinessDateFilter
    ),
    isDiscontinued: options?.filters?.isDiscontinued
      ? getQueryBoolean(options.filters.isDiscontinued)
      : false,
    sortedThColumns: [
      {
        sortField: ProductionPlanSortField.calculatedCreateTime,
        sortDesc: false
      },
      {
        sortField: ProductionPlanSortField.warehouseReadinessDate,
        sortDesc: false
      },
      {
        sortField: ProductionPlanSortField.orderedByProduction,
        sortDesc: undefined
      }
    ]
  });

  /**
   * Формирует снимок фильтров заказа склада для Excel-отчёта.
   * @returns Фильтры без номера страницы и без точечного обновления одной строки.
   */
  const getExcelExportFilters =
    (): CreateMetalloworkingStockOrderExcelExportDtoZodType['filters'] => {
      const orderIds =
        state.typeEntity === OrderTypeEnum.buyer
          ? state.shipmentsIds || []
          : state.stockIds;
      const byOrder: IFiltersByByOrder | undefined = orderIds.length
        ? {
            orderId: [...orderIds],
            customer: state.typeEntity || OrderTypeEnum.buyer
          }
        : undefined;

      return {
        isBan: false,
        childrenByProductionTaskIds: [...state.childrenByProductionTaskIds],
        byOrder,
        searchString: state.searchString,
        byParents: {
          cbedIds: [...state.byParents.cbedIds],
          detalIds: [...state.byParents.detalIds],
          productIds: [...state.byParents.productIds]
        },
        responsibleUserId: state.usersId[0] ? Number(state.usersId[0]) : null,
        sort: state.sortedThColumns.filter(
          column => column.sortDesc !== undefined
        ),
        warehouseReadinessDateFilter: state.warehouseReadinessDateFilter,
        isDiscontinued: state.isDiscontinued
      };
    };

  const unmountUpdateByDetalId = async (detalId: number): Promise<void> => {
    const item = state.items.find(item => item.entityId === detalId);

    if (!item) return;

    if (
      state.warehouseReadinessDateFilter !==
      WarehouseReadinessDateFilterEnum.all
    ) {
      // Повторно применяем фильтр после изменения вычисляемой складской даты.
      clearPagination();
      state.loader = true;
      await fetchOrderPagination();
      return;
    }

    let orderIds = [];

    if (state.typeEntity === OrderTypeEnum.buyer) {
      orderIds = state.shipmentsIds;
    } else if (state.typeEntity === OrderTypeEnum.sclad) {
      orderIds = state.stockIds;
    }

    const userId = state.usersId[0] ? Number(state.usersId[0]) : null;

    let byOrder: IFiltersByByOrder | undefined;
    if (orderIds.length) {
      byOrder = {
        orderId: orderIds,
        customer: state.typeEntity
      };
    }

    const newMetalloworking = await fetchPagination(
      {
        page: state.page,
        isBan: false,
        childrenByProductionTaskIds: state.childrenByProductionTaskIds,
        byOrder,
        searchString: state.searchString,
        byParents: state.byParents,
        responsibleUserId: userId,
        sort: state.sortedThColumns.filter(
          column => column.sortDesc !== undefined
        ),
        warehouseReadinessDateFilter: state.warehouseReadinessDateFilter,
        metalloworkingID: item.id,
        isDiscontinued: state.isDiscontinued
      },
      signal.value
    );

    const newItemWithAdditionalData = newMetalloworking.rows[0];

    if (newItemWithAdditionalData.id !== item.id) return;

    const formtedItem = getMetalloworkingScladExtensionTableItem(
      newItemWithAdditionalData
    );

    Object.assign(item, formtedItem);
  };

  watch(
    [
      () => state.searchString,
      () => state.stockIds,
      () => state.shipmentsIds,
      () => state.usersId,
      () => state.byParents,
      () => state.sortedThColumns,
      () => state.warehouseReadinessDateFilter,
      () => state.isDiscontinued
    ],
    async () => {
      if (!state.isCanWatch) return;

      setPath();
      clearPagination();
      state.loader = true;
      await fetchOrderPagination();
    },
    {
      deep: true
    }
  );

  watch(
    () => state.typeEntity,
    async () => {
      clearPagination();
      state.isCanWatch = false;
      state.shipmentsIds = [];
      state.stockIds = [];
      state.loader = true;

      setPath();
      await fetchOrderPagination();
      state.isCanWatch = true;
    }
  );

  /**
   * Сохраняет активные фильтры складской металлообработки в query-параметры.
   */
  const setPath = (): void => {
    // Родительские объекты сохраняются в формате, который понимает ParentFilter.
    const parentIds: IParentItems[] = [
      ...state.byParents.cbedIds.map(id => ({
        id,
        type: EntityTypes.cbed
      })),
      ...state.byParents.productIds.map(id => ({
        id,
        type: EntityTypes.product
      })),
      ...state.byParents.detalIds.map(id => ({
        id,
        type: EntityTypes.detal
      }))
    ];

    // Выбранные заказы зависят от активного типа заказов.
    const ordersIds =
      state.typeEntity === OrderTypeEnum.buyer
        ? state.shipmentsIds
        : state.stockIds;

    // Неактивные фильтры удаляются из адресной строки.
    setQueries({
      q: setQueryString(state.searchString),
      parentIds: parentIds.length ? JSON.stringify(parentIds) : undefined,
      ordersIds: setQueryNumberArray(ordersIds),
      orderType: ordersIds?.length ? state.typeEntity : undefined,
      userId: state.usersId.length ? state.usersId[0] : undefined,
      isDiscontinued: setQueryBoolean(state.isDiscontinued),
      warehouseReadinessDateFilter: getWarehouseReadinessDateFilterQuery(
        state.warehouseReadinessDateFilter
      )
    });
  };

  const fetchOrderPagination = async (): Promise<any | null> => {
    // Сбрасываем прошлую ошибку перед новым запросом складской металлообработки.
    state.isErrorFetch = false;

    const func = async (): Promise<any | null> => {
      // Создаем signal текущего запроса до try для проверки отмены в catch.
      const currentSignal = createUpdateDataSignal();

      // Сохраняем signal для отмены при запуске следующего запроса.
      signal.value = currentSignal;

      try {
        const res = await fetchPagination(
          {
            ...getExcelExportFilters(),
            page: state.page
          },
          currentSignal
        );

        // Не применяем результат отмененного запроса.
        if (currentSignal.aborted) return null;

        state.items = state.items.concat(
          getMetalloworkingScladExtensionTableItems(res.rows)
        );
        state.itemsCount = res.count;

        return res;
      } catch (error) {
        // Отмененный предыдущим запуском запрос не считается ошибкой загрузки.
        if (currentSignal.aborted) return null;

        // Переключаем таблицу в состояние ошибки и сохраняем текущие строки.
        state.isErrorFetch = true;

        if (isClientError(error)) {
          showMessage('', error.message, 'e');
        }

        return null;
      } finally {
        state.loader = false;
      }
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    if (state.items.length) {
      try {
        state.isPaginating = true;
        state.page += 1;
        await fetchOrderPagination();
      } catch {
        state.page -= 1;
      } finally {
        state.isPaginating = false;
      }
    }
  };

  const clearPagination = (): void => {
    const func = (): void => {
      state.page = 0;
      state.items = [];
      state.itemsCount = 0;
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
      itemsCount: state.itemsCount,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const getMetalloworkingScladExtensionTableItems = (
    items: (ModelMetaloworking & {
      tech_process?: ModelTechProcess;
      precentCreated?: string;
      calculatedCreateTime?: string;
      calculateNeedsTime?: string;
      isOrderedByStockOrder?: boolean;
      warehouseReadinessDate?: string;
      productionDelay?: number;
      workStartReadinessDelay?: number | null;
      calculatedStartTimeDelay?: number | null;
      production_operation_pos?: ModelProductionOperationPos[];
      production_task?: Array<{
        production_operation_pos?: ModelProductionOperationPos[];
      }>;
    })[]
  ): IMetalloworkingScladExtensionTableItem[] =>
    items.map(item => getMetalloworkingScladExtensionTableItem(item));

  /** Преобразует серверную строку, сохраняя рассчитанный по сводке дефицит. */
  const getMetalloworkingScladExtensionTableItem = (
    item: ModelMetaloworking & {
      tech_process?: ModelTechProcess;
      precentCreated?: string;
      calculatedCreateTime?: string;
      calculateNeedsTime?: string;
      isOrderedByStockOrder?: boolean;
      warehouseReadinessDate?: string;
      productionDelay?: number;
      workStartReadinessDelay?: number | null;
      calculatedStartTimeDelay?: number | null;
      production_operation_pos?: ModelProductionOperationPos[];

      production_task?: Array<{
        production_operation_pos?: ModelProductionOperationPos[];
      }>;
    }
  ): IMetalloworkingScladExtensionTableItem => {
    let productionOperationPos: ModelProductionOperationPos[] = [];

    if (item.production_task) {
      const tasks = item.production_task?.[0]?.production_operation_pos?.filter(
        pos => pos.metall_id === item.id
      );

      productionOperationPos = tasks || [];
    } else {
      productionOperationPos = item.production_operation_pos || [];
    }

    const orderedByProduction = productionOperationPos.reduce(
      (sum: number, item: ModelProductionOperationPos) => sum + item.quantity,
      0
    );

    // Проверка поля поддерживает ответы сервера до обновления контракта.
    const summaryDeficit =
      'ordersSummaryDeficit' in item ? item.ordersSummaryDeficit : undefined;

    return {
      countOnWarehouse: item?.detal?.quantity || 0,
      discontinued: item?.detal?.discontinued || false,
      attention: item?.detal?.attention || false,
      isOrderedByStockOrder: item?.isOrderedByStockOrder,
      description: item?.detal?.description || '',
      demand: item?.detal?.deficit_by_sclad || 0,
      designation: item?.detal?.designation || '-',
      name: item?.detal?.name || '-',
      entityId: item?.detal_id,
      id: item?.id,
      shipmentId: item?.shipment_id,
      image: item?.detal?.ava_path || '',
      minRemainingDeficit: Number(
        summaryDeficit ??
          (item?.detal ? returnDificit(item.detal, item.detal.quantity) : 0)
      ),
      operations: item?.tech_process?.operations?.length || 0,
      ordered: moreMinusNum(item?.kolvo_shipments - item?.kolvo_create),
      orderedByProduction,
      readness: Number(item?.precentCreated || 0),
      requiredDate: getLocalDate(item?.calculatedCreateTime, '-'),
      calculatedNeedTime: item.calculateNeedsTime || '',
      delayProduction: item.productionDelay || 0,
      workStartReadinessDelay: item.workStartReadinessDelay ?? null,
      calculatedStartTimeDelay: item.calculatedStartTimeDelay ?? null,
      warehouseReadinessDateValue: item?.warehouseReadinessDate || null,
      warehouseReadinessDate: getLocalDate(item?.warehouseReadinessDate, '-')
    };
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
  };

  /**
   * Обновляет правила сортировки таблицы.
   * @param columns Список сортируемых колонок из компонента таблицы.
   */
  const unmountSort = (
    columns: ITableSortThItem<ProductionPlanSortField>[]
  ): void => {
    // Сохраняем полный список, чтобы watcher сбросил пагинацию и запросил данные заново.
    state.sortedThColumns = columns;
  };

  const unmountChangePrantData = (
    value: IParentItems | IParentItems[] | null
  ): void => {
    state.byParents = {
      cbedIds: [],
      detalIds: [],
      productIds: []
    };

    if (!value) return;

    const addToFilter = (value: IParentItems): void => {
      switch (value.type) {
        case EntityTypes.cbed:
          state.byParents.cbedIds.push(value.id);
          break;

        case EntityTypes.product:
          state.byParents.productIds.push(value.id);
          break;

        case EntityTypes.detal:
          state.byParents.detalIds.push(value.id);
          break;

        default:
          break;
      }
    };

    if (Array.isArray(value)) {
      for (const item of value) {
        addToFilter(item);
      }
    } else {
      addToFilter(value);
    }
  };

  const unmountArchive = async (metalloworkingIds: number[]): Promise<void> => {
    try {
      const func = async (): Promise<void> => {
        const promises = [];

        for (const id of metalloworkingIds) {
          const func = async (): Promise<number> => {
            const res = await deleteMetalloworking(id);

            state.items = state.items.filter(item => item.id !== id);

            return res.id;
          };

          promises.push(func());
        }

        const res = await Promise.allSettled(promises);

        for (const response of res) {
          if (response.status === 'fulfilled') {
            state.items = state.items.filter(
              item => item.id !== response.value
            );
          }
        }

        if (res.every(item => item.status === 'fulfilled')) {
          const label = numword(res.length, ['Заказ', 'Заказы', 'Заказы']);
          const action = numword(res.length, [
            'перемещен',
            'перемещены',
            'перемещены'
          ]);
          showMessage(
            '',
            `${label} склада на металлообработку ${action} в архив`,
            's'
          );
        }

        if (res.some(item => item.status === 'rejected')) {
          if (res.some(item => item.status === 'fulfilled')) {
            showMessage('', 'Не все выбранные заказы перемещены в архив', 'w');
          } else {
            showMessage('', 'Не удалось переместить заказы в архив', 'e');
          }
        }
      };

      if (options?.decorators?.archive) {
        return await options.decorators.archive(func)();
      }

      return await func();
    } catch (error) {
      if (isClientError(error)) {
        showMessage('', error.message, 'e');
        return;
      }

      throw error;
    }
  };

  return {
    state,
    unmountSearch,
    unmountSort,
    unmountUpdateByDetalId,
    unmountChangePrantData,
    callPagination,
    clearPagination,
    fetchOrderPagination,
    getExcelExportFilters,
    paginationFetch,
    unmountArchive
  };
};

export default useMetalloworkinScladTable;
