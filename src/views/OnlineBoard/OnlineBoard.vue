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
        @unmount-open-order-filter="unmountOpenOrderFilter"
      />
    </div>

    <div class="online-tablo__row">
      <div
        class="content-block"
        :class="{ 'content-block-small': state.openOrderFilter }"
      >
        <YSwitch
          class="switch"
          data-tour-id="OnlineBoard-Switch"
          :default-value="state.switchDefaulValue"
          :disabled="isDisabledFilter"
          :items="types"
          @change="filterTypeWorkers"
        />
        <OperationTable
          :key="state.keyOperationTable"
          data-testid="OnlineBoard-operationTable"
          data-tour-id="OnlineBoard-Table"
          :is-loading="state.isLoading"
          :is-paginating="state.isPaginating"
          :items="state.items"
          :page="state.page"
          :search-string="state.searchString"
          :selected-columns="state.selectedColumns"
          :total-remaining-time="state.totalRemainingTime"
          :total-time="state.totalTime"
          :total-time-per-item="state.totalTimePerItem"
          :type-operation-ids="state.filters?.typeOperationIds"
          :working-type="state.workingType"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-pagination="handlePaginate"
          @unmount-search="handleSearch"
        />
      </div>

      <ShiftTransition>
        <ExportTable
          v-if="isOpen"
          class="online-tablo__select"
          :check-columns="state.selectedColumns"
          :columns="state.exportColumns"
          @unmount-cancel="handleCloseSelectColumns"
          @unmount-select="unmountSelectColumn"
        >
          <template #description>
            Укажите какие столбцы будут отображаться в таблице
          </template>

          <template #active-button>
            <YButton
              class="online-tablo__button"
              data-testid="OnlineBoardProduction-Content-WithFilters-Buttons-PrintButton"
              data-tour-id="OnlineBoardProduction-PrintButton"
              size="small"
              :disabled="isSending"
              @click="handleSaveConfig"
            >
              Сохранить
            </YButton>
          </template>
        </ExportTable>
      </ShiftTransition>
    </div>

    <div class="action-buttons no-print" data-testid="OnlineBoard-btnControl">
      <YButton
        data-testid="OnlineBoard-PrintButton"
        data-tour-id="OnlineBoard-PrintButton"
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
import {
  computed,
  nextTick,
  reactive,
  onMounted,
  watch,
  onUnmounted
} from 'vue';
import OperationTable from '@/components/OnlineBoard/OperationTable.vue';
import { useProductionTaskStore } from '@/stores/production-task';
import {
  ModelOperation,
  onlineBoardTableConfig,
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
import { useOnboardingStore } from '@/stores/onboarding';
import { onlineBoardTour } from '@/views/OnlineBoard/online-board.tour';
import useExportTable from '@/UI/ExportTable/extensions/use-export-table';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import { IExportTableItems } from '@/UI/ExportTable/interface/interface';
import { ITableConfigItem } from '@/stores/interfaces/tables';
import { handleScroll } from '@/utils/pagination';
import useFilters from '@/extensions/filters/use-filter';
import {
  buildOnlineBoardQueries,
  IOnlineBoardQueryProps,
  parseOnlineBoardFilters
} from '@/views/OnlineBoard/query';

const productionTaskStore = useProductionTaskStore();
const onboardingStore = useOnboardingStore();
const tableStore = useTablesStore();
const { configTables, isSending } = storeToRefs(tableStore);

const { isOpen, handleOpen, handleClose } = useExportTable();
const { setQueries } = useFilters();

const updateTour = () => {
  const steps = onlineBoardTour.filter(step => {
    if (step.options?.forType) {
      return step.options.forType === state.workingType;
    }
    return true;
  });
  onboardingStore.registerTour('online-board', steps);
};

const startTour = () => {
  onboardingStore.runTour('online-board');
};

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

const state = reactive<{
  page: number;
  searchString: string;
  filters: IFilterObject | null;
  keyOperationTable: string;
  itemReadyToComplectationIds: number[];
  workingType: StockOrderType;
  switchDefaulValue: string;
  historySearch: any;
  openOrderFilter: boolean;
  totalTimePerItem: number;
  totalTime: number;
  isLoading: boolean;
  items: any[];
  isPaginating: boolean;
  totalRemainingTime: number;
  selectedColumns: Set<tablesEnumConfig>;
  exportColumns: IExportTableItems<tablesEnumConfig>[];
  itemsTotalCount: number;
}>({
  page: 0,
  searchString: props.q || '',
  filters: null,
  keyOperationTable: uuidv4(),
  itemReadyToComplectationIds: [],
  workingType: props.orderType || StockOrderType.metall,
  historySearch: null,
  items: [],
  openOrderFilter: false,
  switchDefaulValue: props.orderType
    ? swtichItems.find(item => item.value === props.orderType).label
    : StockOrderType.metall,
  totalTimePerItem: 0,
  totalTime: 0,
  isLoading: false,
  isPaginating: false,
  totalRemainingTime: 0,
  itemsTotalCount: 0,
  selectedColumns: new Set(),
  exportColumns: []
});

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

const visibleColumns = computed<tablesEnumConfig[]>(
  () =>
    configTables.value?.online_board
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || onlineBoardTableConfig
);

const isDisabledFilter = computed(() => state.isLoading || state.isPaginating);

watch(
  () => state.workingType,
  () => {
    updateTour();
  }
);

const tooltipForCalendar = computed(() => {
  if (state.workingType === StockOrderType.ass) {
    return 'Начало работ';
  } else {
    return 'Требуемое время готовности';
  }
});
const unmountOpenOrderFilter = (open: boolean): void => {
  state.openOrderFilter = open;
};

const unmountSelectColumn = (cols: Set<tablesEnumConfig>): void => {
  state.selectedColumns = cols;
};

const unmountRefreshFilter = async (
  filters?: IFilterObject
): Promise<any[]> => {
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

    let range = null;

    if (state.filters.range?.start || state.filters.range?.end) {
      range = getTimeForRequest(state.filters.range);
    }

    const parametrs = {
      page: state.page,
      workingType: state.workingType,
      typeOperationIds: state.filters.typeOperationIds,
      employeIds: state.filters.employeIds,
      range: range,
      searchStr: state.searchString,
      byParents: state.filters.byParents,
      productionIds: undefined,
      byOrder: state.filters.byOrder,
      childrenByProductionTaskIds:
        state.filters.childrenByProductionTaskIds || [],
      userByProductioinTask: state.filters.userByProductioinTask,
      isComplect: false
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
          const initialRes = await productionTaskStore.fetchOnlineBoardItems({
            ...parametrs,
            productionIds: undefined,
            isComplect: false
          });

          state.itemReadyToComplectationIds = initialRes?.complect || [];
        }

        if (!state.itemReadyToComplectationIds.length) {
          productionTaskStore.clearOnlineBoardItems();
          return [];
        } else {
          parametrs.productionIds = state.itemReadyToComplectationIds;
        }
      }
    }

    const res = await productionTaskStore.fetchOnlineBoardItems(parametrs);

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
  } finally {
    state.isLoading = false;
    state.isPaginating = false;
  }
};

const unmountChangeOperations = (
  newOperations: ModelOperation[],
  taskId: number
): void => {
  productionTaskStore.updateOnlineBoardItemOperation(newOperations, taskId);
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

const handlePaginate = (event: Event): void => {
  const paginationFetch = async () => {
    try {
      state.isPaginating = true;
      state.page++;
      state.items = state.items.concat(await unmountRefreshFilter());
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
  visibleColumns.value.forEach(item => {
    const existinsColumn = state.exportColumns.map(item => item.field);
    if (existinsColumn.includes(item)) {
      state.selectedColumns.add(item);
    }
  });

  handleOpen();
};

const handleSaveConfig = async (): Promise<void> => {
  const items: ITableConfigItem[] = [];

  state.exportColumns.forEach(item => {
    items.push({
      columnName: item.field,
      isShow: state.selectedColumns.has(item.field)
    });
  });

  await tableStore.setConfigTable('online_board', items);

  handleCloseSelectColumns();
};

const handleCloseSelectColumns = (): void => {
  state.selectedColumns = new Set();
  handleClose();
};

const filterTypeWorkers = async (item: ISwitchEmitItem<StockOrderType>) => {
  state.workingType = handleSwitch(item);
  let oldExportColumns: IExportTableItems<tablesEnumConfig>[];
  if (isOpen.value) {
    oldExportColumns = JSON.parse(JSON.stringify(state.exportColumns));
  }
  setSelectedColumnOptions();
  if (isOpen.value) {
    if (oldExportColumns.length !== state.exportColumns.length) {
      state.exportColumns.forEach(item => {
        if (oldExportColumns.find(el => el.field === item.field)) return;

        if (visibleColumns.value.includes(item.field))
          state.selectedColumns.add(item.field);
      });
    }
  }
  state.keyOperationTable = uuidv4();
  state.page = 0;
  state.isLoading = true;
  syncQueries();
  state.items = await unmountRefreshFilter();
};

const setSelectedColumnOptions = (): void => {
  const items: IExportTableItems<tablesEnumConfig>[] = [
    {
      label: '№',
      field: tablesEnumConfig.number
    },

    {
      label: 'Изображение',
      field: tablesEnumConfig.image
    },

    {
      label: 'Обозначение',
      field: tablesEnumConfig.designation
    },

    {
      label: 'Наименование',
      field: tablesEnumConfig.name
    },

    {
      label: 'Требуемое время готовности',
      field: tablesEnumConfig.calculatedCreateTime
    },

    {
      label: 'Расчетная дата изготовления',
      field: tablesEnumConfig.calculateNeedsTime
    },

    {
      label: 'Дата плановой готовности склада',
      field: tablesEnumConfig.warehouseReadinessDate
    },

    {
      label: 'Дата плановой отгрузки',
      field: tablesEnumConfig.dateShipment
    },

    {
      label: 'Заказано по ПЗ',
      field: tablesEnumConfig.deficitByProductionTask
    },

    {
      label: 'Заказано',
      field: tablesEnumConfig.ordered
    },

    {
      label: 'Операции (кол-вол)',
      field: tablesEnumConfig.operationsLength
    },

    {
      label: 'Операции',
      field: tablesEnumConfig.operationList
    },

    {
      label: '1 шт',
      field: tablesEnumConfig.totalTimePerItem
    },

    {
      label: 'Все',
      field: tablesEnumConfig.totalTime
    },

    {
      label: 'Оставшиеся',
      field: tablesEnumConfig.totalRemainingTime
    }
  ];

  if (state.workingType === StockOrderType.ass) {
    items.splice(4, 0, {
      label: 'Тип',
      field: tablesEnumConfig.entityType
    });

    items.splice(5, 0, {
      label: 'Начало работ',
      field: tablesEnumConfig.startTime
    });

    items.splice(11, 0, {
      label: 'Готово к комплектации',
      field: tablesEnumConfig.readyToComplect
    });
  }

  state.exportColumns = items;
};

watch(isOpen, () => {
  if (isOpen.value) {
    handleOpenSelectedVisible();
  } else {
    handleCloseSelectColumns();
  }
});

const printPage = () => {
  nextTick(() => {
    print({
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
        .no-print{
          display: none !important;
        }
      }
    `
    });
  });
};

onMounted(() => {
  state.isLoading = true;
  updateTour();
  setSelectedColumnOptions();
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
  background-color: var(--white);
  padding: 15px;
  border-radius: 5px;
  overflow: auto;
  height: calc(100vh - 340px);

  &.content-block-small {
    margin-left: 390px;
    width: calc(100% - 390px);
  }
}

.switch {
  width: fit-content;
  background-color: var(--background-light-color);
  margin-bottom: 10px;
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
  --export-table-offset: 540px;
}
</style>
