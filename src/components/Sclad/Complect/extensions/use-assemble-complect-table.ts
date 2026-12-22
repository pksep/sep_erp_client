import useAssemble from '@/api/assemble';
import useUsers from '@/api/users';
import {
  IComment,
  ITableComplectItem,
  ITableCompletKit,
  TableComplectSortField
} from '@/components/Sclad/Complect/interfaces/interfaces';
import useFilters from '@/extensions/filters/use-filter';
import useSignal from '@/extensions/use-signal';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { useTablePageWindow } from '@/extensions/use-table-page-window';
import {
  compareShipmentWorkingDate,
  EntityTypes,
  IFiltersByByOrder,
  IFiltersByParents,
  IzdType,
  ModelAssemble,
  ModelAssembleKit,
  ModelUser,
  moreMinusNum,
  OrderTypeEnum,
  ProductionPlanSortField,
  tablesEnumConfig
} from '@pksep/zod-shared';
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  toValue,
  watch
} from 'vue';

const useAssembleComplectTable = (
  assembleType: IzdType.cbed | IzdType.product,
  options?: IExtenstionOptions & {
    filters?: {
      q?: string;
      type?: 'all' | 'changed';
      typeEntity?: OrderTypeEnum;
      ordersIds?: number[];
      byParents?: IFiltersByParents;
    };
  }
) => {
  const { fetchAssemblePlan, fetchCountDisactiveKits } = useAssemble();
  const { fetchGetAllUsers } = useUsers();
  const { setQueries } = useFilters();
  const { createUpdateDataSignal, signal } = useSignal();

  const pageWindow = useTablePageWindow({
    pageSize: 50,
    maxPages: 2,
    rowKey: (item: ITableComplectItem): string => item.rowKey,
    fetchPage: async (
      page,
      filters: Omit<Parameters<typeof fetchAssemblePlan>[0], 'page'>
    ) => {
      const currentSignal = createUpdateDataSignal();
      signal.value = currentSignal;
      const response = await fetchAssemblePlan(
        { ...filters, page },
        currentSignal
      );
      currentSignal.throwIfAborted();

      return {
        count: response.count,
        rows: response.rows.map(getTableComplectItem)
      };
    }
  });

  const state = reactive({
    items: computed(() => pageWindow.state.items),
    rowOffset: computed(() => pageWindow.state.rowOffset),
    users: [] as ModelUser[],
    isPaginating: computed(() => pageWindow.state.loadingDirection === 'down'),
    isErrorFetch: computed(() => pageWindow.state.isErrorFetch),
    loader: false,
    searchString: options?.filters?.q || '',
    type: options?.filters?.type ?? ('all' as 'all' | 'changed'),
    isShowDeactivate: options?.filters?.type === 'changed' || false,
    countDisactiveKit: 0,
    typeEntity: options?.filters?.typeEntity || OrderTypeEnum.buyer,
    shipmentsIds:
      options?.filters?.typeEntity === OrderTypeEnum.buyer
        ? options?.filters?.ordersIds
        : [],
    stockIds:
      options?.filters?.typeEntity === OrderTypeEnum.sclad
        ? options?.filters?.ordersIds
        : [],
    byParents: options?.filters?.byParents || {
      productIds: [],
      cbedIds: [],
      detalIds: []
    },
    isFetch: true,
    sortThColumns: <ITableSortThItem<TableComplectSortField>[]>[
      // Начало работ имеет приоритет перед требуемой и расчётной готовностью.
      {
        sortField: tablesEnumConfig.startTime,
        sortDesc: false
      },
      {
        sortField: ProductionPlanSortField.calculatedCreateTime,
        sortDesc: false
      },
      {
        sortField: ProductionPlanSortField.calculateNeedsTime,
        sortDesc: false
      },
      {
        sortField: ProductionPlanSortField.orderedByProduction,
        sortDesc: undefined
      }
    ]
  });

  /**
   * Возвращает выбранные заказы для активного типа фильтра.
   * @returns Идентификаторы заказов покупателей или складских заказов.
   */
  const staticSelectOrderIds = computed<number[]>(() =>
    // Реактивное значение исключает передачу ID прошлого типа после переключения.
    state.typeEntity === OrderTypeEnum.buyer
      ? state.shipmentsIds || []
      : state.stockIds || []
  );

  watch(
    [
      () => state.searchString,
      () => state.isShowDeactivate,
      () => state.stockIds,
      () => state.shipmentsIds,
      () => state.byParents,
      () => state.sortThColumns
    ],
    async () => {
      if (!state.isFetch) return;
      clearPagination();
      await nextTick();
      state.loader = true;
      setPath();
      await fetchComplects();
    },
    {
      deep: true
    }
  );

  watch(
    () => state.type,
    () => {
      setPath();
      state.isShowDeactivate = state.type === 'changed';
    }
  );

  watch(
    () => state.typeEntity,
    async () => {
      state.isFetch = false;
      state.shipmentsIds = [];
      state.stockIds = [];
      clearPagination();
      state.loader = true;
      setPath();
      await fetchComplects();
      state.isFetch = true;
    }
  );

  /** Загружает окно комплектации после изменения заказов, поиска или сортировки. */
  const fetchComplects = async (): Promise<void> => {
    const orderIds =
      state.typeEntity === OrderTypeEnum.buyer
        ? state.shipmentsIds
        : state.stockIds;
    const byOrder: IFiltersByByOrder | undefined = orderIds?.length
      ? { orderId: [...orderIds], customer: state.typeEntity }
      : undefined;
    const filters = {
      type: toValue(assembleType),
      isShowDeactivate: state.isShowDeactivate,
      searchString: state.searchString,
      byParents: {
        cbedIds: [...state.byParents.cbedIds],
        productIds: [...state.byParents.productIds],
        detalIds: [...state.byParents.detalIds]
      },
      byOrder,
      sort: state.sortThColumns
        .filter(column => column.sortDesc !== undefined)
        .map(column => ({ ...column }))
    };
    const load = (): Promise<void> => pageWindow.reload(filters);

    try {
      if (options?.decorators?.fetch) await options.decorators.fetch(load)();
      else await load();
    } finally {
      state.loader = false;
    }
  };

  const clearPagination = async (): Promise<void> => {
    const func = async (): Promise<void> => {
      clearAssemble();
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const resetTable = (): void => {
    clearPagination();
    state.searchString = '';
  };

  const getTableComplectItem = (
    assemble: ModelAssemble &
      IComment & {
        calculatedStartTimeDelay?: number | null;
        precentCreated: string;
        startTime: string;
        totalNeedsByProductionTask: number;
        quantityToComplect: number;
        deficitByProductionTask: number;
        productionTaskId?: number;
        actualProductionOperationPos?: { id: number } | null;
        assemblyKits?: ModelAssembleKit[];
        calculatedCreateTime: string;
        calculateNeedsTime: string;
      }
  ): ITableComplectItem => {
    // Покрытие потребности детей рассчитано сервером по свободным остаткам.
    const readness = assemble.complectationReadiness || 0;

    let kits = null;

    if (assemble.assemblyKits && assemble.assemblyKits.length) {
      kits = assemble.assemblyKits
        .filter(kit => !kit.ban)
        .map<ITableCompletKit>(kit => ({
          count: kit.kolvo_collected,
          id: kit.id,
          dataExecute: new Date(kit?.createdAt).toLocaleDateString('ru-RU'),
          executerId: kit.responsible_id,
          executer: getInitalUser(kit.responsible_id) || '-',
          isActualSpecification: kit.actual_spetificatoin,
          description: kit.description
        }));
    }

    return {
      // Одна сборка может присутствовать в плане несколькими позициями.
      rowKey: `${assemble.id}-${assemble.actualProductionOperationPos?.id ?? assemble.productionTaskId ?? 'remaining'}`,
      image: assemble?.cbed?.ava_path || '',
      designation: assemble.cbed?.designation,
      description: assemble.cbed?.description,
      quantityToComplect: assemble?.quantityToComplect || 0,
      orderedByProductionTask: assemble.totalNeedsByProductionTask,
      productionTaskNumber: assemble.productionTaskId || '-',
      remainingByProductionTask: assemble.deficitByProductionTask,
      shipmentId: assemble.shipment_id,
      name: assemble.cbed?.name.trim(),
      discontinued: assemble?.cbed?.discontinued || false,
      isOrderedByStockOrder: assemble?.isOrderedByStockOrder,
      startTimeDelay: assemble?.startTimeDelay,
      workStartReadinessDelay: assemble?.workStartReadinessDelay ?? null,
      calculatedStartTimeDelay: assemble?.calculatedStartTimeDelay ?? null,
      productionDelay: assemble?.productionDelay,
      readinessToComplectDate: assemble?.childrenCalculateNeedsTime,
      ordred: assemble.cbed?.production_ordered,
      dataShipment: compareShipmentWorkingDate(assemble),
      operations: assemble?.cbed?.techProcesses?.operations?.length || 0,
      operationsArr: assemble?.cbed?.techProcesses?.operations,
      status: Number(assemble.precentCreated),
      entityId: assemble.cbed_id,
      readness,
      complited: assemble?.collected,
      remaining: moreMinusNum(
        assemble.kolvo_shipments - assemble.kolvo_create - assemble.collected
      ),
      deficits: assemble?.cbed?.deficit || 0,
      id: assemble.id,
      attention: assemble?.cbed?.attention || false,
      kits,
      comment: assemble.comment,
      startTime: assemble.startTime || null,
      totalTime: assemble.calculatedCreateTime,
      requiredTime: assemble.calculateNeedsTime
    };
  };

  const getInitalUser = (userId: number): string =>
    state.users.find(user => user.id === userId)?.login || '';

  const getDisactiveCount = async (): Promise<void> => {
    state.countDisactiveKit = await fetchCountDisactiveKits(
      toValue(assembleType)
    );
  };

  const unmountParent = (value: IParentItems | IParentItems[] | null): void => {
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

  const unmountChangeSortTh = (
    items: ITableSortThItem<TableComplectSortField>[]
  ): void => {
    state.sortThColumns = items;
  };

  const setPath = (): void => {
    const parentIds: IParentItems[] = [
      ...state.byParents.cbedIds.map(id => ({
        id,
        type: EntityTypes.cbed as EntityTypes
      })),
      ...state.byParents.productIds.map(id => ({
        id,
        type: EntityTypes.product as EntityTypes
      })),
      ...state.byParents.detalIds.map(id => ({
        id,
        type: EntityTypes.detal as EntityTypes
      }))
    ];

    const query = {
      q: state.searchString || undefined,
      parentIds: parentIds.length ? JSON.stringify(parentIds) : undefined,
      ordersIds:
        state.typeEntity === OrderTypeEnum.buyer
          ? state.shipmentsIds?.length
            ? state.shipmentsIds.map(id => id.toString())
            : undefined
          : state.stockIds?.length
            ? state.stockIds.map(id => id.toString())
            : undefined,
      orderType:
        state.shipmentsIds?.length || state.stockIds?.length
          ? state.typeEntity
          : undefined,
      type: state.type
    };

    setQueries(query);
  };

  const clearAssemble = (): void => {
    pageWindow.clear();
  };

  onMounted(async () => {
    clearAssemble();

    const fetchUsers = async (): Promise<void> => {
      state.users = await fetchGetAllUsers({
        light: true,
        checkedCache: false
      });
    };

    await Promise.all([getDisactiveCount(), fetchUsers()]);
  });

  onUnmounted(() => {
    resetTable();
    clearAssemble();
  });

  return {
    state,
    fetchComplects,
    clearPagination,
    retryComplects: pageWindow.retry,
    callPagination: pageWindow.handleScroll,
    resetTable,
    unmountParent,
    setPath,
    staticSelectOrderIds,
    unmountChangeSortTh
  };
};

export default useAssembleComplectTable;
