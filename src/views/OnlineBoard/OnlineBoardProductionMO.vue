<template>
  <BasePage
    id="online-tablo"
    class="main"
    data-testid="OnlineBoard-main"
    data-tour-id="OnlineBoardProductionMO-Main"
    @unmount-support="startTour"
  >
    <template #title> Онлайн табло для МО по ПЗ Сборки </template>
    <div class="header-block">
      <BoardFilters
        v-model:settings="isOpen"
        data-testid="OnlineBoard-boardFilters"
        tooltip-text-date="Требуемое время готовности"
        :initial-filters="initialFilters"
        :type="OnlineBoardEnum.onlineBoard"
        :working-type="StockOrderType.metall"
        @unmount="handleFilters"
      />
    </div>

    <div class="online-tablo__excel-layout">
      <div class="online-tablo__row">
        <div class="content-block">
          <OperationTableProductionMO
            ref="excelTable"
            class="online-board__table"
            data-testid="OnlineBoard-operationTable"
            :is-error-fetch="state.isErrorFetch"
            :is-loading="state.loader"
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

      <div class="action-buttons" data-testid="OnlineBoard-btnControl">
        <HtmlTablePrintControl
          button-size="small"
          class="no-print"
          data-testid="OnlineBoard-PrintButton"
          data-tour-id="OnlineBoardProductionMO-PrintButton"
          print-target="#online-tablo"
          selection-key="views/OnlineBoard/OnlineBoardProductionMO:print"
          side-panel-target=".content-block"
          :column-definitions="excelTable?.excelColumnDefinitions ?? {}"
          :disabled="isOpen || state.loader || state.isErrorFetch"
          :print-action="printPage"
        />

        <TableExcelExportControl
          ref="excelExport"
          data-testid="OnlineBoardProductionMO-ExcelExport"
          data-tour-id="OnlineBoardProductionMO-ExcelExport"
          disabled-reason="Дождитесь загрузки таблицы и закройте настройки видимости"
          selection-key="views/OnlineBoard/OnlineBoardProductionMO:excel"
          side-panel-target=".content-block"
          side-panel
          :column-definitions="excelTable?.excelColumnDefinitions ?? {}"
          :create-request="createExcelExportRequest"
          :disabled="isOpen || state.loader || state.isErrorFetch"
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
  CreateOnlineBoardMetalByAssemblyExcelExportSchema,
  ExcelExportReportType,
  type CreateOnlineBoardMetalByAssemblyExcelExport
} from '@pksep/zod-shared';
import { computed, nextTick, onUnmounted, reactive, watch } from 'vue';
import { printTableSafely } from '@/utils/print/print-html-safely';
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
import { getTimeForRequest } from '@/utils/date/default-date';
import OperationTableProductionMO from '@/components/OnlineBoard/OperationTableProductionMO.vue';
import { useTour } from '@/extensions/use-tour';
import {
  boardProductionMOColumnTourSelectors,
  boardProductionMOFooterTourSelectors,
  boardProductionMOTour
} from '@/views/OnlineBoard/board-production-mo.tour';
import useSelectTablePrint from '@/UI/ExportTable/extensions/use-export-table';
import { ITableConfigItem } from '@/stores/interfaces/tables';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import TableSettings from '@/UI/Table/TableSettings.vue';
import { handleScroll } from '@/utils/pagination';
import useFilters from '@/extensions/filters/use-filter';
import {
  buildOnlineBoardQueries,
  IOnlineBoardQueryProps,
  parseOnlineBoardFilters
} from '@/views/OnlineBoard/query';
import { ITableSettingsItems } from '@/UI/Table/interface';
import { createOrderedTour } from '@/extensions/tour/create-ordered-tour';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import { TCalculatedCreatedAndNeedTimeProductionDelaySortField } from '@/utils/interface/sorting';
import useProductionTask from '@/api/production-task';
import useSignal from '@/extensions/use-signal';
import { isAbortError } from '@/utils';

const { isOpen, handleOpen, handleClose } = useSelectTablePrint();
const tableStore = useTablesStore();
const { configTables, isSending } = storeToRefs(tableStore);
const { setQueries } = useFilters();
const { fetchOnlineBoardProductionMO } = useProductionTask();
const { signal, createUpdateDataSignal } = useSignal();

const props = defineProps<{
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
}>();
const initialFilters = parseOnlineBoardFilters(
  props as unknown as IOnlineBoardQueryProps
);

const defaultExportColumns: ITableSettingsItems<tablesEnumConfig>[] = [
  {
    label: '№',
    field: tablesEnumConfig.number,
    position: 0
  },
  {
    label: 'Номер ПЗ сборки',
    field: tablesEnumConfig.relativeProductionTaskId,
    position: 1
  },
  {
    label: 'Дата выполнения ПЗ',
    field: tablesEnumConfig.productionTaskDueDate,
    position: 2
  },
  {
    label: 'Изображение',
    field: tablesEnumConfig.image,
    position: 3
  },
  {
    label: 'Обозначение',
    field: tablesEnumConfig.designation,
    position: 4
  },
  {
    label: 'Наименование',
    field: tablesEnumConfig.name,
    position: 5
  },
  {
    label: 'Начало работ',
    field: tablesEnumConfig.startTime,
    position: 7
  },
  {
    label: 'Просрочка готовности начала работ, ч',
    field: tablesEnumConfig.workStartReadinessDelay,
    position: 8
  },
  {
    label: 'Просрочка расчётного начала работ, ч',
    field: tablesEnumConfig.calculatedStartTimeDelay,
    position: 8
  },
  {
    label: 'Требуемое время готовности',
    field: tablesEnumConfig.calculatedCreateTime,
    position: 8
  },
  {
    label: 'Расчетная дата изготовления',
    field: tablesEnumConfig.calculateNeedsTime,
    position: 9
  },
  {
    label: 'Просрочка изготовления, ч',
    field: tablesEnumConfig.productionDelay,
    position: 10
  },
  {
    label: 'Дефицит по ПЗ',
    field: tablesEnumConfig.deficitByProductionTask,
    position: 11
  },
  {
    label: 'Заказано по ПЗ МО',
    field: tablesEnumConfig.orderedByProduction,
    position: 12
  },
  {
    label: 'Заказано',
    field: tablesEnumConfig.ordered,
    position: 13
  },
  {
    label: 'Операции',
    field: tablesEnumConfig.operationList,
    position: 14
  },
  {
    label: '1 шт',
    field: tablesEnumConfig.totalTimePerItem,
    position: 15,
    rowspan: 3,
    disabled: true
  },
  {
    label: 'Все',
    field: tablesEnumConfig.totalTime,
    position: 16,
    disabled: true
  },
  {
    label: 'Оставшиеся',
    field: tablesEnumConfig.totalRemainingTime,
    position: 17,
    disabled: true
  }
].map((column, index) => ({ ...column, position: index }));

/**
 * Создает независимую копию дефолтных колонок настроек.
 * @returns Колонки настроек в базовом порядке.
 */
const cloneDefaultExportColumns =
  (): ITableSettingsItems<tablesEnumConfig>[] => {
    // Копия нужна, чтобы state не мутировал общий дефолтный массив.
    return defaultExportColumns.map(column => ({ ...column }));
  };

/**
 * Возвращает поля колонок, которые должны быть видимы по умолчанию.
 * @returns Ключи дефолтно видимых колонок без служебных элементов.
 */
const getDefaultVisibleColumns = (): tablesEnumConfig[] => {
  return cloneDefaultExportColumns().flatMap(column => {
    // Колонки без field не участвуют в видимости таблицы.
    if (column.field === undefined) return [];

    // Возвращаем актуальный локальный набор колонок страницы.
    return [column.field];
  });
};

const state = reactive<{
  page: number;
  searchString: string;
  filters: IFilterObject | null;
  items: any[];
  itemReadyToComplectationIds: number[];
  itemsTotalCount: number;
  switchDefaulValue: string;
  historySearch: any;
  loader: boolean;
  isErrorFetch: boolean;
  isPaginating: boolean;
  totalTimePerItem: number;
  totalTime: number;
  totalRemainingTime: number;
  selectedColumns: Set<tablesEnumConfig>;
  exportColumns: ITableSettingsItems<tablesEnumConfig>[];
  sortThColumns: ITableSortThItem<TCalculatedCreatedAndNeedTimeProductionDelaySortField>[];
}>({
  page: 0,
  searchString: props.q || '',
  filters: null,
  items: [],
  itemReadyToComplectationIds: [],
  historySearch: null,
  loader: true,
  isErrorFetch: false,
  isPaginating: false,
  switchDefaulValue: StockOrderType.metall,
  totalTimePerItem: 0,
  totalTime: 0,
  totalRemainingTime: 0,
  itemsTotalCount: 0,
  selectedColumns: new Set(),
  exportColumns: cloneDefaultExportColumns(),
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
      sortField: ProductionPlanSortField.productionDelay,
      sortDesc: undefined
    },
    {
      sortField: ProductionPlanSortField.calculatedStartTimeDelay,
      sortDesc: undefined
    },
    {
      sortField: ProductionPlanSortField.orderedByProduction,
      sortDesc: undefined
    }
  ]
});

/**
 * Синхронизирует поисковую строку и фильтры табло с query параметрами.
 */
const syncQueries = (): void => {
  setQueries(
    buildOnlineBoardQueries({
      searchString: state.searchString,
      filters: state.filters,
      orderType: undefined
    })
  );
};

/**
 * Возвращает конфиг таблицы онлайн-доски МО по ПЗ сборки.
 * @returns Конфиг таблицы из store или пустой массив.
 */
const getProductionMOConfig = (): ITableConfigItem[] => {
  // Конфиг может быть еще не загружен, поэтому используем пустой массив.
  return (configTables.value?.metalworking_deficit_by_assemble ??
    []) as ITableConfigItem[];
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
 * Создает список колонок настроек в порядке сохраненного конфига.
 * @param config - Конфиг таблицы.
 * @returns Колонки для TableSettings.
 */
const createExportColumnsByConfig = (
  config: ITableConfigItem[]
): ITableSettingsItems<tablesEnumConfig>[] => {
  // Дефолтные колонки остаются источником label и дополнительных настроек.
  const columnsByField = new Map(
    cloneDefaultExportColumns().map(column => [column.field, column])
  );

  // Использованные поля нужны, чтобы не продублировать колонки ниже.
  const usedFields = new Set<tablesEnumConfig>();

  const configColumns = sortTableConfigByPosition(config).flatMap(
    (configItem, index) => {
      // Берем полное описание колонки из дефолтного списка.
      const column = columnsByField.get(configItem.columnName);

      if (!column) {
        // Неизвестные старые поля игнорируем.
        return [];
      }

      // Запоминаем, что колонка уже добавлена из конфига.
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

    // Добавляем только поля, которых еще нет в configColumns.
    return !usedFields.has(column.field);
  });

  // Новая дата занимает место перед просрочкой и в ранее сохранённом порядке.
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

  // Итоговый массив должен иметь position в соответствии с реальным индексом.
  return orderedColumns.map((column, index) => ({
    ...column,
    position: index
  }));
};

/**
 * Обновляет exportColumns в соответствии с текущим configTable.
 * @param config - Конфиг таблицы.
 */
const syncExportColumnsByConfig = (
  config: ITableConfigItem[] = getProductionMOConfig()
): void => {
  // Если конфига нет, возвращаем дефолтный порядок колонок.
  state.exportColumns =
    config.length > 0
      ? createExportColumnsByConfig(config)
      : cloneDefaultExportColumns();
};

const sortedColumns = computed<ITableConfigItem[]>(() => {
  // visibleColumns и TableSettings используют одинаковую сортировку конфига.
  return sortTableConfigByPosition(getProductionMOConfig());
});

/**
 * Проверяет видимость колонки МО с учетом сохраненного конфига.
 * @param field - Поле колонки таблицы.
 * @returns true, если колонка должна отображаться.
 */
const getProductionMOColumnVisibleState = (
  field: tablesEnumConfig
): boolean => {
  const configItem = getProductionMOConfig().find(item => {
    // Ищем настройку конкретного поля в сохраненном configTables.
    return item.columnName === field;
  });

  if (configItem) {
    // Сохраненное значение пользователя имеет приоритет над дефолтом.
    return configItem.isShow ?? getDefaultVisibleColumns().includes(field);
  }

  // Новые поля без сохраненной настройки показываем по дефолтному конфигу.
  return getDefaultVisibleColumns().includes(field);
};

const visibleColumns = computed<tablesEnumConfig[]>(() => {
  // Пока конфиг не загружен, используем дефолтный набор колонок.
  if (sortedColumns.value.length === 0) return getDefaultVisibleColumns();

  // В таблицу передаются колонки в том же порядке, что и в TableSettings.
  return state.exportColumns.flatMap(column => {
    if (column.field === undefined) return [];

    // Скрытые пользователем колонки исключаются из sort-arr и таблицы.
    if (!getProductionMOColumnVisibleState(column.field)) return [];

    return [column.field];
  });
});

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
        tablesEnumConfig.productionDelay,
        ProductionPlanSortField.productionDelay
      ],
      [
        tablesEnumConfig.calculatedStartTimeDelay,
        ProductionPlanSortField.calculatedStartTimeDelay
      ],
      [
        tablesEnumConfig.orderedByProduction,
        ProductionPlanSortField.orderedByProduction
      ]
    ];

    // Если активная сортировка не изменилась, повторный запрос не нужен.
    if (!resetHiddenColumnsSort(checkedColumns)) return;

    // После сброса сортировки всегда возвращаемся на первую страницу.
    state.page = 0;

    // До первичной инициализации фильтров запрос выполнять нельзя.
    if (!state.filters) return;

    // Показываем loader на время повторной загрузки таблицы.
    state.loader = true;

    // Компонент MO берет строки из store/computed, поэтому отдельно state.items не обновляем.
    await unmountRefreshFilter();
  },
  {
    deep: true
  }
);

const orderedBoardProductionMOTour = computed(() =>
  createOrderedTour({
    columnSelectors: boardProductionMOColumnTourSelectors,
    footerSelectors: boardProductionMOFooterTourSelectors,
    orderedColumns: visibleColumns.value,
    tour: boardProductionMOTour
  })
);

const { startThisTour: startTour } = useTour(
  'board-production-mo',
  orderedBoardProductionMOTour
);

watch(
  () => configTables.value?.metalworking_deficit_by_assemble,
  config => {
    // При загрузке или изменении конфига обновляем порядок TableSettings.
    syncExportColumnsByConfig((config ?? []) as ITableConfigItem[]);
  },
  {
    deep: true,
    immediate: true
  }
);

watch(isOpen, () => {
  if (isOpen.value) {
    handleOpenSelectedVisible();
  } else {
    handleCloseSelectColumns();
  }
});

/**
 * Загружает данные онлайн-доски МО по ПЗ сборки по текущим фильтрам.
 * @param filters - Новые фильтры, если загрузка вызвана изменением фильтра.
 * @returns Строки актуального запроса или null, если запрос был отменен.
 */
/** Общие фильтры сохраняют поиск, порядок и принадлежность текущей таблицы. */
const getTableFilters = () => ({
  typeOperationIds: state.filters.typeOperationIds,
  employeIds: state.filters.employeIds,
  range: getTimeForRequest(state.filters.range),
  assembleIds: [],
  isOnlyDetalId: false,
  searchString: state.searchString,
  byParents: state.filters.byParents,
  byOrder: state.filters.byOrder,
  childrenByProductionTaskIds: state.filters.childrenByProductionTaskIds || [],

  sort: state.sortThColumns.filter(item => item.sortDesc !== undefined)
});

const excelTable =
  useTemplateRef<InstanceType<typeof OperationTableProductionMO>>('excelTable');
const excelExport =
  useTemplateRef<InstanceType<typeof TableExcelExportControl>>('excelExport');
const selectedExcelColumns = ref<Set<tablesEnumConfig>>(new Set());
watch(isOpen, opened => {
  if (opened) excelExport.value?.closeColumnSelection();
});

/** Печатает онлайн-табло металлообработки с прежним масштабом. */
const printPage = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  await nextTick(async (): Promise<void> => {
    await printTableSafely({
      columnSelection,
      printable: 'online-tablo',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Онлайн табло по для МО по ПЗ Сборки',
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
            zoom: 0.6;
          }
          .no-print {
            display: none !important;
          }
          .filter > div {
            flex-wrap: nowrap !important;
          }
        }
      `
    });
  });
};

/** Сервер самостоятельно обновляет готовность, не доверяя устаревшему списку загруженных id. */
const createExcelExportRequest = (
  columns: string[]
): CreateOnlineBoardMetalByAssemblyExcelExport =>
  CreateOnlineBoardMetalByAssemblyExcelExportSchema.parse({
    reportType: ExcelExportReportType.onlineBoardMetalByAssembly,
    columns,
    filters: { ...getTableFilters() }
  });

const unmountRefreshFilter = async (
  filters?: IFilterObject
): Promise<any[] | null> => {
  try {
    state.isErrorFetch = false;
    const currentSignal = createUpdateDataSignal();

    // Сохраняем signal, чтобы следующий запрос отменил текущий.
    signal.value = currentSignal;

    if (filters) {
      state.filters = filters;
      state.page = 0;
    }

    if (!state.filters) return [];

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

    const parametrs = { ...getTableFilters(), page: state.page };

    const res = await fetchOnlineBoardProductionMO(parametrs, currentSignal);

    if (currentSignal.aborted) return null;

    if (res) {
      state.itemsTotalCount = res.count;
      state.itemReadyToComplectationIds = res.complect;
      state.totalTimePerItem = res.time?.productionTime;
      state.totalTime = res.time?.productionTimeCurrent;
      state.totalRemainingTime = res.time?.productionTimeRemaining;
    }

    return res?.rows || [];
  } catch (error) {
    if (isAbortError(error)) return;
    state.isErrorFetch = true;
    return [];
  } finally {
    state.loader = false;
    state.isPaginating = false;
  }
};

/**
 * Повторно загружает страницу данных доски МО после ошибки запроса.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем загрузку до завершения повторного запроса.
  state.loader = true;

  // Повторяем запрос с текущими фильтрами, поиском, сортировкой и страницей.
  const rows = await unmountRefreshFilter();

  // Сохраняем текущие строки при повторной ошибке или отмененном запросе.
  if (state.isErrorFetch || !rows) return;

  // Первую страницу заменяем, а страницу пагинации добавляем к текущим данным.
  state.items = state.page === 0 ? rows : state.items.concat(rows);
};

const handleFilters = async (filters?: IFilterObject): Promise<void> => {
  state.loader = true;
  if (filters) {
    state.filters = filters;
    syncQueries();
  }
  const rows = await unmountRefreshFilter(filters);

  if (rows) {
    // Актуальный ответ первой страницы полностью заменяет строки таблицы.
    state.items = rows;
  }
};

/**
 * Обновляет операции в локальных строках онлайн-доски МО.
 * @param newOperations - Актуальные операции после изменения отметок.
 * @param taskId - Id строки МО, пришедший из таблицы.
 */
const updateOnlineBoardMOItemOperation = (
  newOperations: ModelOperation[],
  taskId: number
): void => {
  // Без taskId невозможно найти строку для локального обновления.
  if (!taskId) return;

  const task = state.items.find(el => el.metalloworkingDetalId === taskId);

  if (!task) return;

  task.detalTechProcess.operations = task.detalTechProcess.operations.map(
    operation => {
      // Ищем обновленную операцию по id текущей операции.
      const newOperation = newOperations.find(el => el.id === operation.id);

      if (!newOperation) {
        // Операции без изменений возвращаем новой ссылкой.
        return {
          ...operation
        };
      }

      // marks используются таблицей для отображения выполненного количества.
      operation.marks = newOperation.marks;

      const markCreated = newOperation.marks.reduce((acc, mark) => {
        // Забаненные отметки не участвуют в расчете выполнения.
        if (!mark.ban) return (acc += mark.kol);

        return acc;
      }, 0);

      return {
        ...operation,
        markCreated:
          markCreated >= task.actualCount ? task.actualCount : markCreated
      };
    }
  );
};

/**
 * Обрабатывает событие изменения операций из таблицы МО.
 * @param newOperations - Актуальные операции после изменения отметок.
 * @param taskId - Id строки МО.
 */
const unmountChangeOperations = (
  newOperations: ModelOperation[],
  taskId: number
): void => {
  // Обновляем локальный state без обращения к Pinia-store.
  updateOnlineBoardMOItemOperation(newOperations, taskId);
};

const unmountSelectColumn = (cols: Set<tablesEnumConfig>): void => {
  state.selectedColumns = cols;
};

const handleCloseSelectColumns = (): void => {
  state.selectedColumns = new Set();
  handleClose();
};

const handleSaveConfig = async (
  results: ITableSettingsItems<tablesEnumConfig>[] = state.exportColumns
): Promise<void> => {
  const items: ITableConfigItem[] = [];

  results.forEach(item => {
    // Колонки без field не сохраняются в пользовательский configTable.
    if (item.field === undefined) return;

    items.push({
      columnName: item.field,
      isShow: state.selectedColumns.has(item.field),
      position: item.position
    });
  });

  await tableStore.setConfigTable('metalworking_deficit_by_assemble', items);

  syncExportColumnsByConfig(items);

  handleCloseSelectColumns();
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

/**
 * Обновляет поисковую строку и перезагружает первую страницу.
 * @param q - Строка поиска из таблицы.
 */
const handleSearch = async (q: string): Promise<void> => {
  state.searchString = q.trim();
  state.page = 0;
  state.loader = true;
  syncQueries();
  const rows = await unmountRefreshFilter();

  if (rows) {
    // Поиск всегда загружает первую страницу заново.
    state.items = rows;
  }
};

/**
 * Обновляет сортировку таблицы МО и перезагружает первую страницу данных.
 * @param items - Активные состояния сортируемых заголовков.
 */
const unmountChangeSortTh = async (
  items: ITableSortThItem<TCalculatedCreatedAndNeedTimeProductionDelaySortField>[]
): Promise<void> => {
  // Сохраняем только разрешенные для МО поля сортировки.
  state.sortThColumns = items;

  // При смене сортировки всегда возвращаем пользователя на первую страницу.
  state.page = 0;
  state.loader = true;
  const rows = await unmountRefreshFilter();

  if (rows) {
    // Новая сортировка полностью заменяет текущий список.
    state.items = rows;
  }
};

/**
 * Загружает следующую страницу при скролле таблицы.
 * @param event - Событие скролла из таблицы.
 */
const handlePaginate = (event: Event): void => {
  const paginationFetch = async () => {
    try {
      state.isPaginating = true;
      state.page++;

      const rows = await unmountRefreshFilter();

      if (rows) {
        // Следующая страница добавляется к уже загруженным строкам.
        state.items = state.items.concat(rows);
      }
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

onUnmounted(() => {
  state.items = [];
});
</script>

<style scoped>
.header-block {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  max-height: 98px;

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
  background-color: var(--surface-overlay);
  padding: 15px;
  border-radius: 5px;
  overflow: auto;

  height: calc(100vh - 285px);
}

.online-board__table {
  height: calc(100vh - 320px);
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
