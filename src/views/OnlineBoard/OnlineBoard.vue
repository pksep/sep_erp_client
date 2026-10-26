<template>
  <BasePage
    id="online-tablo"
    class="main"
    data-testid="OnlineBoard-main"
    data-tour-id="OnlineBoard-Main"
    @unmount-support="startTour"
  >
    <template #title>Онлайн табло</template>
    <div class="header-block">
      <BoardFilters
        v-model:settings="isOpen"
        data-testid="OnlineBoard-boardFilters"
        :initial-filters="initialFilters"
        :is-disabled="isDisabledFilter"
        :tooltip-text-date="tooltipForCalendar"
        :type="OnlineBoardEnum.onlineBoard"
        :working-type="state.workingType"
        @unmount="handleFilters"
      />
    </div>

    <div class="online-tablo__excel-layout">
      <div class="online-tablo__row">
        <div class="content-block">
          <YSwitch
            class="switch"
            data-tour-id="OnlineBoard-Switch"
            theme="contrast"
            :default-value="state.switchDefaulValue"
            :disabled="isDisabledFilter"
            :items="types"
            @change="filterTypeWorkers"
          />
          <OperationTable
            ref="excelTable"
            class="online-board__table"
            data-testid="OnlineBoard-operationTable"
            data-tour-id="OnlineBoard-Table"
            :is-error-fetch="state.isErrorFetch"
            :is-loading="state.isLoading"
            :is-paginating="state.isPaginating"
            :items="state.items"
            :page="state.page"
            :search-string="state.searchString"
            :selected-columns="
              isOpen ? state.selectedColumns : selectedExcelColumns
            "
            :sort-arr="visibleColumns"
            :total-remaining-time="state.totalRemainingTime"
            :total-time="state.totalTime"
            :total-time-per-item="state.totalTimePerItem"
            :type-operation-ids="state.filters?.typeOperationIds"
            :working-type="state.workingType"
            @unmount-change-operations="unmountChangeOperations"
            @unmount-pagination="handlePaginate"
            @unmount-refresh="unmountRefresh"
            @unmount-search="handleSearch"
            @unmount-sort="unmountChangeSortTh"
          />
        </div>

        <ShiftTransition>
          <TableSettings
            v-if="isOpen"
            class="online-tablo__select"
            :check-columns="state.selectedColumns"
            :columns="state.exportColumns"
            :disabled-action="isSending"
            @unmount-cancel="handleCloseSelectColumns"
            @unmount-save="handleSaveConfig"
            @unmount-select="unmountSelectColumn"
          >
            <template #description>
              Укажите какие столбцы будут отображаться в таблице
            </template>
          </TableSettings>
        </ShiftTransition>
      </div>

      <div class="action-buttons no-print" data-testid="OnlineBoard-btnControl">
        <HtmlTablePrintControl
          button-size="small"
          data-testid="OnlineBoard-PrintButton"
          data-tour-id="OnlineBoard-PrintButton"
          print-target="#online-tablo"
          side-panel-target=".content-block"
          :column-definitions="excelTable?.excelColumnDefinitions ?? {}"
          :disabled="isOpen || state.isLoading || state.isErrorFetch"
          :print-action="printPage"
          :selection-key="`views/OnlineBoard/OnlineBoard:print:${state.workingType}`"
        />

        <TableExcelExportControl
          ref="excelExport"
          data-testid="OnlineBoard-ExcelExport"
          data-tour-id="OnlineBoard-ExcelExport"
          disabled-reason="Дождитесь загрузки таблицы и закройте настройки видимости"
          side-panel-target=".content-block"
          side-panel
          :column-definitions="excelTable?.excelColumnDefinitions ?? {}"
          :create-request="createExcelExportRequest"
          :disabled="isOpen || state.isLoading || state.isErrorFetch"
          :selection-key="`views/OnlineBoard/OnlineBoard:excel:${state.workingType}`"
          @selection-change="
            selectedExcelColumns = $event as Set<tablesEnumConfig>
          "
        />
      </div>
    </div>
  </BasePage>
</template>

<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import { ref, useTemplateRef } from 'vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  CreateOnlineBoardExcelExportSchema,
  ExcelExportReportType,
  type CreateOnlineBoardExcelExport
} from '@pksep/zod-shared';
import {
  computed,
  nextTick,
  reactive,
  onMounted,
  watch,
  onUnmounted
} from 'vue';
import { printTableSafely } from '@/utils/print/print-html-safely';
import OperationTable from '@/components/OnlineBoard/OperationTable.vue';
import {
  ModelOperation,
  ProductionPlanSortField,
  StockOrderType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import { OnlineBoardEnum } from '@/utils/enums';
import { IFilterObject } from '@/components/OnlineBoard/interfaces/interface';
import BasePage from '@/components/BasePage/BasePage.vue';
import BoardFilters from '@/components/OnlineBoard/BoardFilters.vue';
import useSwitch from '@/extensions/use-switch';
import { ISwitchEmitItem, ISwtichItem } from '@/extensions/interface/interface';
import { getTimeForRequest } from '@/utils/date/default-date';
import {
  onlineBoardColumnTourSelectors,
  onlineBoardFooterTourSelectors,
  onlineBoardHeaderServiceTourSelectors,
  onlineBoardSearchTourSelector,
  onlineBoardTour
} from '@/views/OnlineBoard/online-board.tour';
import useExportTable from '@/UI/ExportTable/extensions/use-export-table';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import { ITableConfigItem } from '@/stores/interfaces/tables';
import { handleScroll } from '@/utils/pagination';
import useFilters from '@/extensions/filters/use-filter';
import {
  buildOnlineBoardQueries,
  IOnlineBoardQueryProps,
  parseOnlineBoardFilters
} from '@/views/OnlineBoard/query';
import { ITableSettingsItems } from '@/UI/Table/interface';
import TableSettings from '@/UI/Table/TableSettings.vue';
import { createOrderedTour } from '@/extensions/tour/create-ordered-tour';
import { useTour } from '@/extensions/use-tour';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import useProductionTask from '@/api/production-task';
import useSignal from '@/extensions/use-signal';
import { isAbortError } from '@/utils';

const { fetchOnlineBoard } = useProductionTask();
const tableStore = useTablesStore();
const { configTables, isSending } = storeToRefs(tableStore);

const { isOpen, handleOpen, handleClose } = useExportTable();
const { setQueries } = useFilters();
const { signal, createUpdateDataSignal } = useSignal();

const swtichItems: ISwtichItem<StockOrderType>[] = [
  {
    label: 'Металлообработка',
    value: StockOrderType.metall
  },
  {
    label: 'Сборка',
    value: StockOrderType.ass
  }
];

const { types, handleSwitch } = useSwitch(swtichItems);

const props = withDefaults(
  defineProps<{
    orderType?: StockOrderType;
    q?: string;
    rangeStart?: string;
    rangeEnd?: string;
    typeOperationIds?: string | string[];
    employeIds?: string | string[];
    parentIds?: string;
    ordersIds?: string | string[];
    orderFilterType?: string;
    childrenByProductionTaskIds?: string | string[];
    userIdByProductionTask?: string;
    isReadnessToComplectation?: string;
  }>(),
  {
    orderType: StockOrderType.metall
  }
);

const initialFilters = parseOnlineBoardFilters(
  props as unknown as IOnlineBoardQueryProps
);

/**
 * Создает дефолтные настройки колонок для текущего типа работ.
 * @param workingType - Текущий тип работ онлайн-доски.
 * @returns Колонки настроек таблицы в базовом порядке.
 */
const createDefaultExportColumns = (
  workingType: StockOrderType
): ITableSettingsItems<tablesEnumConfig>[] => {
  const items: ITableSettingsItems<tablesEnumConfig>[] = [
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
      label: 'Требуемое время готовности',
      field: tablesEnumConfig.calculatedCreateTime,
      position: 4
    },

    {
      label: 'Расчетная дата изготовления',
      field: tablesEnumConfig.calculateNeedsTime,
      position: 8
    },

    {
      label: 'Дата требуемой готовности склада',
      field: tablesEnumConfig.warehouseReadinessDate,
      position: 9
    },

    {
      label: 'Заказано по ПЗ',
      field: tablesEnumConfig.deficitByProductionTask,
      position: 10
    },

    {
      label: 'Заказано на производстве',
      field: tablesEnumConfig.ordered,
      position: 11
    },

    {
      label: 'Просрочка изготовления, ч',
      field: tablesEnumConfig.productionDelay,
      position: 12
    },

    {
      label: 'Начало работ',
      field: tablesEnumConfig.startTime,
      position: 14
    },
    {
      label: 'Просрочка готовности начала работ, ч',
      field: tablesEnumConfig.workStartReadinessDelay,
      position: 15
    },
    {
      label: 'Просрочка расчётного начала работ, ч',
      field: tablesEnumConfig.calculatedStartTimeDelay,
      position: 15
    },

    {
      label: 'Операции',
      field: tablesEnumConfig.operationList,
      position: 16
    },

    {
      label: '1 шт',
      field: tablesEnumConfig.totalTimePerItem,
      position: 17,
      rowspan: 3,
      disabled: true
    },

    {
      label: 'Все',
      field: tablesEnumConfig.totalTime,
      position: 18,
      disabled: true
    },

    {
      label: 'Оставшиеся',
      field: tablesEnumConfig.totalRemainingTime,
      position: 19,
      disabled: true
    }
  ];

  if (workingType === StockOrderType.ass) {
    // Эти колонки доступны только для сборки.
    items.splice(4, 0, {
      label: 'Тип',
      field: tablesEnumConfig.entityType,
      position: 6
    });

    items.splice(11, 0, {
      label: 'Готово к комплектации',
      field: tablesEnumConfig.readyToComplect,
      position: 15
    });
  }

  // Позиции соответствуют порядку как для сборки, так и для металлообработки.
  return items.map((column, index) => ({ ...column, position: index }));
};

/**
 * Создает независимую копию дефолтных колонок.
 * @param workingType - Текущий тип работ онлайн-доски.
 * @returns Копия дефолтных колонок настроек.
 */
const cloneDefaultExportColumns = (
  workingType: StockOrderType
): ITableSettingsItems<tablesEnumConfig>[] => {
  // Копия защищает дефолтный список от мутаций TableSettings.
  return createDefaultExportColumns(workingType).map(column => ({ ...column }));
};

/**
 * Возвращает поля колонок, которые должны быть видимы по умолчанию.
 * @param workingType - Текущий тип работ онлайн-доски.
 * @returns Ключи дефолтно видимых колонок без служебных элементов.
 */
const getDefaultVisibleColumns = (
  workingType: StockOrderType
): tablesEnumConfig[] => {
  return cloneDefaultExportColumns(workingType).flatMap(column => {
    // Колонки без field не могут участвовать в видимости таблицы.
    if (column.field === undefined) return [];

    // Возвращаем тот же набор, который показан в настройках таблицы.
    return [column.field];
  });
};

/**
 * Создает дефолтную сортировку онлайн-доски.
 * @returns Список полей сортировки с активной дефолтной сортировкой.
 */
const createDefaultSortThColumns =
  (): ITableSortThItem<ProductionPlanSortField>[] => {
    // Расчетная дата изготовления является дефолтной активной сортировкой.
    return [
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
        sortField: ProductionPlanSortField.warehouseReadinessDate,
        sortDesc: undefined
      },
      {
        sortField: ProductionPlanSortField.calculatedStartTimeDelay,
        sortDesc: undefined
      }
    ];
  };

const state = reactive<{
  page: number;
  searchString: string;
  filters: IFilterObject | null;
  itemReadyToComplectationIds: number[];
  workingType: StockOrderType;
  switchDefaulValue: string;
  historySearch: any;
  totalTimePerItem: number;
  totalTime: number;
  isErrorFetch: boolean;
  isLoading: boolean;
  items: any[];
  isPaginating: boolean;
  totalRemainingTime: number;
  selectedColumns: Set<tablesEnumConfig>;
  exportColumns: ITableSettingsItems<tablesEnumConfig>[];
  itemsTotalCount: number;
  sortThColumns: ITableSortThItem<ProductionPlanSortField>[];
}>({
  page: 0,
  searchString: props.q || '',
  filters: null,
  itemReadyToComplectationIds: [],
  workingType: props.orderType || StockOrderType.metall,
  historySearch: null,
  items: [],
  switchDefaulValue: props.orderType
    ? swtichItems.find(item => item.value === props.orderType).label
    : StockOrderType.metall,
  totalTimePerItem: 0,
  totalTime: 0,
  isErrorFetch: false,
  isLoading: false,
  isPaginating: false,
  totalRemainingTime: 0,
  itemsTotalCount: 0,
  selectedColumns: new Set(),
  exportColumns: cloneDefaultExportColumns(
    props.orderType || StockOrderType.metall
  ),
  sortThColumns: createDefaultSortThColumns()
});

/**
 * Сбрасывает сортировку онлайн-доски до дефолтного состояния.
 */
const resetSortThColumnsToDefault = (): void => {
  // Новый массив нужен, чтобы не переиспользовать мутированное состояние таблицы.
  state.sortThColumns = createDefaultSortThColumns();
};

/**
 * Держит query параметры страницы синхронизированными с активным состоянием.
 */
const syncQueries = (): void => {
  setQueries(
    buildOnlineBoardQueries({
      searchString: state.searchString,
      filters: state.filters,
      orderType: state.workingType
    })
  );
};

/**
 * Возвращает сохраненный конфиг таблицы онлайн-доски.
 * @returns Конфиг таблицы из store или пустой массив.
 */
const getOnlineBoardConfig = (): ITableConfigItem[] => {
  // Конфиг может быть еще не загружен, поэтому используем пустой массив.
  return (configTables.value?.online_board ?? []) as ITableConfigItem[];
};

/**
 * Сортирует конфиг таблицы по сохраненной позиции.
 * @param config - Конфиг таблицы.
 * @returns Отсортированный конфиг.
 */
const sortTableConfigByPosition = (
  config: ITableConfigItem[]
): ITableConfigItem[] => {
  // Индекс нужен как fallback для старого конфига без position.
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
 * Создает список настроек колонок в порядке сохраненного конфига.
 * @param config - Конфиг таблицы.
 * @returns Колонки для TableSettings.
 */
const createExportColumnsByConfig = (
  config: ITableConfigItem[]
): ITableSettingsItems<tablesEnumConfig>[] => {
  const defaultColumns = cloneDefaultExportColumns(state.workingType);

  // Дефолтные колонки остаются источником label, disabled и rowspan.
  const columnsByField = new Map(
    defaultColumns.map(column => [column.field, column])
  );

  // Использованные поля нужны, чтобы не продублировать колонки ниже.
  const usedFields = new Set<tablesEnumConfig>();

  const configColumns = sortTableConfigByPosition(config).flatMap(
    (configItem, index) => {
      const column = columnsByField.get(configItem.columnName);

      if (!column) {
        // Неактуальные для текущего типа работ колонки не показываем.
        return [];
      }

      usedFields.add(configItem.columnName);

      return [
        {
          ...column,
          position: configItem.position ?? index
        }
      ];
    }
  );

  const missedColumns = defaultColumns.filter(column => {
    if (column.field === undefined) return true;

    // Новые или отсутствующие в конфиге колонки добавляются в конец.
    return !usedFields.has(column.field);
  });

  // Переносим дату перед просрочкой также для ранее сохранённых конфигов.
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

  // Реальный индекс синхронизируется с position после сборки списка.
  return orderedColumns.map((column, index) => ({
    ...column,
    position: index
  }));
};

/**
 * Обновляет настройки колонок по текущему конфигу таблицы.
 * @param config - Конфиг таблицы.
 */
const syncExportColumnsByConfig = (
  config: ITableConfigItem[] = getOnlineBoardConfig()
): void => {
  // При отсутствии конфига используем дефолтный порядок текущего типа работ.
  state.exportColumns =
    config.length > 0
      ? createExportColumnsByConfig(config)
      : cloneDefaultExportColumns(state.workingType);
};

/**
 * Проверяет видимость колонки по сохраненному конфигу.
 * @param field - Поле колонки таблицы.
 * @returns true, если колонку нужно показывать.
 */
const getColumnVisibleState = (field: tablesEnumConfig): boolean => {
  const configItem = getOnlineBoardConfig().find(item => {
    // Ищем сохраненную настройку именно для текущего поля.
    return item.columnName === field;
  });

  if (configItem) {
    // Для сохраненных колонок источник видимости - пользовательский конфиг.
    return (
      configItem.isShow ??
      getDefaultVisibleColumns(state.workingType).includes(field)
    );
  }

  // Для новых колонок без сохраненного конфига используем дефолтную видимость.
  return getDefaultVisibleColumns(state.workingType).includes(field);
};

const visibleColumns = computed<tablesEnumConfig[]>(() => {
  if (getOnlineBoardConfig().length === 0) {
    // Без пользовательского конфига показываем локальный дефолт страницы.
    return getDefaultVisibleColumns(state.workingType);
  }

  // В таблицу передаются колонки в том же порядке, что и в TableSettings.
  return state.exportColumns.flatMap(column => {
    if (column.field === undefined) return [];

    // Скрытые пользователем колонки исключаются из sort-arr и таблицы.
    if (!getColumnVisibleState(column.field)) return [];

    return [column.field];
  });
});

/**
 * Собирает порядок шагов тура внутри таблицы.
 * @returns Селекторы тура: сначала поиск, затем сервисные заголовки и колонки.
 */
const orderedOnlineBoardTableTourSelectors = computed<string[]>(() => {
  // Поиск должен отображаться перед любыми элементами заголовка таблицы.
  const tableSelectors = [
    onlineBoardSearchTourSelector,
    onlineBoardHeaderServiceTourSelectors.entityPopover
  ];

  visibleColumns.value.forEach(column => {
    // Для скрытых или неподдержанных колонок шаг тура не добавляется.
    const selectors = onlineBoardColumnTourSelectors[column];

    if (!selectors) return;

    // Групповой заголовок и сама колонка добавляются в экранном порядке.
    tableSelectors.push(...[selectors].flat());
  });

  return tableSelectors;
});

/**
 * Возвращает связи колонок таблицы и полей сортировки.
 * @returns Список колонок, сортировку которых нужно проверять на видимость.
 */
const getSortableColumnPairs = (): [
  tablesEnumConfig,
  ProductionPlanSortField
][] => {
  // Список ограничен колонками, которые реально умеют сортироваться.
  return [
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
      tablesEnumConfig.warehouseReadinessDate,
      ProductionPlanSortField.warehouseReadinessDate
    ],
    [
      tablesEnumConfig.calculatedStartTimeDelay,
      ProductionPlanSortField.calculatedStartTimeDelay
    ]
  ];
};

/**
 * Сбрасывает активную сортировку у скрытых колонок.
 * @param checkedColumns - Связки видимой колонки и поля сортировки.
 * @returns true, если хотя бы одна сортировка была сброшена.
 */
const resetHiddenColumnsSort = (
  checkedColumns: [tablesEnumConfig, ProductionPlanSortField][]
): boolean => {
  // Флаг нужен, чтобы не перезагружать таблицу без изменения сортировки.
  let hasChanges = false;

  checkedColumns.forEach(([column, sortField]) => {
    // Если колонка видима, ее сортировку оставляем без изменений.
    if (visibleColumns.value.includes(column)) return;

    const sortItem = state.sortThColumns.find(item => {
      // Ищем состояние сортировки, связанное со скрытой колонкой.
      return item.sortField === sortField;
    });

    // Неактивная сортировка не влияет на запрос и не требует перезагрузки.
    if (!sortItem || sortItem.sortDesc === undefined) return;

    // Скрытая колонка не должна оставаться активным sortField в запросе.
    sortItem.sortDesc = undefined;

    // Отмечаем, что после сброса нужен новый запрос первой страницы.
    hasChanges = true;
  });

  return hasChanges;
};

watch(
  visibleColumns,
  async () => {
    // Если активная сортировка не изменилась, повторный запрос не нужен.
    if (!resetHiddenColumnsSort(getSortableColumnPairs())) return;

    // После сброса сортировки всегда возвращаемся на первую страницу.
    state.page = 0;

    // До первичной инициализации фильтров запрос выполнять нельзя.
    if (!state.filters) return;

    // Показываем loader на время повторной загрузки таблицы.
    state.isLoading = true;

    // Обновляем данные без скрытого sortField в параметрах запроса.
    state.items = await unmountRefreshFilter();
  },
  {
    deep: true
  }
);

const orderedOnlineBoardTour = computed(() =>
  createOrderedTour({
    columnSelectors: onlineBoardColumnTourSelectors,
    footerSelectors: onlineBoardFooterTourSelectors,
    orderedColumns: visibleColumns.value,
    orderedSelectors: orderedOnlineBoardTableTourSelectors.value,
    stepFilter: step => {
      // Шаги с forType показываются только для подходящего типа производства.
      if (step.options?.forType) {
        return step.options.forType === state.workingType;
      }

      // Шаги без forType являются общими.
      return true;
    },
    tour: onlineBoardTour
  })
);

const { startThisTour: startTour } = useTour(
  'online-board',
  orderedOnlineBoardTour
);

watch(
  () => configTables.value?.online_board,
  config => {
    // При загрузке или изменении конфига обновляем порядок TableSettings.
    syncExportColumnsByConfig((config ?? []) as ITableConfigItem[]);
  },
  {
    deep: true,
    immediate: true
  }
);

const isDisabledFilter = computed(() => state.isLoading || state.isPaginating);

watch(
  () => state.workingType,
  () => {
    syncExportColumnsByConfig();

    if (isOpen.value) {
      // После смены типа работ список колонок меняется, поэтому пересобираем selection.
      handleOpenSelectedVisible();
    }
  }
);

const tooltipForCalendar = computed(() => {
  return 'Требуемое время готовности';
});
const unmountSelectColumn = (cols: Set<tablesEnumConfig>): void => {
  state.selectedColumns = cols;
};

/** Общие фильтры сохраняют поиск, порядок и принадлежность текущей таблицы. */
const getTableFilters = () => ({
  workingType: state.workingType,

  typeOperationIds: state.filters.typeOperationIds,
  employeIds: state.filters.employeIds,
  range:
    state.filters.range?.start || state.filters.range?.end
      ? getTimeForRequest(state.filters.range)
      : null,
  searchStr: state.searchString,
  byParents: state.filters.byParents,
  byOrder: state.filters.byOrder,
  childrenByProductionTaskIds: state.filters.childrenByProductionTaskIds || [],
  userByProductioinTask: state.filters.userByProductioinTask,
  isComplect: false,

  sort: state.sortThColumns.filter(item => item.sortDesc !== undefined)
});

const excelTable =
  useTemplateRef<InstanceType<typeof OperationTable>>('excelTable');
const excelExport =
  useTemplateRef<InstanceType<typeof TableExcelExportControl>>('excelExport');
const selectedExcelColumns = ref<Set<tablesEnumConfig>>(new Set());
watch(isOpen, opened => {
  if (opened) excelExport.value?.closeColumnSelection();
});

/** Печатает текущее онлайн-табло с прежним масштабом и без служебных элементов. */
const printPage = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  await nextTick(async (): Promise<void> => {
    await printTableSafely({
      columnSelection,
      printable: 'online-tablo',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Онлайн табло',
      ignoreElements: [
        'checbox_th',
        'search_th',
        'btn-container',
        'result-row'
      ],
      style: `
        @media print {
          * {
            overflow: visible !important;
            height: auto !important;
            position: static !important;
          }
          body {
            zoom: 0.7;
          }
          .no-print {
            display: none !important;
          }
        }
      `
    });
  });
};

/** Сервер самостоятельно обновляет готовность, не доверяя устаревшему списку загруженных id. */
const createExcelExportRequest = (
  columns: string[]
): CreateOnlineBoardExcelExport =>
  CreateOnlineBoardExcelExportSchema.parse({
    reportType: ExcelExportReportType.onlineBoard,
    columns,
    filters: {
      ...getTableFilters(),
      readyToComplectOnly: Boolean(state.filters.isReadnessToComplectation)
    }
  });

const unmountRefreshFilter = async (
  filters?: IFilterObject
): Promise<any[]> => {
  try {
    state.isErrorFetch = false;
    signal.value = createUpdateDataSignal();
    if (filters) {
      state.filters = filters;
      state.page = 0;
    }
    state.historySearch = null;

    if (filters?.byOrder?.orderId) {
      state.historySearch = {
        byOrder: {
          orderId: (filters?.byOrder.orderId as any)?.length
            ? filters?.byOrder.orderId
            : [filters?.byOrder.orderId],
          customer: filters.byOrder.customer
        }
      };
    }

    const parametrs = {
      ...getTableFilters(),
      page: state.page,
      productionIds: undefined as number[] | undefined
    };

    if (state.workingType === StockOrderType.ass) {
      if (state.filters.isReadnessToComplectation) {
        /**
         * При старте страницы с включенным фильтром "Готовность к комплектации"
         * и при любых обновлениях первой страницы нужно сначала получить
         * актуальный список complect без этого фильтра, а затем уже
         * выполнить основной запрос с productionIds.
         */
        if (!state.page) {
          const initialRes = await fetchOnlineBoard({
            ...parametrs,
            productionIds: undefined,
            isComplect: false
          });

          state.itemReadyToComplectationIds = initialRes?.complect || [];
        }

        if (!state.itemReadyToComplectationIds.length) {
          clearPagination();
          return [];
        } else {
          parametrs.productionIds = state.itemReadyToComplectationIds;
        }
      }
    }

    const res = await fetchOnlineBoard(parametrs, signal.value);

    if (signal.value.aborted) return [];

    if (res) {
      state.itemsTotalCount = res.count;
      state.itemReadyToComplectationIds = res.complect;
      if (res.resultTime) {
        state.totalTimePerItem = res.resultTime.totalTimePerItem;
        state.totalTime = res.resultTime.totalTime;
        state.totalRemainingTime = res.resultTime.totalRemainingTime;
      }

      return res.rows;
    }

    return [];
  } catch (error) {
    if (isAbortError(error)) return;
    state.isErrorFetch = true;
    return [];
  } finally {
    state.isLoading = false;
    state.isPaginating = false;
  }
};

/**
 * Повторно загружает страницу данных, на которой произошла ошибка запроса.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton на время повторного запроса.
  state.isLoading = true;

  // Повторяем запрос с сохраненными фильтрами, поиском, сортировкой и страницей.
  const rows = await unmountRefreshFilter();

  // Не изменяем текущие строки, если повторный запрос снова завершился ошибкой.
  if (state.isErrorFetch) return;

  // Первая страница заменяет таблицу, а следующая дополняет текущий список.
  state.items = state.page === 0 ? rows : state.items.concat(rows);
};

const clearPagination = (): void => {
  state.itemReadyToComplectationIds = [];
  state.itemsTotalCount = 0;
  state.page = 0;
  state.items = [];
  state.totalTimePerItem = 0;
  state.totalTime = 0;
  state.totalRemainingTime = 0;
};

const unmountChangeSortTh = async (
  items: ITableSortThItem[]
): Promise<void> => {
  state.sortThColumns = items;

  state.page = 0;
  state.isLoading = true;
  state.items = await unmountRefreshFilter();
};

const unmountChangeOperations = (
  newOperations: ModelOperation[],
  taskId: number
): void => {
  updateOnlineBoardItemOperation(newOperations, taskId);
};

const handleFilters = async (filters?: IFilterObject): Promise<void> => {
  state.isLoading = true;
  if (filters) {
    state.filters = filters;
    syncQueries();
  }
  state.items = await unmountRefreshFilter(filters);
};

const handleSearch = async (q: string): Promise<void> => {
  state.searchString = q.trim();
  state.page = 0;
  state.isLoading = true;
  syncQueries();
  state.items = await unmountRefreshFilter();
};

/**
 * Обрабатывает бесконечную пагинацию онлайн-доски.
 * @param event - Событие прокрутки таблицы.
 */
const handlePaginate = (event: Event): void => {
  // Смена режима временно сокращает таблицу до skeleton-строк и может породить
  // служебный scroll у прежней нижней позиции. Во время полной загрузки такой
  // scroll не должен отменять запрос первой страницы новым запросом пагинации.
  if (state.isLoading || state.isPaginating) return;

  /**
   * Загружает следующую страницу, если источник таблицы не сменился.
   * @returns Промис завершения попытки пагинации.
   */
  const paginationFetch = async () => {
    // Запоминаем источник и страницу, к которым относится текущий запрос.
    const requestedWorkingType = state.workingType;
    const requestedPage = state.page + 1;
    const currentItems = state.items;

    try {
      state.isPaginating = true;
      state.page = requestedPage;

      // Загружаем страницу отдельно, чтобы не захватывать старый массив в concat.
      const nextItems = await unmountRefreshFilter();

      // Не смешиваем ответ с новым режимом или с заново загруженной первой страницей.
      if (
        state.workingType !== requestedWorkingType ||
        state.page !== requestedPage
      )
        return;

      // Добавляем только страницу того же набора данных.
      state.items = currentItems.concat(nextItems || []);
    } finally {
      state.isPaginating = false;
    }
  };

  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.itemsTotalCount,
    itemsLength: state.items?.length || 0,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const handleOpenSelectedVisible = (): void => {
  state.selectedColumns = new Set();

  visibleColumns.value.forEach(item => {
    // Выбираем только колонки, которые есть в текущем списке настроек.
    const existinsColumn = state.exportColumns.map(item => item.field);

    if (existinsColumn.includes(item)) {
      state.selectedColumns.add(item);
    }
  });

  handleOpen();
};

const updateOnlineBoardItemOperation = (
  newOperations: ModelOperation[],
  taskId: number
): void => {
  const task = state.items.find(el => el.id === taskId);
  if (!task) return;

  task.entity.techProcesses.operations =
    task.entity.techProcesses.operations.map(operation => {
      const newOperation = newOperations.find(el => el.id === operation.id);
      if (!newOperation)
        return {
          ...operation
        };

      operation.marks = newOperation.marks;

      const markCreated = newOperation.marks.reduce((acc, mark) => {
        if (!mark.ban) return (acc += mark.kol);
      }, 0);

      return {
        ...operation,
        markCreated:
          markCreated >= task.actualCount ? task.actualCount : markCreated
      };
    });
};

/**
 * Создает элемент пользовательского конфига из колонки TableSettings.
 * @param item - Колонка из текущих настроек таблицы.
 * @returns Элемент конфига таблицы или null для колонок без field.
 */
const createConfigItemByColumn = (
  item: ITableSettingsItems<tablesEnumConfig>
): ITableConfigItem | null => {
  // Колонки без field не сохраняются в пользовательский configTable.
  if (item.field === undefined) return null;

  return {
    columnName: item.field,
    isShow: state.selectedColumns.has(item.field),
    position: item.position
  };
};

/**
 * Возвращает полный набор колонок, включая колонки режима "Сборка".
 * @returns Полный список колонок текущей таблицы.
 */
const getFullDefaultExportColumns =
  (): ITableSettingsItems<tablesEnumConfig>[] => {
    // Для этой таблицы режим сборки содержит максимальный набор колонок.
    return cloneDefaultExportColumns(StockOrderType.ass);
  };

/**
 * Создает элемент конфига для колонки, которой нет в текущем режиме.
 * @param column - Колонка из полного дефолтного набора.
 * @param savedConfig - Ранее сохраненный конфиг таблицы.
 * @returns Элемент конфига с сохраненной или дефолтной видимостью.
 */
const createPreservedConfigItem = (
  column: ITableSettingsItems<tablesEnumConfig>,
  savedConfig: Map<tablesEnumConfig, ITableConfigItem>
): ITableConfigItem | null => {
  // Колонки без field не сохраняются в пользовательский configTable.
  if (column.field === undefined) return null;

  const savedItem = savedConfig.get(column.field);

  return {
    columnName: column.field,
    isShow:
      savedItem?.isShow ??
      getDefaultVisibleColumns(StockOrderType.ass).includes(column.field),
    position: savedItem?.position ?? column.position
  };
};

/**
 * Собирает полный конфиг без потери колонок, скрытых текущим типом работ.
 * @param results - Колонки, которые видны и редактируются в TableSettings.
 * @returns Конфиг для сохранения в пользовательских настройках.
 */
const createConfigForSave = (
  results: ITableSettingsItems<tablesEnumConfig>[]
): ITableConfigItem[] => {
  const editedItems = results.flatMap(item => {
    const configItem = createConfigItemByColumn(item);

    // flatMap позволяет убрать колонки без field без отдельной фильтрации.
    return configItem ? [configItem] : [];
  });
  const editedFields = new Set(editedItems.map(item => item.columnName));
  const savedConfig = new Map(
    getOnlineBoardConfig().map(item => [item.columnName, item])
  );
  const fullDefaultColumns = getFullDefaultExportColumns();
  const defaultConfig = fullDefaultColumns.flatMap(column => {
    const configItem = createPreservedConfigItem(column, savedConfig);

    // Колонки без field не входят в сохраненный конфиг.
    return configItem ? [configItem] : [];
  });
  const orderTemplate = sortTableConfigByPosition(
    getOnlineBoardConfig().length ? getOnlineBoardConfig() : defaultConfig
  );
  const preservedByField = new Map(
    defaultConfig
      .filter(item => !editedFields.has(item.columnName))
      .map(item => [item.columnName, item])
  );
  const mergedItems: ITableConfigItem[] = [];
  const usedPreservedFields = new Set<tablesEnumConfig>();
  let editedIndex = 0;

  orderTemplate.forEach(templateItem => {
    if (editedFields.has(templateItem.columnName)) {
      // Текущие колонки сохраняют порядок, заданный в TableSettings.
      const editedItem = editedItems[editedIndex];

      if (editedItem) {
        mergedItems.push(editedItem);
        editedIndex += 1;
      }

      return;
    }

    const preservedItem = preservedByField.get(templateItem.columnName);

    if (preservedItem) {
      // Колонка другого режима остается на своей прежней позиции.
      mergedItems.push(preservedItem);
      usedPreservedFields.add(preservedItem.columnName);
    }
  });

  // Новые текущие колонки, которых не было в шаблоне, добавляются после известных.
  mergedItems.push(...editedItems.slice(editedIndex));

  preservedByField.forEach(preservedItem => {
    if (usedPreservedFields.has(preservedItem.columnName)) return;

    // Новые скрытые колонки добавляются по дефолтному порядку полного набора.
    mergedItems.push(preservedItem);
  });

  // Перед сохранением position синхронизируется с итоговым порядком.
  return mergedItems.map((item, index) => ({
    ...item,
    position: index
  }));
};

const handleSaveConfig = async (
  results: ITableSettingsItems<tablesEnumConfig>[] = state.exportColumns
): Promise<void> => {
  const items = createConfigForSave(results);

  await tableStore.setConfigTable('online_board', items);

  syncExportColumnsByConfig(items);

  handleCloseSelectColumns();
};

const handleCloseSelectColumns = (): void => {
  state.selectedColumns = new Set();
  handleClose();
};

/**
 * Переключает тип работ онлайн-доски и заново загружает таблицу.
 * @param item - Выбранный пункт переключателя.
 */
const filterTypeWorkers = async (
  item: ISwitchEmitItem<StockOrderType>
): Promise<void> => {
  state.workingType = handleSwitch(item);

  // Обновляем набор колонок под новый тип до проверки скрытых сортировок.
  syncExportColumnsByConfig();

  // При смене типа работ новый запрос должен уйти с дефолтной сортировкой.
  resetSortThColumnsToDefault();

  // Если дефолтная сортируемая колонка скрыта, не отправляем ее в запрос.
  resetHiddenColumnsSort(getSortableColumnPairs());

  state.page = 0;
  state.isLoading = true;
  syncQueries();
  state.items = await unmountRefreshFilter();
};

watch(isOpen, () => {
  if (isOpen.value) {
    handleOpenSelectedVisible();
  } else {
    handleCloseSelectColumns();
  }
});

onMounted(() => {
  state.isLoading = true;
  syncExportColumnsByConfig();
});

onUnmounted(() => {
  state.items = [];
});
</script>

<style scoped>
.header-block {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  max-height: 100px;

  @media screen and (width <= 1500px) {
    max-height: 150px;
  }

  @media screen and (width <= 1080px) {
    max-height: 200px;
  }
}

.header-block > div:first-child {
  flex: 1;
  margin-right: 10px;
}

.content-block {
  width: 100%;
  background-color: var(--surface-overlay);
  padding: 15px;
  border-radius: 5px;
  overflow: auto;
  height: calc(100vh - 285px);
}

.online-board__table {
  height: calc(100vh - 365px);
}

.switch {
  width: fit-content;
  margin-bottom: 10px;
}

.action-buttons {
  display: flex;
  justify-content: end;
  gap: 10px;
  margin-top: 15px;
}

.online-tablo__row {
  display: flex;
  gap: 10px;
}

.online-tablo__select {
  width: 312px;
  --export-table-offset: 520px;
}

.online-tablo__excel-layout {
  position: relative;
  min-width: 0;
}
.online-tablo__row > .content-block {
  flex: 1 1 auto;
  min-width: 0;
  box-sizing: border-box;
}
.online-tablo__excel-layout:has(
    .table-excel-export-control__column-selection_side-panel
  )
  > :is(.online-tablo__row, .action-buttons) {
  margin-right: 322px;
}
</style>
