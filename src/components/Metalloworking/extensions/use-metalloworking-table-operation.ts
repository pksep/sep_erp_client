import {
  IMetalloworkingTableOperationItem,
  IMetalloworkingTableOperationItemExtenasion,
  TMetalloworkingTableOperationSortField
} from '@/components/Metalloworking/interfaces/interfaces';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { IExportTableItems } from '@/UI/ExportTable/interface/interface';
import { IFilterTypeOption } from '@/UI/Filters/interface';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { handleCalculateTime } from '@/utils/date/operation-time';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { getTimeFromMinute } from '@/utils/time';
import {
  EntityTypes,
  IFiltersByByOrder,
  IFiltersByParents,
  leftToDoByMarks,
  MetalloworkingStatus,
  ModelMarks,
  ModelMetaloworkingByOperation,
  ModelOperation,
  moreMinusNum,
  OrderTypeEnum,
  ProductionPlanSortField,
  workingForMarks,
  worksHors
} from '@pksep/zod-shared';
import useFilters from '@/extensions/filters/use-filter';
import printJS from 'print-js';
import {
  computed,
  onMounted,
  onUnmounted,
  reactive,
  toValue,
  watch
} from 'vue';
import { IShortOperationItem } from '@/components/ProductionTask/interface';
import useMetalloworking from '@/api/metalloworking';
import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';
import useSignal from '@/extensions/use-signal';

const useMetalloworkingTableOperation = (
  typeOperationId: () => number,
  options?: IExtenstionOptions & {
    filters?: {
      q?: string;
      status?: string;
      parentIds?: string;
      ordersIds?: number[];
      orderType?: OrderTypeEnum;
    };
  }
) => {
  const metalloworkinStore = useMetalworkingStore();
  const { fetchOperationPagination } = useMetalloworking();
  const { setQueries } = useFilters();
  const { signal, createUpdateDataSignal } = useSignal();

  const parseInitialParentIds = (): IParentItems[] => {
    const raw = options?.filters?.parentIds;
    if (!raw) return [];
    try {
      return JSON.parse(raw) as IParentItems[];
    } catch {
      return [];
    }
  };

  const initialParentIds = parseInitialParentIds();

  const getInitialByParents = (): IFiltersByParents => {
    const result: IFiltersByParents = {
      cbedIds: [],
      detalIds: [],
      productIds: []
    };
    for (const item of initialParentIds) {
      switch (item.type) {
        case EntityTypes.cbed:
          result.cbedIds.push(item.id);
          break;
        case EntityTypes.product:
          result.productIds.push(item.id);
          break;
        case EntityTypes.detal:
          result.detalIds.push(item.id);
          break;
      }
    }
    return result;
  };

  const state = reactive<{
    isScrolling: boolean;
    items: IMetalloworkingTableOperationItemExtenasion[];
    itemsCount: number;
    page: number;
    searchString: string;
    status: MetalloworkingStatus[];
    isCanWatch: boolean;
    byParents: IFiltersByParents;
    typeOptions: IFilterTypeOption<MetalloworkingStatus>[];
    orderTypeEntity: OrderTypeEnum;
    shipmentsIds: number[];
    stockIds: number[];
    initialParentIds: IParentItems[];
    optionsSelectedColumns: IExportTableItems<
      keyof IMetalloworkingTableOperationItem
    >[];
    selectedColumns: Set<keyof IMetalloworkingTableOperationItem>;
    sortThColumns: ITableSortThItem<TMetalloworkingTableOperationSortField>[];
    loader: boolean;
    isPaginating: boolean;
    isErrorFetch: boolean;
  }>({
    isScrolling: false,
    isPaginating: false,
    loader: false,
    isErrorFetch: false,
    page: 0,
    searchString: options?.filters?.q || '',
    isCanWatch: true,
    items: [],
    itemsCount: 0,
    status: options?.filters?.status
      ? [options.filters.status as MetalloworkingStatus]
      : [MetalloworkingStatus.all],
    byParents: getInitialByParents(),
    initialParentIds,
    shipmentsIds:
      options?.filters?.orderType === OrderTypeEnum.buyer
        ? options?.filters?.ordersIds || []
        : [],
    stockIds:
      options?.filters?.orderType === OrderTypeEnum.sclad
        ? options?.filters?.ordersIds || []
        : [],
    orderTypeEntity: options?.filters?.orderType || OrderTypeEnum.buyer,
    typeOptions: [
      {
        label: 'В очереди',
        type: 'orange',
        value: MetalloworkingStatus.calculating
      },
      {
        label: 'Выполняется',
        type: 'blue',
        value: MetalloworkingStatus.processing
      }
    ],
    sortThColumns: [
      {
        sortField: ProductionPlanSortField.calculateNeedsTime,
        sortDesc: undefined
      },
      {
        sortField: ProductionPlanSortField.calculatedCreateTime,
        sortDesc: undefined
      },
      {
        sortField: ProductionPlanSortField.orderedByProduction,
        sortDesc: undefined
      }
    ],
    selectedColumns: new Set(),
    optionsSelectedColumns: [
      {
        label: '№',
        field: 'number'
      },
      {
        label: 'Изображение',
        field: 'image'
      },
      {
        label: 'Обозначение',
        field: 'designation'
      },
      {
        label: 'Наименование',
        field: 'name'
      },
      {
        label: 'Кол-во, шт',
        field: 'count'
      },
      {
        label: 'Заказано по ПЗ',
        field: 'orderedByProduction'
      },
      {
        label: 'Готовность к комплектации',
        field: 'childrenCalculateNeedsTime'
      },
      {
        label: 'Требуемое время готовности',
        field: 'calculatedCreateTime'
      },
      {
        label: 'Расчётная дата изготовления',
        field: 'calculateNeedsTime'
      },
      {
        label: 'Дата плановой отгрузки',
        field: 'dateShipment'
      },
      {
        label: 'Параметры заготовки',
        field: 'parametrs'
      },
      {
        label: 'Заготовка',
        field: 'workpiece'
      },
      {
        label: 'Предыдущая операция',
        field: 'prevOperation'
      },
      {
        label: 'Статус',
        field: 'status'
      },
      {
        label: 'Сделано, шт',
        field: 'complited'
      },
      {
        label: 'Осталось, шт',
        field: 'remaining'
      },

      {
        label: 'Норма времени',
        field: 'standartTime'
      },
      {
        label: 'Дата исполнения',
        field: 'dataExecution'
      },
      {
        label: 'Исполнитель',
        field: 'executer'
      },
      {
        label: 'Отработано, н.ч.',
        field: 'worked'
      },
      {
        label: 'Следущая операция',
        field: 'nextOperation'
      }
    ]
  });

  const staticOrderIds = computed(() =>
    state.orderTypeEntity === OrderTypeEnum.buyer
      ? state.shipmentsIds
      : state.stockIds
  );

  watch(
    [() => state.searchString, () => state.shipmentsIds, () => state.stockIds],
    async () => {
      if (state.isCanWatch) {
        clearPagination(true);
        state.loader = true;
        await fetchOperations();
      }
    }
  );

  watch(
    [() => state.byParents, () => state.status, () => state.sortThColumns],
    async () => {
      if (state.isCanWatch) {
        clearPagination(true);
        state.loader = true;
        await fetchOperations();
      }
    },
    { deep: true }
  );

  watch(
    () => state.orderTypeEntity,
    async () => {
      try {
        state.isCanWatch = false;
        clearPagination(true);
        state.stockIds = [];
        state.shipmentsIds = [];
        state.loader = true;
        await fetchOperations();
      } finally {
        state.isCanWatch = true;
      }
    }
  );

  /**
   * Загружает текущую страницу операций металлообработки.
   */
  const fetchOperations = async (): Promise<any | null> => {
    // Скрываем предыдущую ошибку перед новой попыткой загрузки.
    state.isErrorFetch = false;

    try {
      let orderIds = [];

      if (state.orderTypeEntity === OrderTypeEnum.buyer) {
        orderIds = state.shipmentsIds;
      } else if (state.orderTypeEntity === OrderTypeEnum.sclad) {
        orderIds = state.stockIds;
      }

      let byOrder: IFiltersByByOrder | undefined;
      if (orderIds.length) {
        byOrder = {
          orderId: orderIds,
          customer: state.orderTypeEntity
        };
      }

      // функция запроса данных
      const func = async (): Promise<any | null> => {
        // Создаем отдельный signal для проверки отмены именно этого запроса.
        const currentSignal = createUpdateDataSignal();
        signal.value = currentSignal;

        try {
          // Запрашиваем текущую страницу операций металлообработки.
          const res = await fetchOperationPagination(
            {
              page: state.page,
              byParents: state.byParents,
              byOrder,
              searchString: state.searchString,
              operationId: toValue(typeOperationId),
              status: state.status[0] || MetalloworkingStatus.all,
              sort: state.sortThColumns.filter(
                sortColumn => sortColumn.sortDesc !== undefined
              )
            },
            currentSignal
          );

          // Не применяем результат отмененного предыдущим запуском запроса.
          if (currentSignal.aborted) return null;

          const newItems = res.rows.map(item => getOperationItems(item));
          // Первую страницу заменяем только после успешного ответа.
          state.items =
            state.page === 0 ? newItems : state.items.concat(newItems);
          state.itemsCount = res.count;

          return res;
        } catch (error) {
          // Отмененный запрос не считаем ошибкой загрузки данных.
          if (currentSignal.aborted) return null;

          // Сохраняем текущие строки и показываем встроенную ошибку таблицы.
          state.isErrorFetch = true;

          if (isClientError(error)) {
            showMessage('', error.message, 'e');
          }

          return null;
        } finally {
          // Снимаем loader независимо от результата запроса.
          state.loader = false;
        }
      };

      // если передан декоратор, то оборачиваем функию запрос в нее
      // в основном для loader
      if (options?.decorators?.fetch) {
        return await options.decorators.fetch(func)();
      }

      return await func();
    } catch {
      // Ошибку декоратора также отображаем в таблице без очистки строк.
      state.isErrorFetch = true;
      state.loader = false;
      return null;
    }
  };

  const paginationFetch = async (): Promise<void> => {
    if (state.loader || state.isPaginating) return;
    try {
      state.isPaginating = true;
      state.page = state.page + 1;
      const result = await fetchOperations();

      // Возвращаем страницу назад, если пагинация завершилась ошибкой.
      if (!result) state.page = Math.max(0, state.page - 1);
    } finally {
      state.isPaginating = false;
    }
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

  /**
   * Сбрасывает пагинацию и при необходимости сохраняет отображаемые строки.
   * @param preserveItems Нужно ли сохранить строки до успешного ответа.
   */
  const clearPagination = (preserveItems = false): void => {
    const func = () => {
      // Всегда возвращаем запрос на первую страницу.
      state.page = 0;
      // При смене фильтров сохраняем строки до успешного ответа.
      if (!preserveItems) state.items = [];
      metalloworkinStore.clearMetallworking();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const resetFilters = (): void => {
    state.isCanWatch = false;
    state.searchString = '';
    state.isCanWatch = true;
  };

  const getOperationItems = (
    item
  ): IMetalloworkingTableOperationItemExtenasion => {
    const [status, statusBadgesType] = getStatus(item);
    const count = moreMinusNum(item.kolvo_shipments - item.kolvo_create);

    return {
      id: item.id,
      shipmentId: item.shipment_id,
      attention: item.entity.attention,
      discontinued: item.entity.discontinued,
      isOrderedByStockOrder: item?.isOrderedByStockOrder,
      complited: item.current.countCreateMarks || 0,
      count: count,
      orderedByProduction: item.orderedByProduction,
      childrenCalculateNeedsTime: item.childrenCalculateNeedsTime,
      calculatedCreateTime: item.calculatedCreateTime,
      calculateNeedsTime: item.calculateNeedsTime,
      dataExecution: getDateExecuter(item),
      currentId: item.current.id,
      currentTypeId: item.current.tOperationId,
      dateShipment: getLocalDate(item?.shipment?.date_shipments, '-'),
      designation: item.entity.designation,
      executer: getUser(item),
      documents: item.entity?.documents || [],
      image: item.entity.ava_path || '',
      name: item.entity.name,
      descriptions: item.entity.description,
      operations: item?.entity?.techProcesses?.operations?.length || 0,
      operationsArr: item?.entity?.techProcesses?.operations || [],
      parametrs: item.entity.workpiece_characterization,
      remaining: leftToDoByMarks(item.current, item),
      standartTime: getStandartTime(item),
      status,
      detalId: item.detal_id,
      worked: getTimeFromMinute(
        workingForMarks(item.current, item.current.marks)
      ),
      material: item.entity?.mat_za_obj,
      workpiece: item.entity?.mat_za_obj?.name,
      prevOperation: item.before ? getShortOperation(item, item.before) : null,
      nextOperation: item.after ? getShortOperation(item, item.after) : null,
      statusBadgesType
    };
  };

  const getStandartTime = (item: ModelMetaloworkingByOperation): string => {
    if (!item.current) return getTimeFromMinute(0);

    const count = moreMinusNum(item.kolvo_shipments - item.kolvo_create);

    const totalTime = handleCalculateTime(item.current, count);

    return getTimeFromMinute(totalTime);
  };

  const getStatus = (
    item: ModelMetaloworkingByOperation
  ): [string, 'blue' | 'orange' | 'green'] => {
    const countCreateMarks = item.current.countCreateMarks || 0;

    if (countCreateMarks > 0) return ['Выполняется', 'blue'];

    return ['В очереди', 'orange'];
  };

  const getUser = (item: ModelMetaloworkingByOperation): string =>
    item?.current?.typeOperation?.users?.[0]?.login || '-';

  const getShortOperation = (
    item: ModelMetaloworkingByOperation & {
      isHasMaterial: boolean;
    },
    operation: ModelOperation & {
      planReadyDate?: string;
      calculateNeedsTime?: string;
    }
  ): IShortOperationItem => {
    const total = item.entity.production_ordered;
    let complited = 0;

    if (operation.marks) {
      for (const mark of operation.marks) {
        if (!mark.ban && !mark.brak)
          complited += mark.kol - mark.quantity_shipped;
      }
    }

    let isCorrectDate = true;
    if (operation.planReadyDate && operation.calculateNeedsTime) {
      isCorrectDate =
        new Date(operation.planReadyDate).getTime() >
        new Date(operation.calculateNeedsTime).getTime();
    }

    return {
      id: operation.id,
      typeOperationId: operation.tOperationId,
      name: operation.full_name,
      total,
      complited,
      idx: operation.idx,
      mainTime: operation.mainTime,
      executionTime: worksHors(operation, total - complited),
      isCorrectDate: isCorrectDate,
      dateExecute: operation.calculateNeedsTime,
      isHasMaterial: item.isHasMaterial
    };
  };

  const findMark = (
    operationId: number,
    marks: ModelMarks[]
  ): ModelMarks | null => {
    return marks.find(mark => mark.oper_id === operationId);
  };

  const getDateExecuter = (item: ModelMetaloworkingByOperation): string => {
    if (!item.current?.marks && !item.current?.marks.length) return '-';

    const mark = findMark(item.current.id, item.current.marks);
    if (!mark || !mark.date_build) return '-';

    return getLocalDate(mark.date_build, '-');
  };

  const unmountChangePrantData = (
    value: IParentItems | IParentItems[] | null
  ): void => {
    state.byParents = {
      cbedIds: [],
      detalIds: [],
      productIds: []
    };

    if (!value) {
      setPath();
      return;
    }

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

    setPath();
  };

  // Получение id выбранных заказов в фильтре заказа
  const unmountSelectOrderFilter = (ids: number[]): void => {
    switch (state.orderTypeEntity) {
      case OrderTypeEnum.buyer:
        state.shipmentsIds = ids;
        break;

      case OrderTypeEnum.sclad:
        state.stockIds = ids;
        break;
    }
    setPath();
  };
  // Смена типа в фильтре заказов
  const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
    state.orderTypeEntity = type;
    setPath();
  };

  const unmountSelectColumns = (
    columns: Set<keyof IMetalloworkingTableOperationItem>
  ): void => {
    state.selectedColumns = columns;
  };

  /**
   * Обновляет активные сортировки таблицы операций.
   * @param items - Список активных сортировок в порядке приоритета.
   */
  const unmountChangeSortTh = (
    items: ITableSortThItem<TMetalloworkingTableOperationSortField>[]
  ): void => {
    // Сохраняем сортировки в state, чтобы watcher перезагрузил первую страницу.
    state.sortThColumns = items;
  };

  const unmountPrint = (): void => {
    // Получаем все исппользуемые стили
    const styles = Array.from(
      document.querySelectorAll('link[rel="stylesheet"], style')
    )
      .map(node => node.outerHTML)
      .join('\n');

    printJS({
      printable: 'metalloworking-operation',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Сборка',

      style: `
      ${styles}

      @page {
          size: A4 landscape !important;
          margin: 10mm
        }

      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          position: static !important;
        }
        body {
          zoom: 0.65;
        }

        body .link {

          text-decoration:none !important;
        }

        .no-print{
          display: none !important;
        }
      }
    `
    });
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
    setPath();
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
      status:
        state.status[0] && state.status[0] !== MetalloworkingStatus.all
          ? state.status[0]
          : undefined,
      parentIds: parentIds.length ? JSON.stringify(parentIds) : undefined,
      ordersIds:
        state.orderTypeEntity === OrderTypeEnum.buyer
          ? state.shipmentsIds.length
            ? state.shipmentsIds.map(id => id.toString())
            : undefined
          : state.stockIds.length
            ? state.stockIds.map(id => id.toString())
            : undefined,
      orderType:
        state.shipmentsIds.length || state.stockIds.length
          ? state.orderTypeEntity
          : undefined
    };

    setQueries(query);
  };

  onMounted(() => {
    clearPagination();
  });

  onUnmounted(() => {
    clearPagination();
  });

  return {
    state,
    staticOrderIds,
    resetFilters,
    clearPagination,
    callPagination,
    fetchOperations,
    paginationFetch,
    unmountChangePrantData,
    unmountChangeTypeOrderFilter,
    unmountSelectOrderFilter,
    unmountSelectColumns,
    unmountChangeSortTh,
    unmountPrint,
    unmountSearch,
    setPath
  };
};

export default useMetalloworkingTableOperation;
