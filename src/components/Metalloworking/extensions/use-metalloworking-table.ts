import { IOptionWithHint } from '@/components/interface';
import {
  IMetalloworkingExtensionTableItem,
  IMetalloworkingTableItem,
  IMetalloworkingTableOptions
} from '@/components/Metalloworking/interfaces/interfaces';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import useExportTable from '@/UI/ExportTable/extensions/use-export-table';
import { showMessage } from '@/utils';
import { handleScroll } from '@/utils/pagination';
import numword from '@/utils/word/numword';
import {
  ModelMetaloworking,
  ModelTechProcess,
  moreMinusNum,
  OrderTypeEnum,
  precentWorksAsOperation,
  IFiltersByParents,
  EntityTypes,
  ExcelExportReportType,
  ModelDetal,
  tablesEnumConfig,
  ProductionPlanSortField,
  GetMetaloworkingPaginationDtoZodType
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { computed, reactive, watch } from 'vue';
import { printElementInPage } from '@/utils/print/print-element-in-page';
import {
  createJsonPrintTable,
  waitForPrintImages
} from '@/utils/print/create-json-print-table';
import { getTimeMinutes } from '@/utils/date/default-date';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { calculateTotalProductionTime } from '@/utils/date/operation-time';
import useTablesStore from '@/stores/tables';
import { ITableConfigItem } from '@/stores/interfaces/tables';
import { ITableSettingsItems } from '@/UI/Table/interface';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import { TOrderedCalculatedCreatedAndNeedTimeSortField } from '@/utils/interface/sorting';
import { isClientError } from '@pksep/reqi';
import useExcelExport from '@/extensions/excel-export/use-excel-export';
import useFilters from '@/extensions/filters/use-filter';
import parseInitialParentIds from '@/utils/filters/parse-initial-parent-ids';
import getInitialByParents from '@/utils/filters/get-initial-by-parents';
import useUsers from '@/api/users';

const useMetalloworkinTable = (options?: IMetalloworkingTableOptions) => {
  type MetalloworkingTableSourceItem = ModelMetaloworking & {
    startTime?: string | Date | null;
    workStartReadinessDelay?: number | null;
    calculatedStartTimeDelay?: number | null;
    calculateNeedsTime: string;
    calculatedCreateTime: string;
    precentCreated: string;
    production_operation_pos?: ModelDetal[];
    tech_process?: ModelTechProcess;
  };

  const metalWorkingStore = useMetalworkingStore();
  const tablesStore = useTablesStore();
  const { configTables, isSending } = storeToRefs(tablesStore);
  const { exportDisabledReason, isExporting, startExcelExport } =
    useExcelExport();
  const { setQueries } = useFilters();
  const { fetchGetUserById } = useUsers();

  /**
   * Преобразует query-значение исполнителя в строковый ключ фильтра.
   * @returns Ключ пользователя или пустую строку.
   */
  const getInitialUserId = (): string => {
    // В query может прийти массив, но фильтр исполнителя поддерживает один id.
    const rawUserId = Array.isArray(options?.filters?.userId)
      ? options?.filters?.userId[0]
      : options?.filters?.userId;

    // Пустой query не должен включать фильтр исполнителя.
    return rawUserId ? String(rawUserId) : '';
  };

  const initialUserId = getInitialUserId();
  const initialParentIds = parseInitialParentIds(
    options?.filters?.parentIds || ''
  );

  const {
    isOpen: isOpenSelectTablePrint,
    handleClose: handleCloseSelectTablePrint,
    handleOpen: handleOpenSelectTablePrint
  } = useExportTable();

  const {
    isOpen: isOpenSelectTableExcel,
    handleClose: handleCloseSelectTableExcel,
    handleOpen: handleOpenSelectTableExcel
  } = useExportTable();

  const {
    isOpen: isOpenSelectTableVisible,
    handleClose: handleCloseSelectTableVisible,
    handleOpen: handleOpenSelectTableVisible
  } = useExportTable();

  const { getMetaloworkings, getMetaloworkingsCount } =
    storeToRefs(metalWorkingStore);
  const defaultExportColumns: ITableSettingsItems<tablesEnumConfig>[] = [
    {
      label: '№',
      field: tablesEnumConfig.number,
      position: 0
    },
    {
      label: 'Изображение',
      field: tablesEnumConfig.image,
      position: 1
    },
    {
      label: 'Обозначение',
      field: tablesEnumConfig.designation,
      position: 2
    },
    {
      label: 'Наименование',
      field: tablesEnumConfig.name,
      position: 3
    },

    {
      label: 'Начало работ',
      field: tablesEnumConfig.startTime,
      position: 4
    },

    {
      label: 'Просрочка готовности начала работ, ч',
      field: tablesEnumConfig.workStartReadinessDelay,
      position: 5
    },
    {
      label: 'Просрочка расчётного начала работ, ч',
      field: tablesEnumConfig.calculatedStartTimeDelay,
      position: 5
    },

    {
      label: 'Требуемое время готовности',
      field: tablesEnumConfig.calculatedCreateTime,
      position: 5
    },
    {
      label: 'Расчётная дата изготовления',
      field: tablesEnumConfig.calculateNeedsTime,
      position: 6
    },

    {
      label: 'Просрочка изготовления, ч',
      field: tablesEnumConfig.productionDelay,
      position: 7
    },

    {
      label: 'Заказано по ПЗ',
      field: tablesEnumConfig.orderedByProduction,
      position: 8
    },

    {
      label: 'Заказано на складе',
      field: tablesEnumConfig.ordered,
      position: 9
    },

    {
      label: 'Параметры заготовки',
      field: tablesEnumConfig.workpieceParameters,
      position: 10
    },
    {
      label: 'Материал',
      field: tablesEnumConfig.material,
      position: 11
    },

    {
      label: 'Время на изготовление, ч/мин',
      field: tablesEnumConfig.timeToProduction,
      position: 14
    },
    {
      label: 'Отходы (стружка), кг',
      field: tablesEnumConfig.waste,
      position: 15
    }
  ].map((column, index) => ({ ...column, position: index }));

  /**
   * Создает независимую копию дефолтных колонок экспорта.
   * @returns Колонки в базовом порядке.
   */
  const cloneDefaultExportColumns =
    (): ITableSettingsItems<tablesEnumConfig>[] => {
      // Копия нужна, чтобы state не мутировал общий дефолтный массив.
      return defaultExportColumns.map(column => ({ ...column }));
    };

  const state = reactive<{
    isScrolling: boolean;
    optionsSelectColumn: ITableSettingsItems<tablesEnumConfig>[];
    items: IMetalloworkingExtensionTableItem[];
    page: number;
    shipmentsIds: number[] | null;
    childrenByProductionTaskIds: number[];
    stockIds: number[];
    searchString: string;
    selectColumns: Set<tablesEnumConfig>;
    typeEntity: OrderTypeEnum;
    isCanWatch: boolean;
    usersOptions: IOptionWithHint[];
    isLoading: boolean;
    isErrorFetch: boolean;
    isPaginating: boolean;
    usersId: string[];
    byParents: IFiltersByParents;
    sortThColumns: ITableSortThItem<TOrderedCalculatedCreatedAndNeedTimeSortField>[];
  }>({
    isScrolling: false,
    isLoading: false,
    isErrorFetch: false,
    isPaginating: false,
    items: [],
    page: 0,
    childrenByProductionTaskIds: [],
    shipmentsIds:
      options?.filters?.orderType === OrderTypeEnum.buyer
        ? options?.filters?.ordersIds || []
        : [],
    stockIds:
      options?.filters?.orderType === OrderTypeEnum.sclad
        ? options?.filters?.ordersIds || []
        : [],
    searchString: options?.filters?.q || '',
    typeEntity: options?.filters?.orderType || OrderTypeEnum.buyer,
    selectColumns: new Set(),
    optionsSelectColumn: cloneDefaultExportColumns(),
    isCanWatch: true,
    usersOptions: [],
    usersId: initialUserId ? [initialUserId] : [],
    byParents: getInitialByParents(options?.filters?.parentIds || ''),
    sortThColumns: [
      {
        sortField: ProductionPlanSortField.calculateNeedsTime,
        sortDesc: undefined
      },
      {
        sortField: ProductionPlanSortField.calculatedCreateTime,
        sortDesc: false
      },

      {
        sortField: ProductionPlanSortField.orderedByProduction,
        sortDesc: undefined
      },

      {
        sortField: ProductionPlanSortField.productionDelay,
        sortDesc: undefined
      },
      {
        sortField: ProductionPlanSortField.calculatedStartTimeDelay,
        sortDesc: undefined
      }
    ]
  });

  // Используется для первой инициализации фильтра заказов из сохраненных query-параметров.
  const staticOrderIds = options?.filters?.ordersIds || [];

  /**
   * Возвращает конфиг таблицы металлообработки.
   * @returns Конфиг таблицы из store или пустой массив.
   */
  const getMetalloworkingConfig = (): ITableConfigItem[] => {
    // Конфиг может быть еще не загружен, поэтому используем пустой массив.
    return (configTables.value?.metalworking ?? []) as ITableConfigItem[];
  };

  /**
   * Сортирует конфиг таблицы по сохраненной позиции.
   * @param config - Конфиг таблицы.
   * @returns Отсортированный конфиг.
   */
  const sortTableConfigByPosition = (
    config: ITableConfigItem[]
  ): ITableConfigItem[] => {
    // Индекс нужен как fallback для старого конфига без поля position.
    return config
      .map((item, index) => ({
        item,
        position: item.position ?? index
      }))
      .sort((firstItem, secondItem) => {
        // position является источником пользовательского порядка.
        return firstItem.position - secondItem.position;
      })
      .map(({ item }) => item);
  };

  /**
   * Создает список колонок настроек в порядке сохраненного конфига.
   * @param config - Конфиг таблицы.
   * @returns Колонки для TableSettings.
   */
  const createOptionsSelectColumnByConfig = (
    config: ITableConfigItem[]
  ): ITableSettingsItems<tablesEnumConfig>[] => {
    // Дефолтные колонки остаются источником label и дополнительных настроек.
    const columnsByField = new Map(
      cloneDefaultExportColumns().map(column => [column.field, column])
    );

    // Использованные поля нужны, чтобы новые дефолтные колонки не дублировались.
    const usedFields = new Set<tablesEnumConfig>();

    const configColumns = sortTableConfigByPosition(config).flatMap(
      (configItem, index) => {
        // Берем описание колонки из дефолтного списка.
        const column = columnsByField.get(configItem.columnName);

        if (!column) {
          // Неизвестные старые поля игнорируем.
          return [];
        }

        // Запоминаем обработанное поле.
        usedFields.add(configItem.columnName);

        return [
          {
            ...column,
            position: configItem.position ?? index
          }
        ];
      }
    );

    const missedColumns = cloneDefaultExportColumns().filter(column => {
      // Колонки без field не участвуют в конфиге.
      if (column.field === undefined) return true;

      // Добавляем только новые поля, которых еще нет в сохраненном конфиге.
      return !usedFields.has(column.field);
    });

    // Новую дату ставим непосредственно перед просрочкой и в старом конфиге.
    const orderedColumns = [...configColumns, ...missedColumns];
    const startTimeIndex = orderedColumns.findIndex(
      column => column.field === tablesEnumConfig.startTime
    );
    const [startTimeColumn] = orderedColumns.splice(startTimeIndex, 1);
    const delayIndex = orderedColumns.findIndex(
      column => column.field === tablesEnumConfig.calculatedStartTimeDelay
    );
    orderedColumns.splice(
      delayIndex < 0 ? orderedColumns.length : delayIndex,
      0,
      startTimeColumn
    );

    // Нормализуем position по итоговому порядку.
    return orderedColumns.map((column, index) => ({
      ...column,
      position: index
    }));
  };

  /**
   * Синхронизирует колонки настроек с текущим конфигом таблицы.
   * @param config - Конфиг таблицы.
   */
  const syncOptionsSelectColumnByConfig = (
    config: ITableConfigItem[] = getMetalloworkingConfig()
  ): void => {
    // При отсутствии конфига используем дефолтный порядок колонок.
    state.optionsSelectColumn =
      config.length > 0
        ? createOptionsSelectColumnByConfig(config)
        : cloneDefaultExportColumns();
  };

  const sortedColumns = computed<ITableConfigItem[]>(() => {
    // Таблица и настройки используют одинаковый порядок из configTable.
    return sortTableConfigByPosition(getMetalloworkingConfig());
  });

  const visibleColumns = computed<tablesEnumConfig[]>(() => {
    // Пока конфиг не загружен, используем дефолтный набор колонок.
    if (sortedColumns.value.length === 0) {
      return cloneDefaultExportColumns().flatMap(column =>
        column.field === undefined ? [] : [column.field]
      );
    }

    // Отображаем только включенные пользователем колонки.
    const columns = sortedColumns.value
      .filter(item => item.isShow)
      .map(item => item.columnName);
    // Отсутствующая в старых настройках колонка первой операции видна по умолчанию.
    if (
      !sortedColumns.value.some(
        item => item.columnName === tablesEnumConfig.workStartReadinessDelay
      )
    ) {
      columns.splice(
        Math.max(columns.indexOf(tablesEnumConfig.calculatedStartTimeDelay), 0),
        0,
        tablesEnumConfig.workStartReadinessDelay
      );
    }
    // Новую колонку показываем и со старым конфигом; явное скрытие сохраняем.
    if (
      !sortedColumns.value.some(
        item => item.columnName === tablesEnumConfig.calculatedStartTimeDelay
      )
    ) {
      const nameIndex = columns.indexOf(tablesEnumConfig.name);
      columns.splice(
        nameIndex < 0 ? columns.length : nameIndex + 1,
        0,
        tablesEnumConfig.calculatedStartTimeDelay
      );
    }

    // Новая дата видна со старым конфигом, если пользователь её ещё не настраивал.
    if (
      !sortedColumns.value.some(
        item => item.columnName === tablesEnumConfig.startTime
      )
    ) {
      const delayIndex = columns.indexOf(
        tablesEnumConfig.calculatedStartTimeDelay
      );
      columns.splice(
        delayIndex < 0 ? columns.length : delayIndex,
        0,
        tablesEnumConfig.startTime
      );
    }

    // Для сохранённой даты применяем тот же порядок, что и в настройках.
    const startTimeIndex = columns.indexOf(tablesEnumConfig.startTime);
    if (startTimeIndex >= 0) {
      const [startTimeColumn] = columns.splice(startTimeIndex, 1);
      const delayIndex = columns.indexOf(
        tablesEnumConfig.calculatedStartTimeDelay
      );
      columns.splice(
        delayIndex < 0 ? columns.length : delayIndex,
        0,
        startTimeColumn
      );
    }

    return columns;
  });

  watch(
    visibleColumns,
    async () => {
      const checkedColumns: [tablesEnumConfig, ProductionPlanSortField][] = [
        [
          tablesEnumConfig.calculateNeedsTime,
          ProductionPlanSortField.calculateNeedsTime
        ],
        [
          tablesEnumConfig.calculatedCreateTime,
          ProductionPlanSortField.calculatedCreateTime
        ],
        [
          tablesEnumConfig.orderedByProduction,
          ProductionPlanSortField.orderedByProduction
        ],
        [
          tablesEnumConfig.productionDelay,
          ProductionPlanSortField.productionDelay
        ],
        [
          tablesEnumConfig.calculatedStartTimeDelay,
          ProductionPlanSortField.calculatedStartTimeDelay
        ]
      ];

      let changes = 0;
      for (const [column, sortType] of checkedColumns) {
        if (!visibleColumns.value.includes(column)) {
          const sortItem = state.sortThColumns.find(
            item => item.sortField === sortType
          );

          if (sortItem && sortItem.sortDesc !== undefined) {
            sortItem.sortDesc = undefined;
            changes += 1;
          }
        }
      }

      if (changes === 0) return;

      clearPagination();
      state.isCanWatch = false;
      state.shipmentsIds = [];
      state.stockIds = [];
      state.isLoading = true;
      await fetchOrderPagination();
      state.isCanWatch = true;
    },
    {
      deep: true
    }
  );

  watch(
    () => configTables.value?.metalworking,
    config => {
      // При загрузке или изменении конфига обновляем порядок TableSettings.
      syncOptionsSelectColumnByConfig((config ?? []) as ITableConfigItem[]);
    },
    {
      deep: true,
      immediate: true
    }
  );

  const printedOptionsColumn = computed(() => {
    return state.optionsSelectColumn.filter(item =>
      visibleColumns.value.includes(item.field)
    );
  });

  const unmountUpdateByDetalId = async (detalId: number): Promise<void> => {
    const item = state.items.find(item => item.entityId === detalId);

    const newMetalloworking =
      await metalWorkingStore.fetchMetalloworkingByDetalIdLight(detalId);

    const newItemWithAdditionalData: MetalloworkingTableSourceItem = {
      ...newMetalloworking,
      precentCreated: String(precentWorksAsOperation(newMetalloworking)),
      tech_process: newMetalloworking.detal.techProcesses
    } as MetalloworkingTableSourceItem;

    const formtedItem = getMetalloworkingExtensionTableItem(
      newItemWithAdditionalData
    );

    Object.assign(item, formtedItem);
  };

  /**
   * Создает query-представление фильтра родительских объектов.
   * @returns Список выбранных объектов для сохранения в URL.
   */
  const getParentIdsQuery = (): IParentItems[] => {
    // Собираем цеховые сборки из внутренней DTO-структуры фильтра.
    const cbedIds = state.byParents.cbedIds.map(id => ({
      id,
      type: EntityTypes.cbed as EntityTypes
    }));

    // Собираем изделия из внутренней DTO-структуры фильтра.
    const productIds = state.byParents.productIds.map(id => ({
      id,
      type: EntityTypes.product as EntityTypes
    }));

    // Собираем детали из внутренней DTO-структуры фильтра.
    const detalIds = state.byParents.detalIds.map(id => ({
      id,
      type: EntityTypes.detal as EntityTypes
    }));

    // Возвращаем единый формат, который понимает ParentFilter.
    return [...cbedIds, ...productIds, ...detalIds];
  };

  /**
   * Сохраняет активные фильтры металлообработки в query-параметры URL.
   */
  const setPath = (): void => {
    // Выбранные заказы зависят от текущего типа фильтра заказов.
    const ordersIds =
      state.typeEntity === OrderTypeEnum.buyer
        ? state.shipmentsIds || []
        : state.stockIds;

    // Родительские объекты храним JSON-строкой, как в связанных таблицах.
    const parentIds = getParentIdsQuery();

    // Query содержит только непустые фильтры, чтобы URL очищался при сбросе.
    setQueries({
      q: state.searchString || undefined,
      parentIds: parentIds.length ? JSON.stringify(parentIds) : undefined,
      ordersIds: ordersIds.length
        ? ordersIds.map(order => order.toString())
        : undefined,
      orderType: ordersIds.length ? state.typeEntity : undefined,
      userId: state.usersId[0] || undefined
    });
  };

  /**
   * Загружает подпись исполнителя для восстановленного из URL фильтра.
   */
  const fetchInitialUserOption = async (): Promise<void> => {
    // Без сохраненного userId нечего восстанавливать.
    if (!initialUserId) return;

    try {
      // Запрашиваем пользователя существующей API-точкой, чтобы показать login/initial.
      const user = await fetchGetUserById({
        id: Number(initialUserId),
        attributes: ['id', 'login', 'initial'],
        includes: []
      });

      // Формируем option в контракте YBaseFilter.
      state.usersOptions = [
        {
          hint: user.initial,
          key: String(user.id),
          value: user.login
        }
      ];
    } catch (error) {
      // Если подпись не загрузилась, сам фильтр по id всё равно остается активным.
      if (isClientError(error)) {
        showMessage('', error.message, 'e');
      }
    }
  };

  watch(
    [
      () => state.searchString,
      () => state.stockIds,
      () => state.shipmentsIds,
      () => state.usersId,
      () => state.byParents,
      () => state.sortThColumns
    ],
    async () => {
      setPath();

      if (!state.isCanWatch) return;
      clearPagination();
      state.isLoading = true;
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
      state.isLoading = true;
      setPath();
      await fetchOrderPagination();
      state.isCanWatch = true;
    }
  );

  /**
   * Возвращает один набор фильтров для таблицы и полного Excel-экспорта.
   */
  const getMetalloworkingFilters = (): Omit<
    GetMetaloworkingPaginationDtoZodType,
    'page'
  > => {
    const orderIds: number[] =
      state.typeEntity === OrderTypeEnum.buyer
        ? state.shipmentsIds || []
        : state.typeEntity === OrderTypeEnum.sclad
          ? state.stockIds
          : [];
    const byOrder = orderIds.length
      ? {
          orderId: orderIds,
          customer: state.typeEntity as OrderTypeEnum
        }
      : undefined;

    return {
      isBan: false,
      childrenByProductionTaskIds: state.childrenByProductionTaskIds,
      byParents: state.byParents,
      byOrder,
      searchString: String(state.searchString),
      responsibleUserId: state.usersId[0] ? Number(state.usersId[0]) : null,
      sort: state.sortThColumns.filter(item => item.sortDesc !== undefined),
      isDiscontinued: false
    };
  };

  const fetchOrderPagination = async (): Promise<any | null> => {
    try {
      state.isErrorFetch = false;
      const func = async (): Promise<any | null> => {
        // Первая страница и полная перезагрузка должны показывать skeleton таблицы.
        if (state.page === 0 && !state.isPaginating) {
          state.isLoading = true;
        }

        const res = await metalWorkingStore.fetchMetaloworkingPagination({
          ...getMetalloworkingFilters(),
          page: state.page
        });

        state.items = getMetalloworkingExtensionTableItems(
          getMetaloworkings.value
        );

        return res;
      };

      if (options?.decorators?.fetch) {
        const res = await options.decorators.fetch(func)();

        return res;
      }

      return await func();
    } catch (error) {
      state.isErrorFetch = true;

      if (isClientError(error)) {
        showMessage('', error.message, 'e');
      }

      return null;
    } finally {
      state.isLoading = false;
      state.isPaginating = false;
    }
  };

  const paginationFetch = async (): Promise<void> => {
    if (getMetaloworkings.value.length) {
      state.page += 1;
      state.isPaginating = true;

      await fetchOrderPagination();
    }
  };

  const clearPagination = (): void => {
    const func = (): void => {
      state.page = 0;
      metalWorkingStore.clearMetallworking();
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
      itemsCount: getMetaloworkingsCount.value,
      itemsLength: getMetaloworkings.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const getMetalloworkingExtensionTableItems = (
    items: MetalloworkingTableSourceItem[]
  ): IMetalloworkingExtensionTableItem[] =>
    items.map(item => getMetalloworkingExtensionTableItem(item));

  const getMetalloworkingExtensionTableItem = (
    item: MetalloworkingTableSourceItem
  ): IMetalloworkingExtensionTableItem => {
    const orderedByProduction =
      item?.production_operation_pos?.reduce(
        (sum: number, item: ModelDetal) => sum + item.quantity,
        0
      ) ?? 0;

    const ordered = moreMinusNum(item?.kolvo_shipments - item?.kolvo_create);

    const totalTime = calculateTotalProductionTime(
      item.tech_process?.operations,
      ordered
    );

    const wasteFormated = item.detal?.workpiece_characterization?.trash
      ? Number(item.detal?.workpiece_characterization?.trash) || 0
      : 0;

    const waste = Number((wasteFormated * ordered).toFixed(3));

    const material =
      item.detal && item.detal.mat_za_obj
        ? item.detal.mat_za_obj.name
        : 'Нет заготовки';

    const workpieceParameters = item.detal?.workpiece_characterization;

    return {
      material,
      timeToProduction: getTimeMinutes(totalTime),
      waste,
      attention: item.detal?.attention || false,
      discontinued: item?.detal?.discontinued || false,
      isOrderedByStockOrder: item?.isOrderedByStockOrder,
      shipment: item?.shipment,
      workpieceParameters: workpieceParameters,
      productionDelay: item?.productionDelay || 0,
      startTime: item?.startTime ?? null,
      workStartReadinessDelay: item.workStartReadinessDelay ?? null,
      calculatedStartTimeDelay: item.calculatedStartTimeDelay ?? null,
      operations: item?.tech_process?.operations?.length || 0,
      designation: item?.detal?.designation || '-',
      name: item?.detal?.name || '-',
      entityId: item?.detal_id,
      id: item?.id,
      description: item.detal?.description || '',
      documents: item?.detal?.documents || [],
      image: item?.detal?.ava_path || '',
      ordered,
      orderedByProduction,
      readness: Number(item?.precentCreated),
      calculatedCreateTime: item.calculatedCreateTime,
      calculateNeedsTime: item.calculateNeedsTime,
      operationsArr: item?.detal?.techProcesses?.operations
    };
  };

  const unmountSelectColumn = (cols: Set<tablesEnumConfig>): void => {
    state.selectColumns = cols;
  };

  const unmountSearch = (value: string): void => {
    state.searchString = String(value);
  };

  const unmountCloseSelectTablePrint = (): void => {
    state.selectColumns.clear();
    handleCloseSelectTablePrint();
  };

  const unmountCloseSelectTableExcel = (): void => {
    state.selectColumns.clear();
    handleCloseSelectTableExcel();
  };

  const unmountCloseSelectTableVisible = (): void => {
    state.selectColumns.clear();
    handleCloseSelectTableVisible();
  };

  const unmountChangeSortTh = (
    items: ITableSortThItem<TOrderedCalculatedCreatedAndNeedTimeSortField>[]
  ): void => {
    state.sortThColumns = items;
  };

  const unmountOpenSelectTableVisible = (): void => {
    // Перед открытием сбрасываем прошлый выбор, чтобы настройки отражали конфиг.
    state.selectColumns = new Set();

    visibleColumns.value.forEach(item => {
      // Выбираем только колонки, которые есть в текущем списке настроек.
      const existingColumn = state.optionsSelectColumn.map(item => item.field);

      if (existingColumn.includes(item)) {
        state.selectColumns.add(item);
      }
    });

    handleOpenSelectTableVisible();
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
    const func = async (): Promise<void> => {
      const promises = [];

      for (const id of metalloworkingIds) {
        const func = async (): Promise<number> => {
          const res = await metalWorkingStore.fetchMetalloworkingDelete(id);

          return res.id;
        };

        promises.push(func());
      }

      const res = await Promise.allSettled(promises);

      for (const response of res) {
        if (response.status === 'fulfilled') {
          state.items = state.items.filter(item => item.id !== response.value);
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
      await options.decorators.archive(func)();
    }

    await func();
  };

  /**
   * Передаёт текущую выборку металлообработки в общую очередь Excel-экспорта.
   */
  const handleExcelExport = async (): Promise<void> => {
    const isQueued = await startExcelExport({
      reportType: ExcelExportReportType.metalloworkingList,
      columns: Array.from(state.selectColumns),
      filters: getMetalloworkingFilters()
    });

    if (isQueued) unmountCloseSelectTableExcel();
  };

  /**
   * Печатает прежние строки и столбцы МО напрямую из текущего окна.
   */
  const handlePrint = async (): Promise<void> => {
    if (!state.selectColumns.size) return;

    let items: Partial<IMetalloworkingTableItem>[] = state.items;

    if (state.selectColumns.has(tablesEnumConfig.number)) {
      items = items.map((item, index) => ({
        ...item,
        number: index + 1
      }));
    }

    if (state.selectColumns.has(tablesEnumConfig.startTime)) {
      // В печати дата имеет тот же вид, что и в ячейке таблицы.
      items = items.map(item => ({
        ...item,
        startTime: getLocalDateAndTime(item.startTime || undefined, true)
      }));
    }

    const availableColumns = state.optionsSelectColumn.filter(column =>
      state.selectColumns.has(column.field)
    );

    const printable = createJsonPrintTable({
      rows: items,
      columns: availableColumns.flatMap(column =>
        column.field === undefined
          ? []
          : [
              {
                field: column.field,
                displayName: column.label,
                image: column.field === tablesEnumConfig.image
              }
            ]
      )
    });

    // Без изображений печать запускается сразу, с ними — после ограниченной подготовки.
    if (state.selectColumns.has(tablesEnumConfig.image)) {
      await waitForPrintImages(printable);
    }

    printElementInPage({
      printable,
      documentTitle: 'Металлобработка',
      style: '@page { size: landscape; margin: 10mm; }',
      onPrintDialogClose: (): void => unmountCloseSelectTablePrint(),
      onUnsupported: (): void => {
        showMessage(
          'Печать недоступна',
          'Откройте страницу в Chrome или Edge: встроенный браузер не открыл окно печати.',
          'e'
        );
      },
      onError: (): void => {
        showMessage(
          '',
          'Не удалось открыть окно печати. Попробуйте ещё раз.',
          'e'
        );
      }
    });
  };

  const handleSaveConfig = async (
    results: ITableSettingsItems<tablesEnumConfig>[] = state.optionsSelectColumn
  ): Promise<void> => {
    const items: ITableConfigItem[] = [];

    results.forEach(item => {
      // Колонки без field не сохраняются в пользовательский configTable.
      if (item.field === undefined) return;

      items.push({
        columnName: item.field,
        isShow: state.selectColumns.has(item.field),
        position: item.position
      });
    });

    await tablesStore.setConfigTable('metalworking', items);

    syncOptionsSelectColumnByConfig(items);

    unmountCloseSelectTableVisible();
  };

  return {
    state,
    initialParentIds,
    staticOrderIds,
    isOpenSelectTablePrint,
    unmountSelectColumn,
    unmountCloseSelectTablePrint,
    unmountSearch,
    unmountUpdateByDetalId,
    handleOpenSelectTablePrint,
    isOpenSelectTableExcel,
    unmountCloseSelectTableExcel,
    handleOpenSelectTableExcel,
    unmountChangePrantData,
    callPagination,
    clearPagination,
    fetchOrderPagination,
    paginationFetch,
    unmountArchive,
    handleExcelExport,
    handlePrint,
    unmountCloseSelectTableVisible,
    isOpenSelectTableVisible,
    unmountOpenSelectTableVisible,
    handleSaveConfig,
    printedOptionsColumn,
    visibleColumns,
    isSending,
    exportDisabledReason,
    isExporting,
    unmountChangeSortTh,
    fetchInitialUserOption
  };
};

export default useMetalloworkinTable;
