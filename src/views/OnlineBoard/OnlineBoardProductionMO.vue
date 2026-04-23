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
        tooltip-text-date="Начало работ"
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
          :total-remaining-time="state.totalRemainingTime"
          :total-time="state.totalTime"
          :total-time-per-item="state.totalTimePerItem"
          :type-operation-id="state.filters?.typeOperationId"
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
              data-testid="OnlineBoardProductionMO-Content-WithFilters-Buttons-PrintButton"
              data-tour-id="OnlineBoardProductionMO-PrintButton"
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
import { boardProductionMOTour } from '@/views/OnlineBoard/board-production-mo.tour';
import { useOnboardingStore } from '@/stores/onboarding';
import useSelectTablePrint from '@/UI/ExportTable/extensions/use-export-table';
import { IExportTableItems } from '@/UI/ExportTable/interface/interface';
import { ITableConfigItem } from '@/stores/interfaces/tables';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import { handleScroll } from '@/utils/pagination';
import useFilters from '@/extensions/filters/use-filter';
import {
  buildOnlineBoardQueries,
  IOnlineBoardQueryProps,
  parseOnlineBoardFilters
} from '@/views/OnlineBoard/query';

useTour('board-production-mo', boardProductionMOTour);

const productionTaskStore = useProductionTaskStore();
const { clearOnlineBoardProductionMOItems } = productionTaskStore;
const { isOpen, handleOpen, handleClose } = useSelectTablePrint();
const tableStore = useTablesStore();
const { configTables, isSending } = storeToRefs(tableStore);
const { setQueries } = useFilters();

const onboardingStore = useOnboardingStore();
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
  exportColumns: IExportTableItems<tablesEnumConfig>[];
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
  exportColumns: [
    {
      label: '№',
      field: tablesEnumConfig.number
    },

    {
      label: 'Номер ПЗ сборки',
      field: tablesEnumConfig.relativeProductionTaskId
    },

    {
      label: 'Дата выполнения ПЗ',
      field: tablesEnumConfig.productionTaskDueDate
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
      label: 'Начало работ по ПЗ сборки',
      field: tablesEnumConfig.startTime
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
      label: 'Дефицит по ПЗ',
      field: tablesEnumConfig.deficitByProductionTask
    },

    {
      label: 'Заказано по ПЗ МО',
      field: tablesEnumConfig.orderedByProduction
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

const visibleColumns = computed<tablesEnumConfig[]>(
  () =>
    configTables.value?.metalworking_deficit_by_assemble
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || metalDeficitByAssembleTableConfig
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
      searchString: state.searchString,
      byParents: state.filters.byParents,
      productionIds: undefined,
      byOrder: state.filters.byOrder,
      childrenByProductionTaskIds:
        state.filters.childrenByProductionTaskIds || [],
      userByProductioinTask: state.filters.userByProductioinTask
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

const handleSaveConfig = async (): Promise<void> => {
  const items: ITableConfigItem[] = [];

  state.exportColumns.forEach(item => {
    items.push({
      columnName: item.field,
      isShow: state.selectedColumns.has(item.field)
    });
  });

  await tableStore.setConfigTable('metalworking_deficit_by_assemble', items);

  handleCloseSelectColumns();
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

const handleSearch = (q: string) => {
  state.searchString = q.trim();
  state.page = 0;
  state.loader = true;
  syncQueries();
  unmountRefreshFilter();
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

const startTour = () => {
  onboardingStore.runTour('board-production-mo');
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
  --export-table-offset: 540px;
}
</style>
