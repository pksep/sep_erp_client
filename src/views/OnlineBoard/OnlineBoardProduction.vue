<template>
  <BasePage
    id="online-tablo"
    data-testid="OnlineBoardProduction-main"
    data-tour-id="OnlineBoardProduction-main"
    @unmount-support="startThisTour"
  >
    <template #title>Онлайн табло по ПЗ</template>

    <div>
      <div class="header-block">
        <BoardFilters
          v-model:settings="isOpen"
          data-testid="OnlineBoard-boardFilters"
          data-tour-id="OnlineBoard-boardFilters"
          tooltip-text-date="Требуемое время готовности"
          :initial-filters="initialFilters"
          :is-disabled="isDisabledFilter"
          :type="OnlineBoardEnum.onlineBoardProduction"
          :working-type="state.workingType"
          @unmount="handleFilters"
        />
      </div>

      <div class="online-tablo__excel-layout">
        <div class="online-tablo__row">
          <div class="content-block">
            <YSwitch
              class="switch"
              data-tour-id="OnlineBoard-SwitchType"
              theme="contrast"
              :default-value="state.defaultWorkingLabel"
              :disabled="isDisabledFilter"
              :items="types"
              @change="filterTypeWorkers"
            />
            <OperationTableProduction
              ref="excelTable"
              class="online-board__table"
              data-testid="OnlineBoard-operationTable"
              data-tour-id="OnlineBoard-operationTable"
              :is-error-fetch="state.isErrorFetch"
              :is-loading="state.isLoading"
              :is-paginating="state.isPaginating"
              :items="getOnlineBoardItems"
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
              @unmount-dbclick="dbClickRows"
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

        <div
          class="action-buttons no-print"
          data-testid="OnlineBoard-btnControl"
        >
          <HtmlTablePrintControl
            button-size="small"
            data-testid="OnlineBoard-PrintButton"
            data-tour-id="OnlineBoard-PrintButton"
            print-target="#online-tablo"
            side-panel-target=".content-block"
            :column-definitions="excelTable?.excelColumnDefinitions ?? {}"
            :disabled="isOpen || state.isLoading || state.isErrorFetch"
            :print-action="printPage"
            :selection-key="`views/OnlineBoard/OnlineBoardProduction:print:${state.workingType}`"
          />

          <TableExcelExportControl
            ref="excelExport"
            data-testid="OnlineBoardProduction-ExcelExport"
            data-tour-id="OnlineBoardProduction-ExcelExport"
            disabled-reason="Дождитесь загрузки таблицы и закройте настройки видимости"
            side-panel-target=".content-block"
            side-panel
            :column-definitions="excelTable?.excelColumnDefinitions ?? {}"
            :create-request="createExcelExportRequest"
            :disabled="isOpen || state.isLoading || state.isErrorFetch"
            :selection-key="`views/OnlineBoard/OnlineBoardProduction:excel:${state.workingType}`"
            @selection-change="
              selectedExcelColumns = $event as Set<tablesEnumConfig>
            "
          />
        </div>
      </div>
    </div>
  </BasePage>

  <ModalOneProductionTaskNew
    :id="state.selectProductionTaskId"
    :open="state.isShowProductionModal"
    @unmount-close="unmountCloseModal"
  />
</template>

<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import { ref, useTemplateRef } from 'vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  CreateOnlineBoardProductionExcelExportSchema,
  ExcelExportReportType,
  type CreateOnlineBoardProductionExcelExport
} from '@pksep/zod-shared';
import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import { printTableSafely } from '@/utils/print/print-html-safely';
import {
  ModelOperation,
  ProductionPlanSortField,
  StockOrderType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import OperationTableProduction from '@/components/OnlineBoard/OperationTableProduction.vue';
import { isAbortError, showMessage } from '@/utils';
import { useTour } from '@/extensions/use-tour';
import {
  onlineBoardProductionColumnTourSelectors,
  onlineBoardProductionFooterTourSelectors,
  onlineBoardProductionHeaderServiceTourSelector,
  onlineBoardProductionSearchTourSelector,
  onlineBoardProductionTour
} from './online-board-production.tour';
import { OnlineBoardEnum } from '@/utils/enums';
import {
  IFilterObject,
  IOnlineBoardProductionItem,
  IOnlineBoardProductionTask
} from '@/components/OnlineBoard/interfaces/interface';
import BoardFilters from '@/components/OnlineBoard/BoardFilters.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import useSwitch from '@/extensions/use-switch';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import { getTimeForRequest } from '@/utils/date/default-date';
import ModalOneProductionTaskNew from '@/components/Production/ModalOneProductionTaskNew.vue';
import useExportTable from '@/UI/ExportTable/extensions/use-export-table';
import { ITableConfigItem } from '@/stores/interfaces/tables';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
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
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import useProductionTask from '@/api/production-task';
import useSignal from '@/extensions/use-signal';

const { types, handleSwitch } = useSwitch([
  {
    label: 'Металлообработка',
    value: StockOrderType.metall
  },
  {
    label: 'Сборка',
    value: StockOrderType.ass
  }
]);

const tableStore = useTablesStore();
const { configTables, isSending } = storeToRefs(tableStore);
const { isOpen, handleOpen, handleClose } = useExportTable();
const { setQueries } = useFilters();
const { fetchOnlineBoardProduction } = useProductionTask();
const { signal, createUpdateDataSignal } = useSignal();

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
      position: 0,
      disabled: true
    },

    {
      label: 'Номер ПЗ',
      field: tablesEnumConfig.productionTaskId,
      position: 1,
      disabled: true
    },

    {
      label: 'Дата выполнения',
      field: tablesEnumConfig.productionTaskDueDate,
      position: 2,
      disabled: true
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
      label: 'Начало работ',
      field: tablesEnumConfig.startTime,
      position: 6
    },
    {
      label: 'Просрочка готовности начала работ, ч',
      field: tablesEnumConfig.workStartReadinessDelay,
      position: 7
    },
    {
      label: 'Просрочка расчётного начала работ, ч',
      field: tablesEnumConfig.calculatedStartTimeDelay,
      position: 7
    },

    {
      label: 'Наименование',
      field: tablesEnumConfig.name,
      position: 7
    },

    {
      label: 'Требуемое время готовности',
      field: tablesEnumConfig.calculatedCreateTime,
      position: 10
    },

    {
      label: 'Расчетная дата изготовления',
      field: tablesEnumConfig.calculateNeedsTime,
      position: 11
    },

    {
      label: 'Дата требуемой готовности склада',
      field: tablesEnumConfig.warehouseReadinessDate,
      position: 12
    },

    {
      label: 'Просрочка изготовления, ч',
      field: tablesEnumConfig.productionDelay,
      position: 13
    },

    {
      label: 'Заказано по ПЗ',
      field: tablesEnumConfig.deficitByCurrentProductionTask,
      position: 14
    },

    {
      label: 'Заказано по всем ПЗ',
      field: tablesEnumConfig.deficitByProductionTask,
      position: 15
    },

    {
      label: 'Заказано на производстве',
      field: tablesEnumConfig.ordered,
      position: 16
    },

    {
      label: 'Операции',
      field: tablesEnumConfig.operationList,
      position: 19
    },

    {
      label: '1 шт',
      field: tablesEnumConfig.totalTimePerItem,
      position: 20,
      rowspan: 3,
      disabled: true
    },

    {
      label: 'Все',
      field: tablesEnumConfig.totalTime,
      position: 21,
      disabled: true
    },

    {
      label: 'Оставшиеся',
      field: tablesEnumConfig.totalRemainingTime,
      position: 22,
      disabled: true
    }
  ];

  if (workingType === StockOrderType.ass) {
    // Эти колонки доступны только для сборки.
    items.splice(8, 0, {
      label: 'Тип',
      field: tablesEnumConfig.entityType,
      position: 8
    });

    items.splice(15, 0, {
      label: 'Готово к комплектации',
      field: tablesEnumConfig.readyToComplect,
      position: 17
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
  // Копия защищает базовые настройки от мутаций TableSettings.
  return createDefaultExportColumns(workingType).map(column => ({ ...column }));
};

/**
 * Возвращает поля колонок, которые должны быть видимы по умолчанию.
 * @param workingType - Текущий тип работ онлайн-доски по ПЗ.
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
 * Создает дефолтную сортировку производственной онлайн-доски.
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
        sortField: ProductionPlanSortField.productionDelay,
        sortDesc: undefined
      },
      {
        sortField: ProductionPlanSortField.calculatedStartTimeDelay,
        sortDesc: undefined
      }
    ];
  };

const state = reactive({
  page: 0,
  searchString: props.q || '',
  workingType: props.orderType || StockOrderType.metall,
  defaultWorkingLabel: 'Металлообработка',
  historySearch: null,
  itemReadyToComplectationIds: [],
  selectProductionTaskId: null,
  isShowProductionModal: false,
  filters: null,
  totalTime: 0,
  totalTimePerItem: 0,
  totalRemainingTime: 0,
  items: [],
  isLoading: true,
  isPaginating: false,
  isErrorFetch: false,
  itemsTotalCount: 0,
  selectedColumns: new Set() as Set<tablesEnumConfig>,
  exportColumns: cloneDefaultExportColumns(
    props.orderType || StockOrderType.metall
  ),
  sortThColumns: createDefaultSortThColumns()
});

/**
 * Сбрасывает сортировку производственной онлайн-доски до дефолтного состояния.
 */
const resetSortThColumnsToDefault = (): void => {
  // Новый массив нужен, чтобы не переиспользовать мутированное состояние таблицы.
  state.sortThColumns = createDefaultSortThColumns();
};

/**
 * Поддерживает permalink страницы: состояние фильтров и поиска всегда
 * отражается в query параметрах текущего маршрута.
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
const getProductionConfig = (): ITableConfigItem[] => {
  // Конфиг может быть еще не загружен, поэтому используем пустой массив.
  return (configTables.value?.online_board_production ??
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
  config: ITableConfigItem[] = getProductionConfig()
): void => {
  // При отсутствии конфига используем дефолтный порядок текущего типа работ.
  state.exportColumns =
    config.length > 0
      ? createExportColumnsByConfig(config)
      : cloneDefaultExportColumns(state.workingType);
};

const sortedColumns = computed<ITableConfigItem[]>(() => {
  // visibleColumns и TableSettings используют одинаковую сортировку.
  return sortTableConfigByPosition(getProductionConfig());
});

/**
 * Проверяет видимость колонки по сохраненному конфигу.
 * @param field - Поле колонки таблицы.
 * @returns true, если колонку нужно показывать.
 */
const getProductionColumnVisibleState = (field: tablesEnumConfig): boolean => {
  const configItem = getProductionConfig().find(item => {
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
  if (sortedColumns.value.length === 0) {
    // Без пользовательского конфига показываем локальный дефолт страницы.
    return getDefaultVisibleColumns(state.workingType);
  }

  // В таблицу передаются колонки в том же порядке, что и в TableSettings.
  return state.exportColumns.flatMap(column => {
    if (column.field === undefined) return [];

    // Скрытые пользователем колонки исключаются из sort-arr и таблицы.
    if (!getProductionColumnVisibleState(column.field)) return [];

    return [column.field];
  });
});

/**
 * Возвращает селекторы тура для колонки онлайн-табло по ПЗ.
 * @param column - Колонка таблицы.
 * @returns Список селекторов тура для указанной колонки.
 */
const getOnlineBoardProductionColumnTourSelectors = (
  column: tablesEnumConfig
): string[] => {
  // Берем один селектор или массив селекторов из карты колонок тура.
  const selectors = onlineBoardProductionColumnTourSelectors[column];

  // Приводим значение к массиву и убираем отсутствующие селекторы.
  return [selectors]
    .flat()
    .filter((selector): selector is string => Boolean(selector));
};

/**
 * Формирует порядок табличных шагов тура по текущей структуре заголовка.
 * @returns Селекторы шагов таблицы в порядке показа тура.
 */
const orderedOnlineBoardProductionTableTourSelectors = computed<string[]>(
  () => {
    // Поиск должен показываться перед всеми элементами заголовка таблицы.
    const tableSelectors: string[] = [
      onlineBoardProductionSearchTourSelector,
      onlineBoardProductionHeaderServiceTourSelector
    ];

    visibleColumns.value.forEach(column => {
      // Все колонки идут после единого меню действий в пользовательском порядке.
      tableSelectors.push(
        ...getOnlineBoardProductionColumnTourSelectors(column)
      );
    });

    return tableSelectors;
  }
);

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
    [tablesEnumConfig.productionDelay, ProductionPlanSortField.productionDelay],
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

const orderedOnlineBoardProductionTour = computed(() =>
  createOrderedTour({
    columnSelectors: onlineBoardProductionColumnTourSelectors,
    footerSelectors: onlineBoardProductionFooterTourSelectors,
    orderedColumns: visibleColumns.value,
    orderedSelectors: orderedOnlineBoardProductionTableTourSelectors.value,
    stepFilter: step => {
      // Шаги с forType показываются только для подходящего типа производства.
      if (step.options?.forType) {
        return step.options.forType === state.workingType;
      }

      // Шаги без forType являются общими.
      return true;
    },
    tour: onlineBoardProductionTour
  })
);

const { startThisTour } = useTour(
  'online-board-production',
  orderedOnlineBoardProductionTour
);

watch(
  () => configTables.value?.online_board_production,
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

/**
 * Формирует плоский список строк, сразу дополняя изделие данными его ПЗ.
 * @returns Строки таблицы без промежуточных строк производственного задания.
 */
const getOnlineBoardItems = computed<IOnlineBoardProductionItem[]>(() =>
  // Каждое изделие становится единственной самостоятельной строкой таблицы.
  (state.items as IOnlineBoardProductionTask[]).flatMap((item, itemIndex) => {
    console.log(item.production);
    // Копия массива сохраняет исходный порядок данных в состоянии страницы.
    return [...item.production]
      .sort((firstItem, secondItem) => firstItem.idx - secondItem.idx)
      .map(productionItem => ({
        // Данные изделия передаются в строку без отдельного объекта-заглушки ПЗ.
        ...productionItem,
        calculateNeedsTime: item.calculateNeedsTime,
        calculatedCreateTime: item.calculatedCreateTime,
        dueData: item.due_data,
        isHasIncorrectDate: item.isHasIncorrectDate,
        isHasMaterial: item.isHasMaterial,
        number: itemIndex + 1,
        productionDelay: item.productionDelay,
        productionTaskId: item.id,
        startTimeDelay: item.startTimeDelay,
        calculatedStartTimeDelay: item.calculatedStartTimeDelay ?? null,
        workingType: item.working_type
      }));
  })
);

/**
 * Обновляет операции производственной позиции после изменения отметок.
 * @param newOperations - Актуальные операции, пришедшие из модального окна.
 * @param productionId - Id производственной позиции внутри ПЗ.
 */
const updateOnlineBoardProductionItemOperation = (
  newOperations: ModelOperation[],
  productionId: number
): void => {
  // Нулевой id не относится к реальной производственной позиции.
  if (productionId === 0) return;

  state.items.forEach(item => {
    // В одном ответе может быть несколько ПЗ с одной обновляемой позицией.
    const production = item.production?.find(el => el.id === productionId);

    if (!production) return;

    production.operations = production.operations.map(operation => {
      // Находим обновленную операцию по id текущей операции.
      const newOperation = newOperations.find(el => el.id === operation.id);

      if (!newOperation) {
        // Операции без изменений возвращаем новой ссылкой.
        return {
          ...operation
        };
      }

      // marks являются источником для пересчета выполненного количества.
      operation.marks = newOperation.marks;

      const markCreated = newOperation.marks.reduce((acc, mark) => {
        // Забаненные отметки не учитываются в выполненном количестве.
        if (!mark.ban) return (acc += mark.kol);

        return acc;
      }, 0);

      return {
        ...operation,
        markCreated
      };
    });
  });
};

/**
 * Обрабатывает событие изменения операций из таблицы.
 * @param newOperations - Актуальные операции после изменения отметок.
 * @param productionId - Id производственной позиции.
 */
const unmountChangeOperations = (
  newOperations: ModelOperation[],
  productionId: number
): void => {
  // Обновляем локальный state без обращения к Pinia-store.
  updateOnlineBoardProductionItemOperation(newOperations, productionId);
};

const unmountCloseModal = (): void => {
  state.isShowProductionModal = false;
};

/**
 * Открывает производственное задание, связанное со строкой изделия.
 * @param item - Плоская строка онлайн-доски.
 */
const dbClickRows = (item: IOnlineBoardProductionItem): void => {
  // В плоской строке id ПЗ хранится отдельно от id производственной позиции.
  if (!item.productionTaskId) return showMessage('', 'Произошла ошибка', 'w');

  state.selectProductionTaskId = item.productionTaskId;
  state.isShowProductionModal = true;
};

const unmountRefresh = async (): Promise<void> => {
  state.isLoading = true;
  state.items = state.items.concat(await unmountRefreshFilter());
};

/**
 * Загружает данные онлайн-доски ПЗ по текущим фильтрам и пагинации.
 * @param filters - Новые фильтры, если загрузка вызвана изменением фильтра.
 * @returns Строки текущей страницы для локального state.
 */
/** Общие фильтры сохраняют поиск, порядок и принадлежность текущей таблицы. */
const getTableFilters = () => ({
  workingType: state.workingType,

  typeOperationIds: state.filters.typeOperationIds,
  employeIds: state.filters.employeIds,
  range:
    state.filters.range?.start || state.filters.range?.end
      ? getTimeForRequest(state.filters.range)
      : { start: null, end: null },
  searchStr: state.searchString,
  byParents: state.filters.byParents,
  byOrder: state.filters.byOrder,
  childrenByProductionTaskIds: state.filters.childrenByProductionTaskIds || [],
  userByProductioinTask: state.filters.userByProductioinTask,
  isComplect: state.filters.isReadnessToComplectation || false,

  sort: state.sortThColumns.filter(item => item.sortDesc !== undefined)
});

const excelTable =
  useTemplateRef<InstanceType<typeof OperationTableProduction>>('excelTable');
const excelExport =
  useTemplateRef<InstanceType<typeof TableExcelExportControl>>('excelExport');
const selectedExcelColumns = ref<Set<tablesEnumConfig>>(new Set());
watch(isOpen, opened => {
  if (opened) excelExport.value?.closeColumnSelection();
});

/** Печатает производственное онлайн-табло с прежней версткой. */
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
      font_size: '10pt',
      maxWidth: 100,
      style: `
        @media print {
          * {
            overflow: visible !important;
            height: auto !important;
            position: static !important;
          }
          .operation-table-production__td {
            position: relative !important;
          }
          .operation-table-production__icon_time,
          .operation-table-production__icon_not-exist,
          .table-is-not-exist-time-icon__tooltip {
            position: absolute !important;
          }
          .operation-table-production__icon_time {
            left: 8px !important;
            bottom: 8px !important;
          }
          .operation-table-production__icon_not-exist,
          .table-is-not-exist-time-icon__tooltip {
            right: 8px !important;
            bottom: 8px !important;
          }
          body {
            zoom: 0.69;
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
): CreateOnlineBoardProductionExcelExport =>
  CreateOnlineBoardProductionExcelExportSchema.parse({
    reportType: ExcelExportReportType.onlineBoardProduction,
    columns,
    filters: {
      ...getTableFilters(),
      readyToComplectOnly: Boolean(state.filters.isReadnessToComplectation)
    }
  });

const unmountRefreshFilter = async (
  filters?: IFilterObject
): Promise<any[]> => {
  const oldCount = state.itemsTotalCount;
  const oldItemReadyToComplectationIds = state.itemReadyToComplectationIds;

  try {
    state.isErrorFetch = false;
    const currentSignal = createUpdateDataSignal();
    // Сохраняем signal, чтобы следующий запрос мог отменить текущий.
    signal.value = currentSignal;

    if (filters) {
      state.filters = filters;
      state.page = 0;
    }

    state.historySearch = null;
    const parametrs = {
      ...getTableFilters(),
      page: state.page,
      productionIds: undefined as number[] | undefined
    };

    if (filters?.byOrder?.orderId) {
      state.historySearch = {
        byOrder: {
          orderId: (filters?.byOrder.orderId as any)?.length
            ? filters?.byOrder.orderId
            : [filters?.byOrder.orderId]
        }
      };
    }

    if (state.workingType === StockOrderType.ass) {
      if (state.filters.isReadnessToComplectation) {
        /**
         * При инициализации с включенной "Готовностью к комплектации"
         * сначала получаем complect без фильтра, чтобы построить
         * корректный productionIds для основного запроса.
         */
        if (!state.page) {
          const initialRes = await fetchOnlineBoardProduction(
            {
              ...parametrs,
              productionIds: undefined,
              isComplect: false
            },
            currentSignal
          );

          if (currentSignal.aborted) return [];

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

    const res = await fetchOnlineBoardProduction(parametrs, currentSignal);

    if (currentSignal.aborted) return [];

    if (res) {
      state.itemsTotalCount = res.count;
      state.itemReadyToComplectationIds = res.complect;
      if (res.resultTime) {
        state.totalTime = res.resultTime.totalTime;
        state.totalTimePerItem = res.resultTime.totalTimePerItem;
        state.totalRemainingTime = res.resultTime.totalRemainingTime;
      }
    }

    return res?.rows || [];
  } catch (error) {
    if (isAbortError(error)) return;

    state.isErrorFetch = true;
    state.itemReadyToComplectationIds = oldItemReadyToComplectationIds;
    state.itemsTotalCount = oldCount;
    return [];
  } finally {
    state.isLoading = false;
    state.isPaginating = false;
  }
};

/**
 * Очищает данные таблицы и итоговые значения при пустой выборке.
 */
const clearPagination = (): void => {
  // После пустого complect возвращаем таблицу к состоянию первой страницы.
  state.itemReadyToComplectationIds = [];
  state.itemsTotalCount = 0;
  state.page = 0;
  state.items = [];
  state.totalTime = 0;
  state.totalTimePerItem = 0;
  state.totalRemainingTime = 0;
};

const unmountSelectColumn = (cols: Set<tablesEnumConfig>): void => {
  state.selectedColumns = cols;
};

const handleCloseSelectColumns = (): void => {
  state.selectedColumns = new Set();
  handleClose();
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
    getProductionConfig().map(item => [item.columnName, item])
  );
  const fullDefaultColumns = getFullDefaultExportColumns();
  const defaultConfig = fullDefaultColumns.flatMap(column => {
    const configItem = createPreservedConfigItem(column, savedConfig);

    // Колонки без field не входят в сохраненный конфиг.
    return configItem ? [configItem] : [];
  });
  const orderTemplate = sortTableConfigByPosition(
    getProductionConfig().length ? getProductionConfig() : defaultConfig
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

  await tableStore.setConfigTable('online_board_production', items);

  syncExportColumnsByConfig(items);

  handleCloseSelectColumns();
};

const handleFilters = async (filter?: IFilterObject): Promise<void> => {
  state.isLoading = true;
  if (filter) {
    state.filters = filter;
    syncQueries();
  }

  state.items = await unmountRefreshFilter(filter);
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

const handleSearch = async (q: string): Promise<void> => {
  state.searchString = q.trim();
  state.page = 0;
  state.isLoading = true;
  syncQueries();
  state.items = await unmountRefreshFilter();
};

/**
 * Обновляет сортировку таблицы и перезагружает первую страницу данных.
 * @param items - Активные состояния сортируемых заголовков.
 */
const unmountChangeSortTh = async (
  items: ITableSortThItem<ProductionPlanSortField>[]
): Promise<void> => {
  // Сохраняем порядок и направления сортировки, полученные из таблицы.
  state.sortThColumns = items;

  // При смене сортировки всегда возвращаем пользователя на первую страницу.
  state.page = 0;
  state.isLoading = true;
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
    itemsLength: state.items.length || 0,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

/**
 * Переключает тип работ производственной онлайн-доски и заново загружает таблицу.
 * @param choosed - Выбранный пункт переключателя.
 */
const filterTypeWorkers = async (
  choosed: ISwitchEmitItem<StockOrderType>
): Promise<void> => {
  state.workingType = handleSwitch(choosed);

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

onMounted(() => {
  state.defaultWorkingLabel =
    props.orderType === StockOrderType.ass ? 'Сборка' : 'Металлообработка';
  syncExportColumnsByConfig();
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
  background-color: var(--surface-overlay);
  padding: 15px;
  border-radius: 5px;
  height: calc(100vh - 285px);
  overflow: auto;
}

.online-board__table {
  height: calc(100vh - 365px);
}

.switch {
  width: fit-content !important;
  margin-bottom: 10px !important;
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
