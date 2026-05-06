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
          :initial-filters="initialFilters"
          :is-disabled="isDisabledFilter"
          :tooltip-text-date="
            state.workingType === StockOrderType.ass
              ? 'Начало работ'
              : 'Требуемое время готовности'
          "
          :type="OnlineBoardEnum.onlineBoardProduction"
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
            data-tour-id="OnlineBoard-SwitchType"
            :default-value="state.defaultWorkingLabel"
            :disabled="isDisabledFilter"
            :items="types"
            @change="filterTypeWorkers"
          />
          <OperationTableProduction
            :key="state.keyOperationTable"
            data-testid="OnlineBoard-operationTable"
            data-tour-id="OnlineBoard-operationTable"
            :is-loading="state.isLoading"
            :is-paginating="state.isPaginating"
            :items="getOnlineBoardItems"
            :page="state.page"
            :search-string="state.searchString"
            :selected-columns="state.selectedColumns"
            :total-remaining-time="state.totalRemainingTime"
            :total-time="state.totalTime"
            :total-time-per-item="state.totalTimePerItem"
            :type-operation-ids="state.filters?.typeOperationIds"
            :working-type="state.workingType"
            @unmount-change-operations="unmountChangeOperations"
            @unmount-dbclick="dbClickRows"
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
    </div>
  </BasePage>

  <ModalOneProductionTaskNew
    :id="state.selectProductionTaskId"
    :open="state.isShowProductionModal"
    @unmount-close="unmountCloseModal"
  />
</template>

<script setup lang="ts">
import print from 'print-js';
import { v4 as uuidv4 } from 'uuid';
import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import {
  ModelOperation,
  onlineBoardProductionTableConfig,
  StockOrderType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import OperationTableProduction from '@/components/OnlineBoard/OperationTableProduction.vue';
import { showMessage } from '@/utils';
import { useTour } from '@/extensions/use-tour';
import { useOnboardingStore } from '@/stores/onboarding';
import { onlineBoardProductionTour } from './online-board-production.tour';
import { OnlineBoardEnum } from '@/utils/enums';
import { IFilterObject } from '@/components/OnlineBoard/interfaces/interface';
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
import { IExportTableItems } from '@/UI/ExportTable/interface/interface';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import { handleScroll } from '@/utils/pagination';
import useFilters from '@/extensions/filters/use-filter';
import {
  buildOnlineBoardQueries,
  IOnlineBoardQueryProps,
  parseOnlineBoardFilters
} from '@/views/OnlineBoard/query';

const { types, handleSwitch } = useSwitch([
  {
    label: 'Металлобработка',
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

const productionTaskStore = useProductionTaskStore();
const { startThisTour } = useTour(
  'online-board-production',
  [] // Инициализируем пустым, так как будем обновлять динамически
);
const onboardingStore = useOnboardingStore();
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
const state = reactive({
  page: 0,
  searchString: props.q || '',
  keyOperationTable: uuidv4(),
  workingType: props.orderType || StockOrderType.metall,
  defaultWorkingLabel: 'Металлообработка',
  historySearch: null,
  itemReadyToComplectationIds: [],
  selectProductionTaskId: null,
  isShowProductionModal: false,
  filters: null,
  openOrderFilter: false,
  totalTime: 0,
  totalTimePerItem: 0,
  totalRemainingTime: 0,
  items: [],
  isLoading: false,
  isPaginating: false,
  itemsTotalCount: 0,
  selectedColumns: new Set() as Set<tablesEnumConfig>,
  exportColumns: []
});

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

const visibleColumns = computed<tablesEnumConfig[]>(
  () =>
    configTables.value?.online_board_production
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || onlineBoardProductionTableConfig
);

const isDisabledFilter = computed(() => state.isLoading || state.isPaginating);

const getOnlineBoardItems = computed(() => {
  const tableData = [];

  state.items?.forEach((item, inx) => {
    tableData.push({
      productionCount: item?.production?.length || 1,
      dueData: item.due_data,
      id: item.id,
      number: inx + 1
    });
    item.production
      .sort((a, b) => a.idx - b.idx)
      .forEach(prod => {
        tableData.push({
          ...prod,
          calculateNeedsTime: item.calculateNeedsTime,
          calculatedCreateTime: item.calculatedCreateTime,
          workingType: item.working_type,
          isHasMaterial: item.isHasMaterial,
          isHasIncorrectDate: item.isHasIncorrectDate,
          productionTaskId: item.id
        });
      });
  });

  return tableData;
});

const unmountChangeOperations = (
  newOperations: ModelOperation[],
  taskId: number
): void => {
  productionTaskStore.updateOnlineBoardProductionItemOpeartion(
    newOperations,
    taskId
  );
};

const unmountCloseModal = (): void => {
  state.isShowProductionModal = false;
};

const dbClickRows = (item: any): void => {
  const { id: _id } = item;
  if (!_id) return showMessage('', 'Произошла ошибка', 'w');
  state.selectProductionTaskId = _id;
  state.isShowProductionModal = true;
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
    let range;

    if (state.filters.range?.start || state.filters.range?.end) {
      range = getTimeForRequest(state.filters.range);
    } else {
      range = {
        start: null,
        end: null
      };
    }

    const parametrs = {
      page: state.page,
      workingType: state.workingType,
      typeOperationIds: state.filters.typeOperationIds,
      employeIds: state.filters.employeIds,
      range: range,
      searchStr: state.searchString,
      productionIds: undefined,
      byParents: state.filters.byParents,
      byOrder: state.filters.byOrder,
      childrenByProductionTaskIds:
        state.filters.childrenByProductionTaskIds || [],
      userByProductioinTask: state?.filters?.userByProductioinTask,
      isComplect: state.filters.isReadnessToComplectation || false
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
          const initialRes =
            await productionTaskStore.fetchOnlineBoardProductionItems({
              ...parametrs,
              productionIds: undefined,
              isComplect: false
            });

          state.itemReadyToComplectationIds = initialRes?.complect || [];
        }

        if (!state.itemReadyToComplectationIds.length) {
          productionTaskStore.clearOnlineBoardProductionItems();
          return [];
        } else {
          parametrs.productionIds = state.itemReadyToComplectationIds;
        }
      }
    }

    const res =
      await productionTaskStore.fetchOnlineBoardProductionItems(parametrs);

    if (res) {
      state.itemsTotalCount = res.count;
      if (!state.page) {
        state.itemReadyToComplectationIds = res.complect;
      }
      if (res.resultTime) {
        state.totalTime = res.resultTime.totalTime;
        state.totalTimePerItem = res.resultTime.totalTimePerItem;
        state.totalRemainingTime = res.resultTime.totalRemainingTime;
      }
    }

    return res.rows || [];
  } finally {
    state.isLoading = false;
    state.isPaginating = false;
  }
};

const unmountOpenOrderFilter = (open: boolean): void => {
  state.openOrderFilter = open;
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

  await tableStore.setConfigTable('online_board_production', items);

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
      font_size: '10pt',
      maxWidth: 100,
      style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          position: static !important;
        }
        body {
          zoom: 0.69;
        }
        .no-print{
          display: none !important;
        }
      }
    `
    });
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

const handleSearch = async (q: string): Promise<void> => {
  state.keyOperationTable = uuidv4();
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
    itemsLength: state.items.length || 0,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const filterTypeWorkers = async (choosed: ISwitchEmitItem<StockOrderType>) => {
  state.workingType = handleSwitch(choosed);
  state.keyOperationTable = uuidv4();
  state.page = 0;
  state.isLoading = true;
  syncQueries();
  state.items = await unmountRefreshFilter();
};

const updateTour = () => {
  const steps = onlineBoardProductionTour.filter(step => {
    if (step.options?.forType) {
      return step.options.forType === state.workingType;
    }
    return true;
  });
  onboardingStore.registerTour('online-board-production', steps);
};

const setSelectedColumnOptions = (): void => {
  const items: IExportTableItems<tablesEnumConfig>[] = [
    {
      label: '№',
      field: tablesEnumConfig.number
    },

    {
      label: 'Номер ПЗ',
      field: tablesEnumConfig.productionTaskId
    },

    {
      label: 'Дата выполнения',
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
      field: tablesEnumConfig.deficitByCurrentProductionTask
    },

    {
      label: 'Заказано по всем ПЗ',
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
    items.splice(6, 0, {
      label: 'Тип',
      field: tablesEnumConfig.entityType
    });

    items.splice(7, 0, {
      label: 'Начало работ',
      field: tablesEnumConfig.startTime
    });

    items.splice(13, 0, {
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

watch(
  () => state.workingType,
  () => {
    updateTour();
    const oldExportColumns: IExportTableItems<tablesEnumConfig>[] = JSON.parse(
      JSON.stringify(state.exportColumns)
    );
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
  }
);

onMounted(() => {
  state.defaultWorkingLabel =
    props.orderType === StockOrderType.ass ? 'Сборка' : 'Металлообработка';
  updateTour();
  setSelectedColumnOptions();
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
  background-color: var(--white);
  padding: 15px;
  border-radius: 5px;
  /* height: calc(100vh - 340px); */
  overflow: auto;

  &.content-block-small {
    margin-left: 390px;
    width: calc(100% - 390px);
  }
}

.switch {
  width: fit-content !important;
  background-color: var(--background-light-color) !important;
  margin-bottom: 10px !important;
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
