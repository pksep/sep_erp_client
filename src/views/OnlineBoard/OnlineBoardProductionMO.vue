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
        @unmount-open-order-filter="unmountOpenOrderFilter"
      />
    </div>

    <div class="online-tablo__row">
      <div
        class="content-block"
        :class="{ 'content-block-small': state.openOrderFilter }"
      >
        <OperationTableProductionMO
          :key="state.keyOperationTable"
          data-testid="OnlineBoard-operationTable"
          :is-loading="state.loader"
          :is-paginating="state.isPaginating"
          :items="state.getOnlineBoardItems"
          :page="state.page"
          :search-string="state.searchString"
          :selected-columns="state.selectedColumns"
          :sort-arr="visibleColumns"
          :total-remaining-time="state.totalRemainingTime"
          :total-time="state.totalTime"
          :total-time-per-item="state.totalTimePerItem"
          :type-operation-ids="state.filters?.typeOperationIds"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-pagination="handlePaginate"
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
      <YButton
        data-testid="OnlineBoard-PrintButton"
        data-tour-id="OnlineBoardProductionMO-PrintButton"
        size="small"
        @click="printPage"
      >
        <template v-slot:left-icon>
          <YIcon height="16" name="printer" width="16" />
        </template>
        Печать
      </YButton>
    </div>
  </BasePage>
</template>

<script setup lang="ts">
import print from 'print-js';
import { v4 as uuidv4 } from 'uuid';
import { computed, nextTick, onUnmounted, reactive, watch } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import {
  metalDeficitByAssembleTableConfig,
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

const productionTaskStore = useProductionTaskStore();
const { clearOnlineBoardProductionMOItems } = productionTaskStore;
const { isOpen, handleOpen, handleClose } = useSelectTablePrint();
const tableStore = useTablesStore();
const { configTables, isSending } = storeToRefs(tableStore);
const { setQueries } = useFilters();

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
    label: 'Начало работ по ПЗ сборки',
    field: tablesEnumConfig.startTime,
    position: 6
  },
  {
    label: 'Требуемое время готовности',
    field: tablesEnumConfig.calculatedCreateTime,
    position: 7
  },
  {
    label: 'Расчетная дата изготовления',
    field: tablesEnumConfig.calculateNeedsTime,
    position: 8
  },
  {
    label: 'Дефицит по ПЗ',
    field: tablesEnumConfig.deficitByProductionTask,
    position: 9
  },
  {
    label: 'Заказано по ПЗ МО',
    field: tablesEnumConfig.orderedByProduction,
    position: 10
  },
  {
    label: 'Заказано',
    field: tablesEnumConfig.ordered,
    position: 11
  },
  {
    label: 'Просрочка изготовления, ч',
    field: tablesEnumConfig.productionDelay,
    position: 12
  },
  {
    label: 'Операции (кол-во)',
    field: tablesEnumConfig.operationsLength,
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
];

/**
 * Создает независимую копию дефолтных колонок настроек.
 * @returns Колонки настроек в базовом порядке.
 */
const cloneDefaultExportColumns =
  (): ITableSettingsItems<tablesEnumConfig>[] => {
    // Копия нужна, чтобы state не мутировал общий дефолтный массив.
    return defaultExportColumns.map(column => ({ ...column }));
  };

const state = reactive<{
  page: number;
  searchString: string;
  filters: IFilterObject | null;
  keyOperationTable: string;
  getOnlineBoardItems: any;
  itemReadyToComplectationIds: number[];
  itemsTotalCount: number;
  switchDefaulValue: string;
  historySearch: any;
  loader: boolean;
  isPaginating: boolean;
  openOrderFilter: boolean;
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
  keyOperationTable: uuidv4(),
  getOnlineBoardItems: computed(
    () => productionTaskStore.getOnlineBoardProductionMOItems
  ),
  itemReadyToComplectationIds: [],
  historySearch: null,
  loader: true,
  isPaginating: false,
  openOrderFilter: false,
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

  // Итоговый массив должен иметь position в соответствии с реальным индексом.
  return [...configColumns, ...missedColumns].map((column, index) => ({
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

const visibleColumns = computed<tablesEnumConfig[]>(() => {
  // Пока конфиг не загружен, используем дефолтный набор колонок.
  if (sortedColumns.value.length === 0)
    return metalDeficitByAssembleTableConfig;

  // Отображаем только включенные пользователем колонки.
  return sortedColumns.value
    .filter(item => item.isShow)
    .map(item => item.columnName);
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

const unmountOpenOrderFilter = (open: boolean): void => {
  state.openOrderFilter = open;
};

const unmountRefreshFilter = async (filters?: IFilterObject) => {
  try {
    if (filters) {
      state.filters = filters;
      state.keyOperationTable = uuidv4();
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

    const range = getTimeForRequest(state.filters.range);

    const parametrs = {
      page: state.page,
      typeOperationIds: state.filters.typeOperationIds,
      employeIds: state.filters.employeIds,
      range: range,
      assembleIds: [],
      isOnlyDetalId: false,
      searchString: state.searchString,
      byParents: state.filters.byParents,
      byOrder: state.filters.byOrder,
      childrenByProductionTaskIds:
        state.filters.childrenByProductionTaskIds || [],
      sort: state.sortThColumns.filter(item => item.sortDesc !== undefined)
    };

    const res =
      await productionTaskStore.fetchOnlineBoardProductionMOItems(parametrs);

    if (res) {
      state.itemsTotalCount = res.count;
      state.itemReadyToComplectationIds = res.complect;
      state.totalTimePerItem = res.time?.totalTimePerItem;
      state.totalTime = res.time?.totalTime;
      state.totalRemainingTime = res.time?.totalRemainingTime;
    }
  } finally {
    state.loader = false;
  }
};

const handleFilters = async (filters?: IFilterObject): Promise<void> => {
  state.loader = true;
  if (filters) {
    state.filters = filters;
    syncQueries();
  }
  await unmountRefreshFilter(filters);
};

const unmountChangeOperations = (
  newOperations: ModelOperation[],
  taskId: number
): void => {
  productionTaskStore.updateOnlineBoardItemOperation(newOperations, taskId);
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

const handleSearch = (q: string) => {
  state.searchString = q.trim();
  state.page = 0;
  state.loader = true;
  syncQueries();
  unmountRefreshFilter();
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
  await unmountRefreshFilter();
};

const handlePaginate = (event: Event): void => {
  const paginationFetch = async () => {
    try {
      state.isPaginating = true;
      state.page++;
      console.log(state.itemsTotalCount, state.getOnlineBoardItems);

      await unmountRefreshFilter();
    } finally {
      state.isPaginating = false;
    }
  };

  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.itemsTotalCount,
    itemsLength: state.getOnlineBoardItems?.length || 0,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const printPage = () => {
  nextTick(() => {
    print({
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
        .no-print{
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

onUnmounted(() => {
  clearOnlineBoardProductionMOItems();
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
  background-color: var(--white);
  padding: 15px;
  border-radius: 5px;
  overflow: auto;

  /*height: calc(100vh - 340px);*/

  &.content-block-small {
    margin-left: 390px;
    width: calc(100% - 390px);
  }
}

.action-buttons {
  display: flex;
  justify-content: end;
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
</style>
