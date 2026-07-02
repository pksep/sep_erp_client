<template>
  <div data-testid="OperationTableProduction-root">
    <YTable
      class="operation-table"
      data-testid="OperationTableProduction-table"
      :column-count="dynamicCountColumn"
      @unmount-scroll="handlePaginate"
    >
      <template #colspan>
        <col
          v-for="column in sortedColgroupItems"
          :key="column.key"
          :class="{ 'no-print': column.type === 'service' }"
          :style="{ width: `${column.width}px` }"
        />
      </template>
      <template #head>
        <YHeadTableRow data-testid="OperationTableProduction-theadRow">
          <template v-for="headItem in sortedHeaderItems" :key="headItem.key">
            <YTableTh
              v-if="headItem.type === 'service'"
              class="no-print"
              rowspan="2"
              style="height: 30px"
              :data-testid="headItem.dataTestId"
              :data-tour-id="headItem.dataTourId"
            />

            <component
              :is="
                renderHeaderLabel(
                  headItem.column,
                  selectedColumns?.has(headItem.column.key) ?? false,
                  headItem.colspan
                )
              "
              v-else-if="headItem.type === 'column'"
            />

            <YTableTh
              v-else
              class="operation-table__th operation-table__th_time"
              data-testid="OperationTableProduction-thExecutionTime"
              style="height: 30px"
              :class="{
                'selected-th': timeColumnItems.some(column =>
                  selectedColumns?.has(column.key)
                )
              }"
              :colspan="timeColumnItems.length"
            >
              Время выполнения ч/мин.
            </YTableTh>
          </template>
        </YHeadTableRow>

        <YHeadTableRow
          class="operation-table__head-row operation-table__head-row_time"
          data-testid="OperationTableProduction-theadRow-2"
        >
          <component
            :is="
              renderHeaderLabel(
                column,
                selectedColumns?.has(column.key) ?? false
              )
            "
            v-for="column in timeColumnItems"
            :key="column.key"
          />
        </YHeadTableRow>
      </template>

      <template #search>
        <YSearch
          v-model="state.searchString"
          data-testid="OperationTable-SearchInput"
          data-tour-id="OperationTable-SearchInput"
          placeholder="Поиск по обозначению и наименованию"
          style="width: 590px"
          show-history
          @choosed="handleSearch"
          @enter="handleSearch"
        />
      </template>

      <template #body>
        <template v-if="isLoading">
          <YTableRow v-for="l in 15" :key="l" class="operation-table__row">
            <YTableTd
              v-for="column in sortedColgroupItems"
              :key="column.key"
              class="operation-table__td"
              :class="
                column.type === 'column'
                  ? getSkeletonCellClass(column.columnKey)
                  : []
              "
            >
              <YSkeleton
                class="operation-table__skeleton"
                :class="
                  column.type === 'column'
                    ? getSkeletonClass(column.columnKey)
                    : []
                "
              />
            </YTableTd>
          </YTableRow>
        </template>

        <template v-else>
          <YTableRow
            v-for="(productionItem, inx) of props.items"
            :key="`${productionItem.id}_${inx}`"
            class="td-row operation-table__row"
            data-testid="OperationTableProduction-tbodyRow"
          >
            <template v-if="productionItem.productionCount">
              <!-- Действия -->
              <YTableTd
                class="center no-print"
                data-testid="OperationTable-Popover"
                :rowspan="productionItem.productionCount + 1"
                @click="openPopover(`${productionItem.id}-${inx}`)"
                @click.stop
              >
                <div class="center_block">
                  <YPopover
                    tooltip="Производственные задания"
                    :is-show="state.openPopover[`${productionItem.id}-${inx}`]"
                    :options="[
                      {
                        value: 'Производственные задания',
                        function: () => dbClick(productionItem)
                      }
                    ]"
                    @close="
                      () =>
                        (state.openPopover[`${productionItem.id}-${inx}`] =
                          false)
                    "
                  />
                </div>
              </YTableTd>

              <template
                v-for="column in sortedProductionColumnItemsBody"
                :key="column.key"
              >
                <component
                  :is="
                    column.render({
                      productionItem,
                      inx,
                      rowspan: productionItem.productionCount + 1
                    })
                  "
                />
              </template>
            </template>

            <template v-else-if="!!productionItem.id">
              <!-- Действия -->
              <YTableTd
                class="center border-left no-print"
                data-testid="OperationTable-Popover"
                :rowspan="1"
                @click.stop="togglePopover(inx, $event)"
              >
                <div class="center_block">
                  <YPopover
                    tooltip="Заказы"
                    :is-show="statePopover.popoverOpen[inx]"
                    :options="[
                      {
                        value: 'Заказы',
                        function: () => openShipments(productionItem)
                      }
                    ]"
                    @click.stop="togglePopover(inx, $event)"
                    @close="closePopover(inx)"
                  />
                </div>
              </YTableTd>

              <template
                v-for="column in sortedColumnItemsBody"
                :key="column.key"
              >
                <component
                  :is="column.render({ productionItem, inx, rowspan: 1 })"
                />
              </template>
            </template>
          </YTableRow>

          <YTableRow v-if="isPaginating" class="operation-table__row">
            <YTableTd
              v-for="column in sortedColgroupItems"
              :key="column.key"
              class="operation-table__td"
              :class="
                column.type === 'column'
                  ? getSkeletonCellClass(column.columnKey)
                  : []
              "
            >
              <YSkeleton
                class="operation-table__skeleton"
                :class="
                  column.type === 'column'
                    ? getSkeletonClass(column.columnKey)
                    : []
                "
              />
            </YTableTd>
          </YTableRow>

          <YTableRow
            v-if="props.items.length"
            id="result-row"
            class="td-row operation-table__row operation-table__row_result result-row"
            data-testid="OperationTable-tbodyRow"
          >
            <YTableTd
              v-for="cell in resultRowCells"
              :key="cell.key"
              class="operation-table__td"
              :class="cell.classes"
              :colspan="cell.colspan"
            >
              {{ cell.value }}
            </YTableTd>
          </YTableRow>
        </template>
      </template>
    </YTable>

    <ModalCbed
      :id="state.selectCbed?.id"
      :data-testid="`OperationTableProduction-ModalCbed${state.selectCbed?.id}`"
      :open="state.openCbed"
      @unmount-close="unmountCloseModal"
    />
    <ModalProduct
      :id="state.selectProduct?.id"
      :data-testid="`OperationTableProduction-ModalProduct${state.selectProduct?.id}`"
      :open="state.openProduct"
      @unmount-close="unmountCloseModal"
    />
    <ModalDetal
      :id="state.selectDetal?.id"
      :data-testid="`OperationTableProduction-ModalDetal${state.selectDetal?.id}`"
      :open="state.openDetal"
      @unmount-close="unmountCloseModal"
    />

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :id="state.entityIdForShipment"
      :key="state.shipmentKey"
      :type="state.entityTypeForShipment"
    />

    <ModalOperationPathMetaloworking
      :data-testid="`OperationTable-PrintControls-ModalOperationPathMetaloworking${state.keyOperationPathModal}`"
      :metaloworking-id="state.metaloworkingId"
      :open="state.showOperationPathModal"
      @unmount-change-operations="unmountChangeOperations"
      @unmount-close="closeOperationModal"
      @unmount-mark-ban="unmountBanMark"
    />

    <ModalOperationPath
      :assembleId="state.assembleId"
      :data-testid="`OperationTable-PrintControls-ModalOperationPath${state.assembleId}`"
      :open="state.isShowAssembleOperationModal"
      @unmount-change-options="unmountChangeOperations"
      @unmount-close="closeOperationModal"
    />

    <ModalOperationByPt
      :entity-id="state.selectedEntityId"
      :entity-type="state.selecteEntityType"
      :open="state.isShowOperationByPtModal"
      :operation-id="state.selectedId"
      :production-task-id="state.selectProductionTaskId"
      @unmount-close="unmountCloseModal"
    />

    <ModalProductionTaskByParents
      :id="state.selectedId"
      :open="state.isShowProductionTaskByParentsModal"
      :type="state.selecteEntityType"
      @unmount-close="unmountCloseModal"
    />

    <ModalOneProductionTaskNew
      :id="state.selectProductionTaskId"
      :open="state.isShowProductionTaskModal"
      @unmount-close="unmountCloseModal"
    />

    <ModalWorkersForIzd
      :izd="state.workersForIzd"
      :open="state.isShowWorkersForIzd"
      :type="state.workersForIzd?.type"
      @unmount-close="unmountCloseModal"
    />

    <ModalShipments
      :id-shipments="state.selectedId"
      :open="state.isShowShipmentsModal"
      @unmount-close="unmountCloseModal"
    />

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import {
  computed,
  defineAsyncComponent,
  Fragment,
  h,
  reactive,
  withDirectives,
  type VNodeChild,
  watch
} from 'vue';
import {
  dateToFormat,
  StockOrderType,
  ActionEntityTypes,
  ModelMetaloworking,
  ModelAssemble,
  ModelOperation,
  ModelMarks,
  ProductionPlanSortField,
  worksHors,
  IzdType,
  tablesEnumConfig,
  onlineBoardProductionTableConfig
} from '@pksep/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import {
  IOperationTableProduction,
  IOperationTableProductionEmit
} from './interfaces/interface';
import { showMessage } from '@/utils';
import { useProductionTaskStore } from '@/stores/production-task';
import { getTimeFromMinute } from '@/utils/time';
import usePopover from '@/extensions/popover/use-popover';
import TableImage from '@/UI/TableImage.vue';
import { convertUTCToLocal } from '@/utils/date/get-utc-date';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import getAlertIsNotExistMainTime from '@/utils/operation/getAlertIsNotExistMainTime';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import getStartTimeClass, {
  getCheckLateStartTime,
  getCheckOverlayStartTime
} from '@/utils/date/get-start-time-class';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import { DateAlertMessage } from '@/utils/enums';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { isClientError } from '@pksep/reqi';
import Loader from '@/UI/Loader.vue';
import useProductionTask from '@/api/production-task';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import {
  Badges,
  BadgesTypeEnum,
  TableTd,
  TableTh,
  Tooltip as YTooltip
} from '@pksep/yui';
import TableThSort from '@/UI/Table/TableThSort.vue';
import {
  ITableHeaderRenderData,
  ITableSortThItem,
  ITableSortItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';
import { isSortDescActive } from '@/utils/guards/sorting/is-sort-desc-active';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import vNumberColored from '@/utils/directives/v-number-colored';

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);
const ModalOperationPathMetaloworking = defineAsyncComponent(
  () =>
    import('@/components/Metalloworking/ModalOperationPathMetaloworking.vue')
);
const ModalOperationPath = defineAsyncComponent(
  () => import('@/components/Assembly/ModalOperationPath.vue')
);
const ModalOperationByPt = defineAsyncComponent(
  () => import('@/components/ProductionTask/ModalOperationByPt.vue')
);
const ModalProductionTaskByParents = defineAsyncComponent(
  () =>
    import(
      '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue'
    )
);
const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);
const ModalWorkersForIzd = defineAsyncComponent(
  () => import('@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue')
);
const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);

const productionTaskStore = useProductionTaskStore();
const { closePopover, togglePopover, state: statePopover } = usePopover();
const { fetchGetRelativeDateForEntity } = useProductionTask();

const tableStore = useTablesStore();
const { configTables } = storeToRefs(tableStore);

const props = withDefaults(defineProps<IOperationTableProduction>(), {
  items: () => []
});

const emit = defineEmits<IOperationTableProductionEmit>();

const state = reactive({
  selectCbed: null,
  selectProduct: null,
  selectDetal: null,
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  openPopover: {},

  metaloworkingId: null,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  isShowAssembleOperationModal: false,
  assembleId: null,
  selectedId: null,
  selecteEntityType: null,
  selectedEntityId: null,
  selectProductionTaskId: null,
  isShowOperationByPtModal: false,
  isShowProductionTaskByParentsModal: false,
  isShowProductionTaskModal: false,
  isShowWorkersForIzd: false,
  isShowShipmentsModal: false,
  loader: false,

  tdSelect: null,
  openProduct: false,
  openDetal: false,
  openCbed: false,
  shipmentKey: null,
  entityTypeForShipment: null,
  entityIdForShipment: null,
  workersForIzd: null,
  searchString: props.searchString,
  getAllCount: computed(
    () => productionTaskStore.getOnlineBoardProductionCount
  ),
  sortThColumns: {
    [ProductionPlanSortField.calculateNeedsTime]: {
      sortField: ProductionPlanSortField.calculateNeedsTime,
      sortDesc: undefined,
      number: 0
    },
    [ProductionPlanSortField.calculatedCreateTime]: {
      sortField: ProductionPlanSortField.calculatedCreateTime,
      sortDesc: false,
      number: 0
    },
    [ProductionPlanSortField.orderedByProduction]: {
      sortField: ProductionPlanSortField.orderedByProduction,
      sortDesc: undefined,
      number: 0
    },
    [ProductionPlanSortField.warehouseReadinessDate]: {
      sortField: ProductionPlanSortField.warehouseReadinessDate,
      sortDesc: undefined,
      number: 0
    },
    [ProductionPlanSortField.productionDelay]: {
      sortField: ProductionPlanSortField.productionDelay,
      sortDesc: undefined,
      number: 0
    },
    [ProductionPlanSortField.startTimeDelay]: {
      sortField: ProductionPlanSortField.startTimeDelay,
      sortDesc: undefined,
      number: 0
    }
  } as Record<
    ProductionPlanSortField,
    ITableSortThItemWithNumber<ProductionPlanSortField>
  >
});

const markColumns = new Set<tablesEnumConfig>([
  tablesEnumConfig.totalTimePerItem,
  tablesEnumConfig.totalTime,
  tablesEnumConfig.totalRemainingTime
]);

const productionColumnKeys = new Set<tablesEnumConfig>([
  tablesEnumConfig.number,
  tablesEnumConfig.productionTaskId,
  tablesEnumConfig.productionTaskDueDate
]);

/**
 * Возвращает максимальное количество операций среди всех строк.
 * @returns Количество физических колонок для списка операций.
 */
const getMaxLengthOperation = computed(() => {
  let maxSize = 1;
  for (const item of props.items) {
    // Минимум одна колонка нужна даже для строк без операций.
    const size = item.operations?.length || 0;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
});

const visibleColumns = computed<tablesEnumConfig[]>(() => {
  if (props.sortArr?.length) {
    // Родитель уже передает видимые колонки в порядке TableSettings.
    return props.sortArr;
  }

  // Fallback оставляем для сценариев, где таблицу используют без sort-arr.
  return (
    configTables.value?.online_board_production
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || onlineBoardProductionTableConfig
  );
});

watch(
  visibleColumns,
  () => {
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
        tablesEnumConfig.warehouseReadinessDate,
        ProductionPlanSortField.warehouseReadinessDate
      ],
      [
        tablesEnumConfig.productionDelay,
        ProductionPlanSortField.productionDelay
      ],
      [tablesEnumConfig.startTimeDelay, ProductionPlanSortField.startTimeDelay]
    ];

    for (const [column, sortType] of checkedColumns) {
      if (!visibleColumns.value.includes(column)) {
        const sortItem = state.sortThColumns[sortType];

        if (sortItem && sortItem.sortDesc !== undefined) {
          // Скрытая колонка не должна оставаться визуально отсортированной.
          sortItem.sortDesc = undefined;
        }
      }
    }
  },
  {
    deep: true
  }
);

type OperationProductionRenderData = {
  inx: number;
  productionItem: any;
  rowspan?: number;
};

type OperationProductionColumn = ITableSortItem<tablesEnumConfig> & {
  dataTourId?: string;
  timeClass?: string;
  timeHeaderStyle?: string | Record<string, string>;
};

type OperationProductionHeaderRenderData =
  ITableHeaderRenderData<tablesEnumConfig> & {
    colspan?: number;
  };

type OperationProductionColgroupItem =
  | {
      key: string;
      type: 'service';
      width: number;
    }
  | {
      columnKey: tablesEnumConfig;
      key: string;
      type: 'column';
      width: number;
    };

type OperationProductionHeaderItem =
  | {
      dataTestId: string;
      dataTourId: string;
      key: string;
      type: 'service';
    }
  | {
      column: OperationProductionColumn;
      colspan?: number;
      key: string;
      type: 'column';
    }
  | {
      key: string;
      type: 'time';
    };

type OperationResultRowCell = {
  classes: string[];
  colspan: number;
  key: string;
  value: number | string;
};

type OperationProductionResultItem =
  | {
      key: string;
      type: 'service';
    }
  | {
      columnKey: tablesEnumConfig;
      key: string;
      type: 'column';
    };

/**
 * Рендерит готовый заголовок таблицы для переданной колонки.
 * @param column - Колонка с функцией рендера заголовка.
 * @param selected - Признак выбранной колонки.
 * @param colspan - Количество физических колонок для объединения.
 * @returns VNode заголовка таблицы.
 */
const renderHeaderLabel = (
  column: OperationProductionColumn,
  selected: boolean,
  colspan?: number
): VNodeChild =>
  column.headerLabel({
    colspan,
    key: column.key,
    selected
  } as OperationProductionHeaderRenderData);

/**
 * Рендерит текст заголовка с tooltip полного названия колонки.
 * @param label - Текст заголовка.
 * @param dataTestId - Идентификатор заголовка для тестов.
 * @param withTooltip - Нужно ли оборачивать текст в tooltip.
 * @returns VNode текста заголовка.
 */
const renderProductionHeaderTooltip = (
  label: string,
  dataTestId: string,
  withTooltip = true
): VNodeChild => {
  if (!withTooltip) {
    // Без tooltip возвращаем обычный текст заголовка.
    return label;
  }

  return h(
    YTooltip,
    {
      class: 'operation-table__tooltip',
      hint: label,
      position: 'top-right',
      size: 'small',
      type: 'black',
      'data-testid': `${dataTestId}-Tooltip`
    },
    {
      default: () => {
        // Tooltip хранит полный текст при сжатой ширине заголовка.
        return label;
      }
    }
  );
};

/**
 * Рендерит th заголовка для конкретной колонки.
 * @param data - Данные состояния заголовка.
 * @param label - Текст заголовка.
 * @param dataTestId - Идентификатор для тестов.
 * @param dataTourId - Идентификатор для тура.
 * @param timeClass - CSS-класс дочерней time-колонки.
 * @param timeHeaderStyle - CSS-стили дочерней time-колонки.
 * @param withTooltip - Нужно ли показывать tooltip для текста заголовка.
 * @returns VNode th заголовка.
 */
const renderProductionHeader = (
  data: ITableHeaderRenderData<tablesEnumConfig>,
  label: string,
  dataTestId: string,
  dataTourId: string,
  withTooltip = true
): VNodeChild => {
  const headerData = data as OperationProductionHeaderRenderData;
  const timeClassByKey: Partial<Record<tablesEnumConfig, string>> = {
    [tablesEnumConfig.totalTimePerItem]: 'operation-table__cell_per-item',
    [tablesEnumConfig.totalTime]: 'operation-table__cell_total',
    [tablesEnumConfig.totalRemainingTime]: 'operation-table__cell_left'
  };
  const timeHeaderStyleByKey: Partial<
    Record<tablesEnumConfig, string | Record<string, string>>
  > = {
    [tablesEnumConfig.totalTimePerItem]:
      'color: var(--primary-color); height: 50px; border-left: 1px solid var(--border-color);',
    [tablesEnumConfig.totalTime]:
      'color: var(--primary-color); height: 50px; padding-inline: 22px !important;',
    [tablesEnumConfig.totalRemainingTime]:
      'color: var(--primary-color); height: 50px; padding-inline: 15px !important;'
  };
  const currentTimeClass = timeClassByKey[data.key];
  const currentTimeHeaderStyle = timeHeaderStyleByKey[data.key];
  const isTimeColumn = markColumns.has(data.key);

  // Time-колонки находятся во второй строке заголовка и не получают rowspan.
  return h(
    TableTh,
    {
      class: [
        'operation-table__th',
        currentTimeClass,
        { 'selected-th': data.selected }
      ],
      colspan: headerData.colspan,
      'data-testid': dataTestId,
      'data-tour-id': dataTourId,
      rowspan: isTimeColumn ? undefined : 2,
      style: isTimeColumn ? currentTimeHeaderStyle : 'height: 30px'
    },
    {
      default: () =>
        renderProductionHeaderTooltip(label, dataTestId, withTooltip)
    }
  );
};

/**
 * Рендерит сортируемый th заголовка для конкретной колонки.
 * @param data - Данные состояния заголовка.
 * @param label - Текст заголовка.
 * @param dataTestId - Идентификатор для тестов.
 * @param dataTourId - Идентификатор для тура.
 * @param sortType - Поле сортировки для запроса.
 * @param withTooltip - Нужно ли показывать tooltip для текста заголовка.
 * @param classes - Дополнительные CSS-классы для точечной настройки заголовка.
 * @returns VNode сортируемого th заголовка.
 */
const renderProductionSortHeader = (
  data: ITableHeaderRenderData<tablesEnumConfig>,
  label: string,
  dataTestId: string,
  dataTourId: string,
  sortType: ProductionPlanSortField,
  withTooltip = true,
  classes: string[] = []
): VNodeChild => {
  const headerData = data as OperationProductionHeaderRenderData;

  // Сортируемые колонки находятся в первой строке и сохраняют общий стиль th.
  return h(
    TableThSort,
    {
      class: [
        'operation-table__th',
        { 'selected-th': data.selected },
        // Дополнительные классы позволяют переопределять оформление отдельных th.
        ...classes
      ],
      colspan: headerData.colspan,
      disabled: props.isLoading || props.isPaginating,
      'data-testid': dataTestId,
      'data-tour-id': dataTourId,
      modelValue: state.sortThColumns[sortType].sortDesc,
      rowspan: 2,
      style: 'height: 30px',
      'onUpdate:modelValue': (value: boolean | undefined) => {
        // Синхронизируем направление сортировки с v-model TableThSort.
        state.sortThColumns[sortType].sortDesc = value;
      },
      onUnmountChange: () => handleChangeThSort(sortType)
    },
    {
      default: () =>
        renderProductionHeaderTooltip(label, dataTestId, withTooltip)
    }
  );
};

/**
 * Рендерит текстовую ячейку таблицы с общими атрибутами.
 * @param className - CSS-классы ячейки.
 * @param dataTestId - Идентификатор для тестов.
 * @param value - Значение для отображения.
 * @param rowspan - Количество объединенных строк.
 * @returns VNode ячейки таблицы.
 */
const renderTextCell = (
  className: string | string[],
  dataTestId: string,
  value: string | number,
  rowspan?: number
): VNodeChild =>
  h(
    TableTd,
    {
      class: className,
      'data-testid': dataTestId,
      rowspan
    },
    {
      default: () => value
    }
  );

/**
 * Рендерит текстовую ячейку таблицы с директивой цветовой подсветки числа.
 * @param className - CSS-классы ячейки.
 * @param dataTestId - Идентификатор для тестов.
 * @param value - Значение для отображения и проверки знака.
 * @param rowspan - Количество объединенных строк.
 * @param isPositiveColored - Нужно ли подсвечивать неотрицательные значения зеленым.
 * @returns VNode ячейки таблицы с директивой.
 */
const renderTextCellWithNumberDirective = (
  className: string | string[],
  dataTestId: string,
  value: string | number,
  rowspan?: number,
  isPositiveColored = false
): VNodeChild =>
  // Передаем в директиву отображаемое значение, чтобы цвет совпадал с текстом ячейки.
  withDirectives(renderTextCell(className, dataTestId, value, rowspan), [
    [
      vNumberColored,
      value,
      undefined,
      {
        isPositive: isPositiveColored
      }
    ]
  ]);

/**
 * Рендерит ячейку даты выполнения производственного задания.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки даты выполнения.
 */
const renderProductionTaskDueDateCell = (
  data: OperationProductionRenderData
): VNodeChild =>
  renderTextCell(
    '',
    'OperationTableProduction-tdDesignation',
    dateToFormat(convertUTCToLocal(data.productionItem.dueData)),
    data.rowspan
  );

/**
 * Рендерит изображение изделия или детали.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки изображения.
 */
const renderImageCell = (data: OperationProductionRenderData): VNodeChild =>
  h(
    TableTd,
    {
      class: 'center',
      'data-testid': 'OperationTableProduction-tdImage',
      rowspan: data.rowspan
    },
    {
      default: () =>
        h(TableImage, {
          class: 'operation-table__image',
          avaAlt: data.productionItem.entity?.name,
          avaPath: data.productionItem.entity?.ava_path
        })
    }
  );

/**
 * Рендерит кликабельное наименование изделия с дополнительными признаками.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки наименования.
 */
const renderNameCell = (data: OperationProductionRenderData): VNodeChild =>
  h(
    TableTd,
    {
      class: 'link',
      'data-testid': 'OperationTableProduction-tdName',
      rowspan: data.rowspan,
      onClick: () => openModal(data.productionItem)
    },
    {
      default: () =>
        h(
          TableNameCell,
          {
            attention: data.productionItem?.entity?.attention,
            description: data.productionItem?.entity?.description,
            discontinued: data.productionItem?.entity?.discontinued,
            isOrderedByStockOrder: data.productionItem?.isOrderedByStockOrder
          },
          {
            default: () => data.productionItem.entity?.name
          }
        )
    }
  );

/**
 * Рендерит тип изделия бейджем.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки типа изделия.
 */
const renderEntityTypeCell = (
  data: OperationProductionRenderData
): VNodeChild =>
  h(
    TableTd,
    {
      'data-testid': 'OperationTableProduction-tdType',
      rowspan: data.rowspan,
      style: 'padding: 0'
    },
    {
      default: () =>
        h(
          'div',
          {
            class: 'center_block'
          },
          h(Badges, {
            type: BadgesTypeEnum.contrastBlue,
            disabled: true,
            readonly: true,
            text:
              data.productionItem?.type_izd === ActionEntityTypes.cbed
                ? 'СБ'
                : 'ИЗД'
          })
        )
    }
  );

/**
 * Рендерит дату начала работ с предупреждением о некорректном старте.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки начала работ.
 */
const renderStartTimeCell = (data: OperationProductionRenderData): VNodeChild =>
  h(
    TableTd,
    {
      class: [
        'center operation-table-production__td',
        getStartTimeClass(
          data.productionItem.startTime,
          data.productionItem.firstPlanReadyDate
        )
      ],
      'data-testid': 'OperationTableProduction-tdUrgencyDate',
      rowspan: data.rowspan
    },
    {
      default: () => [
        data.productionItem.startTime
          ? getLocalDateAndTime(data.productionItem.startTime, true)
          : '-',
        getStartTimeClass(
          data.productionItem.startTime,
          data.productionItem.firstPlanReadyDate
        )
          ? h(TableTimeAttentionIcon, {
              class: 'operation-table-production__icon_time',
              tooltip: getDateTooltip([
                [
                  getCheckOverlayStartTime(
                    data.productionItem.startTime,
                    data.productionItem.firstPlanReadyDate
                  ),
                  DateAlertMessage.earlyStartTimeOperation
                ],
                [
                  getCheckLateStartTime(data.productionItem.startTime),
                  DateAlertMessage.earlyStartTime
                ]
              ])
            })
          : ''
      ]
    }
  );

/**
 * Рендерит требуемое время готовности и открывает связанный объект по клику.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки требуемого времени.
 */
const renderRequiredTimeCell = (
  data: OperationProductionRenderData
): VNodeChild =>
  h(
    TableTd,
    {
      class: [
        'operation-table-production__td center',
        {
          link: data.productionItem.calculatedCreateTime
        }
      ],
      'data-testid': 'OperationTableProduction-tdUrgencyDate',
      rowspan: data.rowspan,
      onClick: () => handleClickOnRequiredTime(data.productionItem)
    },
    {
      default: () =>
        data.productionItem.calculatedCreateTime
          ? getLocalDateAndTime(data.productionItem.calculatedCreateTime, true)
          : '-'
    }
  );

/**
 * Рендерит расчетную дату изготовления с предупреждениями.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки расчетной даты изготовления.
 */
const renderCalculateNeedsTimeCell = (
  data: OperationProductionRenderData
): VNodeChild =>
  h(
    TableTd,
    {
      class: [
        'operation-table-production__td center',
        getAlertDateClass(
          data.productionItem.calculateNeedsTime,
          data.productionItem.calculatedCreateTime
        ),
        {
          color_red:
            getAlertIsNotExistMainTime(data.productionItem.operations) ||
            data.productionItem.isHasIncorrectDate
        }
      ],
      'data-testid': 'OperationTableProduction-tdUrgencyDate',
      rowspan: data.rowspan
    },
    {
      default: () => [
        data.productionItem.calculateNeedsTime
          ? getLocalDateAndTime(data.productionItem.calculateNeedsTime, true)
          : '-',
        data.productionItem.isHasIncorrectDate ||
        getAlertDateClass(
          data.productionItem.calculateNeedsTime,
          data.productionItem.calculatedCreateTime
        )
          ? h(TableTimeAttentionIcon, {
              class: 'operation-table-production__icon_time',
              tooltip: getDateTooltip([
                [
                  data.productionItem.isHasIncorrectDate,
                  DateAlertMessage.lateNextOperation
                ],
                [
                  getAlertDateClass(
                    data.productionItem.calculateNeedsTime,
                    data.productionItem.calculatedCreateTime
                  ),
                  DateAlertMessage.latePrepare
                ]
              ])
            })
          : '',
        getAlertIsNotExistMainTime(data.productionItem.operations)
          ? h(TableIsNotExistTimeIcon, {
              class:
                'operation-table-production__icon operation-table-production__icon_not-exist'
            })
          : ''
      ]
    }
  );

/**
 * Рендерит дату готовности к комплектации.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки готовности к комплектации.
 */
const renderChildrenCalculateNeedsTimeCell = (
  data: OperationProductionRenderData
): VNodeChild =>
  renderTextCell(
    'center',
    'OperationTableProduction-tdChildrenCalculateNeedsTime',
    getLocalDateAndTime(data.productionItem.childrenCalculateNeedsTime, true) ||
      '-',
    data.rowspan
  );

/**
 * Рендерит просрочку начала работ.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки просрочки начала работ.
 */
const renderStartTimeDelayCell = (
  data: OperationProductionRenderData
): VNodeChild => {
  const startTimeDelay = data.productionItem.startTimeDelay;
  const isNumberDelay = typeof startTimeDelay === 'number';

  // Директиву применяем только для фактически полученного числового значения.
  return renderTextCellWithNumberDirective(
    'center',
    'OperationTableProduction-tdStartTimeDelay',
    isNumberDelay ? getTimeHoursFromMinutes(startTimeDelay) : '-',
    data.rowspan,
    isNumberDelay
  );
};

/**
 * Рендерит количество операций и открывает маршрут при наличии операций.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки количества операций.
 */
const renderOperationsLengthCell = (
  data: OperationProductionRenderData
): VNodeChild =>
  h(
    TableTd,
    {
      class: 'center link',
      'data-testid': 'OperationTableProduction-OperationsCell',
      onClick: () => openOperationPath(data.productionItem)
    },
    {
      default: () => showOperationLength(data.productionItem)
    }
  );

/**
 * Рендерит список операций с учетом максимального количества операций в таблице.
 * @param data - Данные строки таблицы.
 * @returns VNode с набором ячеек операций.
 */
const renderOperationListCell = (
  data: OperationProductionRenderData
): VNodeChild =>
  h(
    Fragment,
    null,
    [...Array(getMaxLengthOperation.value).keys()].map(operInx =>
      h(
        TableTdOperationExtension,
        {
          id: data.productionItem.operations?.[operInx]?.id,
          key: `oper_${data.productionItem.id}_${operInx}`,
          count: data.productionItem.operations?.[operInx]?.actualCount,
          dateExecute:
            data.productionItem.operations?.[operInx]?.calculateNeedsTime,
          executionTime: data.productionItem.operations?.[operInx]?.minutesToDo,
          finishedCount: data.productionItem.operations?.[operInx]?.markCreated,
          isCorrectDate:
            data.productionItem.operations?.[operInx]?.isCorrectDate,
          isHasMaterial: data.productionItem?.isHasMaterial,
          isShowMaterialInfo:
            operInx === 0 &&
            data.productionItem.workingType === StockOrderType.metall,
          mainTime: data.productionItem.operations?.[operInx]?.mainTime,
          startTime: data.productionItem?.startTime,
          onUnmountClick: (operationId: number) =>
            handleClickOnOperation(
              operationId,
              data.productionItem.productionTaskId,
              data.productionItem?.id,
              data.productionItem.workingType,
              data.productionItem.actualCountByProductionTotal || 0
            )
        },
        {
          default: () => data.productionItem.operations?.[operInx]?.full_name
        }
      )
    )
  );

/**
 * Формирует список доступных колонок с рендерами ячеек.
 * @returns Видимые колонки таблицы.
 */
const visibleItems = computed<OperationProductionColumn[]>(() => {
  const items: OperationProductionColumn[] = [];

  for (const item of visibleColumns.value) {
    // switch сохраняет настройки заголовков, ширины и поведения для каждой колонки.
    switch (item) {
      case tablesEnumConfig.number:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              '№',
              'OperationTableProduction-thNumber',
              'OperationTableProduction-thNumber',

              false
            ),
          width: 40,
          dataTestId: 'OperationTableProduction-thNumber',
          dataTourId: 'OperationTableProduction-thNumber',
          render: (data: OperationProductionRenderData) =>
            renderTextCell(
              'center',
              'OperationTableProduction-tdNumber',
              data.productionItem.number,
              data.rowspan
            )
        });
        break;

      case tablesEnumConfig.productionTaskId:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Номер ПЗ',
              'OperationTableProduction-th-number-order',
              'OperationTableProduction-th-number-order',

              false
            ),
          width: 65,
          dataTestId: 'OperationTableProduction-th-number-order',
          dataTourId: 'OperationTableProduction-th-number-order',
          render: (data: OperationProductionRenderData) =>
            renderTextCell(
              'center',
              'OperationTableProduction-tdDesignation',
              data.productionItem.id,
              data.rowspan
            )
        });
        break;

      case tablesEnumConfig.productionTaskDueDate:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Дата выполнения',
              'OperationTableProduction-th-date',
              'OperationTableProduction-th-date',

              false
            ),
          width: 80,
          dataTestId: 'OperationTableProduction-th-date',
          dataTourId: 'OperationTableProduction-th-date',
          render: renderProductionTaskDueDateCell
        });
        break;

      case tablesEnumConfig.image:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Изображение',
              'OperationTableProduction-thImage',
              'OperationTableProduction-thImage',

              false
            ),
          width: 95,
          dataTestId: 'OperationTableProduction-thImage',
          dataTourId: 'OperationTableProduction-thImage',
          render: renderImageCell
        });
        break;

      case tablesEnumConfig.designation:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Обозначение',
              'OperationTableProduction-thDesignation',
              'OperationTableProduction-thDesignation',

              false
            ),
          width: 140,
          dataTestId: 'OperationTableProduction-thDesignation',
          dataTourId: 'OperationTableProduction-thDesignation',
          render: (data: OperationProductionRenderData) =>
            renderTextCell(
              '',
              'OperationTableProduction-tdDesignation',
              data.productionItem.entity?.designation || '',
              data.rowspan
            )
        });
        break;

      case tablesEnumConfig.name:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Наименование',
              'OperationTableProduction-thName',
              'OperationTableProduction-thName',

              false
            ),
          width: 180,
          dataTestId: 'OperationTableProduction-thName',
          dataTourId: 'OperationTableProduction-thName',
          render: renderNameCell
        });
        break;

      case tablesEnumConfig.entityType:
        if (props.workingType !== StockOrderType.ass) break;
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Тип',
              'OperationTableProduction-thType',
              'OperationTableProduction-thType',

              false
            ),
          width: 50,
          dataTestId: 'OperationTableProduction-thType',
          dataTourId: 'OperationTableProduction-thType',
          render: renderEntityTypeCell
        });
        break;

      case tablesEnumConfig.startTime:
        if (props.workingType !== StockOrderType.ass) break;
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Начало работ',
              'OperationTableProduction-startTime',
              'OperationTableProduction-startTime',

              false
            ),
          width: 80,
          dataTestId: 'OperationTableProduction-startTime',
          dataTourId: 'OperationTableProduction-startTime',
          render: renderStartTimeCell
        });
        break;

      case tablesEnumConfig.calculatedCreateTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionSortHeader(
              data,
              'Требуемое время готовности',
              'OperationTableProduction-calculateNeedsTime',
              'OperationTableProduction-calculateNeedsTime',
              ProductionPlanSortField.calculatedCreateTime,
              false
            ),
          width: 100,
          dataTestId: 'OperationTableProduction-calculateNeedsTime',
          dataTourId: 'OperationTableProduction-calculateNeedsTime',
          render: renderRequiredTimeCell
        });
        break;

      case tablesEnumConfig.calculateNeedsTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionSortHeader(
              data,
              'Расчётная дата изготовления',
              'OperationTableProduction-calculatedCreateTime',
              'OperationTableProduction-calculatedCreateTime',
              ProductionPlanSortField.calculateNeedsTime,
              false
            ),
          width: 108,
          dataTestId: 'OperationTableProduction-calculatedCreateTime',
          dataTourId: 'OperationTableProduction-calculatedCreateTime',
          render: renderCalculateNeedsTimeCell
        });
        break;

      case tablesEnumConfig.warehouseReadinessDate:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionSortHeader(
              data,
              'Дата плановой готовности склада',
              'OperationTableProduction-thWarehouseReadinessDate',
              'OperationTableProduction-thWarehouseReadinessDate',
              ProductionPlanSortField.warehouseReadinessDate
            ),
          width: 100,
          dataTestId: 'OperationTableProduction-thWarehouseReadinessDate',
          dataTourId: 'OperationTableProduction-thWarehouseReadinessDate',
          render: (data: OperationProductionRenderData) =>
            renderTextCell(
              'center',
              'OperationTableProduction-tdWarehouseReadinessDate',
              getLocalDate(
                data.productionItem.entity?.warehouseReadinessDate,
                '-'
              ),
              data.rowspan
            )
        });
        break;

      case tablesEnumConfig.deficitByCurrentProductionTask:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionSortHeader(
              data,
              'Заказано по ПЗ',
              'OperationTableProduction-thOrdered',
              'OperationTableProduction-thOrderedByProduction',
              ProductionPlanSortField.orderedByProduction,
              false
            ),
          width: 100,
          dataTestId: 'OperationTableProduction-thOrdered',
          dataTourId: 'OperationTableProduction-thOrderedByProduction',
          render: (data: OperationProductionRenderData) =>
            renderTextCell(
              'center',
              'OperationTableProduction-ActualCountByProduction',
              data.productionItem.actualCountByProduction,
              data.rowspan
            )
        });
        break;

      case tablesEnumConfig.deficitByProductionTask:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Заказано по всем ПЗ',
              'OperationTableProduction-thOrdered',
              'OperationTableProduction-thOrderedByAllProduction',

              false
            ),
          width: 90,
          dataTestId: 'OperationTableProduction-thOrdered',
          dataTourId: 'OperationTableProduction-thOrderedByAllProduction',
          render: (data: OperationProductionRenderData) =>
            renderTextCell(
              'center',
              'OperationTableProduction-ActualCountByProduction',
              data.productionItem.actualCountByProductionTotal,
              data.rowspan
            )
        });
        break;

      case tablesEnumConfig.ordered:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Заказано на складе',
              'OperationTableProduction-thOrdered',
              'OperationTableProduction-thOrderedTotal',

              false
            ),
          width: 80,
          dataTestId: 'OperationTableProduction-thOrdered',
          dataTourId: 'OperationTableProduction-thOrderedTotal',
          render: (data: OperationProductionRenderData) =>
            renderTextCell(
              'center',
              'OperationTableProduction-ActualCount',
              data.productionItem.actualCount,
              data.rowspan
            )
        });
        break;

      case tablesEnumConfig.readyToComplect:
        if (props.workingType !== StockOrderType.ass) break;
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Готово к комплектации',
              'OperationTableProduction-thRendessToComplectation',
              'OperationTableProduction-thRendessToComplectation',
              false
            ),
          width: 80,
          dataTestId: 'OperationTableProduction-thRendessToComplectation',
          dataTourId: 'OperationTableProduction-thRendessToComplectation',
          render: (data: OperationProductionRenderData) =>
            renderTextCell(
              'center',
              'OperationTableProduction-rendessToComplectation',
              data.productionItem.quantityToComplect || 0,
              data.rowspan
            )
        });
        break;

      case tablesEnumConfig.startTimeDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionSortHeader(
              data,
              'Просрочка начала работ, ч',
              'OperationTableProduction-thStartTimeDelay',
              'OperationTableProduction-thStartTimeDelay',
              ProductionPlanSortField.startTimeDelay,
              false,
              ['operation-table__th_delay-start']
            ),
          width: 100,
          dataTestId: 'OperationTableProduction-thStartTimeDelay',
          dataTourId: 'OperationTableProduction-thStartTimeDelay',
          render: renderStartTimeDelayCell
        });
        break;

      case tablesEnumConfig.productionDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionSortHeader(
              data,
              'Просрочка изготовления, ч',
              'OperationTableProduction-thProductionDelay',
              'OperationTableProduction-thProductionDelay',
              ProductionPlanSortField.productionDelay,
              false
            ),
          width: 100,
          dataTestId: 'OperationTableProduction-thProductionDelay',
          dataTourId: 'OperationTableProduction-thProductionDelay',
          render: (data: OperationProductionRenderData) => {
            return renderTextCellWithNumberDirective(
              'center',
              'OperationTableProduction-tdProductionDelay',
              getTimeHoursFromMinutes(data.productionItem.productionDelay),
              data.rowspan,
              true
            );
          }
        });
        break;

      case tablesEnumConfig.childrenCalculateNeedsTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Готовность к комплектации',
              'OperationTableProduction-thChildrenCalculateNeedsTime',
              'OperationTableProduction-thChildrenCalculateNeedsTime',
              false
            ),
          width: 110,
          dataTestId: 'OperationTableProduction-thChildrenCalculateNeedsTime',
          dataTourId: 'OperationTableProduction-thChildrenCalculateNeedsTime',
          render: renderChildrenCalculateNeedsTimeCell
        });
        break;

      case tablesEnumConfig.operationsLength:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Операции',
              'OperationTableProduction-thOperations-count',
              'OperationTableProduction-thOperations-count',

              false
            ),
          width: 65,
          dataTestId: 'OperationTableProduction-thOperations-count',
          dataTourId: 'OperationTableProduction-thOperations-count',
          render: renderOperationsLengthCell
        });
        break;

      case tablesEnumConfig.operationList:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Операции',
              'OperationTableProduction-thOperations',
              'OperationTableProduction-thOperations',

              false
            ),
          width: 135,
          dataTestId: 'OperationTableProduction-thOperations',
          dataTourId: 'OperationTableProduction-thOperations',
          render: renderOperationListCell
        });
        break;

      case tablesEnumConfig.totalTimePerItem:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              '1 шт',
              'OperationTableProduction-thItemTime',
              'OperationTableProduction-thItemTime',

              false
            ),
          width: 80,
          dataTestId: 'OperationTableProduction-thItemTime',
          dataTourId: 'OperationTableProduction-thItemTime',
          timeClass: 'operation-table__cell_per-item',
          timeHeaderStyle:
            'color: var(--primary-color); height: 50px; border-left: 1px solid var(--border-color);',
          render: (data: OperationProductionRenderData) =>
            renderTextCell(
              'center operation-table__cell_per-item',
              'OperationTableProduction-tdItemTime',
              getTimeFromMinute(getExecutionTime(data.productionItem))
            )
        });
        break;

      case tablesEnumConfig.totalTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Все по ПЗ',
              'OperationTableProduction-thAllTime',
              'OperationTableProduction-thAllTime',

              false
            ),
          width: 80,
          dataTestId: 'OperationTableProduction-thAllTime',
          dataTourId: 'OperationTableProduction-thAllTime',
          timeClass: 'operation-table__cell_total',
          timeHeaderStyle:
            'color: var(--primary-color); height: 50px; padding-inline: 22px !important;',
          render: (data: OperationProductionRenderData) =>
            renderTextCell(
              'center operation-table__cell_total',
              'OperationTableProduction-tdAllTime',
              getTimeFromMinute(getExecutionTime(data.productionItem, true))
            )
        });
        break;

      case tablesEnumConfig.totalRemainingTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionHeader(
              data,
              'Осталось на ПЗ',
              'OperationTableProduction-thLeftTime',
              'OperationTableProduction-thLeftTime',
              false
            ),
          width: 80,
          dataTestId: 'OperationTableProduction-thLeftTime',
          dataTourId: 'OperationTableProduction-thLeftTime',
          timeClass: 'operation-table__cell_left',
          timeHeaderStyle:
            'color: var(--primary-color); height: 50px; padding-inline: 15px !important;',
          render: (data: OperationProductionRenderData) =>
            renderTextCell(
              'center operation-table__cell_left',
              'OperationTableProduction-tdLeftTime',
              getTimeFromMinute(getLeftTime(data.productionItem))
            )
        });
        break;

      default:
        break;
    }
  }

  return items;
});

/**
 * Возвращает позицию колонки в пользовательском конфиге.
 * @param key - Ключ колонки.
 * @returns Индекс колонки или большое число для новых колонок без позиции.
 */
const getSortIndex = (key: tablesEnumConfig): number => {
  const index = props.sortArr?.indexOf(key) ?? -1;

  // Колонки без позиции не теряются и уходят в конец своей группы.
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
};

/**
 * Сортирует колонки внутри структурных групп таблицы.
 * @param columns - Список колонок одной группы.
 * @returns Отсортированные колонки.
 */
const sortColumns = (
  columns: OperationProductionColumn[]
): OperationProductionColumn[] => {
  if (!props.sortArr?.length) return columns;

  // Сортировка применяется внутри группы, чтобы rowspan-структура не ломалась.
  return [...columns].sort(
    (firstColumn, secondColumn) =>
      getSortIndex(firstColumn.key) - getSortIndex(secondColumn.key)
  );
};

/**
 * Возвращает колонки производственного задания.
 * @returns Отсортированные колонки производственной строки.
 */
const sortedProductionColumnItemsBody = computed<OperationProductionColumn[]>(
  () =>
    sortColumns(
      visibleItems.value.filter(column => productionColumnKeys.has(column.key))
    )
);

/**
 * Возвращает колонки строк изделий.
 * @returns Отсортированные колонки основного содержимого.
 */
const sortedColumnItemsBody = computed<OperationProductionColumn[]>(() =>
  sortColumns(
    visibleItems.value.filter(column => !productionColumnKeys.has(column.key))
  )
);

/**
 * Возвращает колонки времени для второй строки заголовка.
 * @returns Видимые колонки времени.
 */
const timeColumnItems = computed<OperationProductionColumn[]>(() =>
  sortedColumnItemsBody.value.filter(column => markColumns.has(column.key))
);

/**
 * Формирует первую строку заголовка с учетом служебных и time-колонок.
 * @returns Элементы первой строки заголовка.
 */
const sortedHeaderItems = computed<OperationProductionHeaderItem[]>(() => {
  const headerItems: OperationProductionHeaderItem[] = [
    {
      key: 'production-popover',
      type: 'service',
      dataTestId: 'OperationTableProduction-Popover',
      dataTourId: 'OperationTableProduction-Popover'
    }
  ];

  sortedProductionColumnItemsBody.value.forEach(column => {
    // Производственные колонки объединяют строки и занимают один заголовок.
    headerItems.push({
      column,
      key: column.key,
      type: 'column'
    });
  });

  headerItems.push({
    key: 'detail-popover',
    type: 'service',
    dataTestId: 'OperationTableProduction-Prodoction-Popover',
    dataTourId: 'OperationTableProduction-Prodoction-Popover'
  });

  let isTimeGroupAdded = false;

  sortedColumnItemsBody.value.forEach(column => {
    if (markColumns.has(column.key)) {
      // Группу времени добавляем один раз на месте первой time-колонки.
      if (!isTimeGroupAdded && timeColumnItems.value.length) {
        headerItems.push({
          key: 'time',
          type: 'time'
        });
        isTimeGroupAdded = true;
      }

      return;
    }

    headerItems.push({
      column,
      colspan:
        column.key === tablesEnumConfig.operationList
          ? getMaxLengthOperation.value
          : undefined,
      key: column.key,
      type: 'column'
    });
  });

  return headerItems;
});

/**
 * Разворачивает логические колонки в физические colgroup-колонки.
 * @returns Все физические колонки таблицы.
 */
const sortedColgroupItems = computed<OperationProductionColgroupItem[]>(() => {
  const items: OperationProductionColgroupItem[] = [
    {
      key: 'production-popover',
      type: 'service',
      width: 28
    }
  ];

  sortedProductionColumnItemsBody.value.forEach(column => {
    items.push({
      columnKey: column.key,
      key: column.key,
      type: 'column',
      width: column.width || 100
    });
  });

  items.push({
    key: 'detail-popover',
    type: 'service',
    width: 28
  });

  sortedColumnItemsBody.value.forEach(column => {
    if (column.key === tablesEnumConfig.operationList) {
      // Список операций занимает переменное количество физических колонок.
      for (let index = 0; index < getMaxLengthOperation.value; index++) {
        items.push({
          columnKey: column.key,
          key: `${column.key}_${index}`,
          type: 'column',
          width: column.width || 135
        });
      }

      return;
    }

    items.push({
      columnKey: column.key,
      key: column.key,
      type: 'column',
      width: column.width || 100
    });
  });

  return items;
});

/**
 * Формирует логические колонки итоговой строки без физического разворачивания operationList.
 * @returns Логические элементы итоговой строки.
 */
const sortedResultItems = computed<OperationProductionResultItem[]>(() => [
  {
    key: 'production-popover',
    type: 'service'
  },
  ...sortedProductionColumnItemsBody.value.map(column => ({
    columnKey: column.key,
    key: column.key,
    type: 'column' as const
  })),
  {
    key: 'detail-popover',
    type: 'service'
  },
  ...sortedColumnItemsBody.value.map(column => ({
    columnKey: column.key,
    key: column.key,
    type: 'column' as const
  }))
]);

/**
 * Возвращает количество физических колонок таблицы.
 * @returns Количество colgroup-элементов.
 */
const dynamicCountColumn = computed<number>(
  () => sortedColgroupItems.value.length
);

/**
 * Возвращает классы td skeleton для специальных колонок.
 * @param columnKey - Ключ колонки.
 * @returns CSS-классы ячейки skeleton.
 */
const getSkeletonCellClass = (columnKey?: tablesEnumConfig): string[] => {
  switch (columnKey) {
    case tablesEnumConfig.operationList:
      return ['operation-table__td_operation'];

    case tablesEnumConfig.totalTimePerItem:
      return ['operation-table__cell_per-item'];

    case tablesEnumConfig.totalTime:
      return ['operation-table__cell_total'];

    case tablesEnumConfig.totalRemainingTime:
      return ['operation-table__cell_left'];

    default:
      return [];
  }
};

/**
 * Возвращает классы YSkeleton для специальных колонок.
 * @param columnKey - Ключ колонки.
 * @returns CSS-классы skeleton.
 */
const getSkeletonClass = (columnKey?: tablesEnumConfig): string[] => {
  switch (columnKey) {
    case tablesEnumConfig.image:
      return ['operation-table__skeleton_image'];

    case tablesEnumConfig.operationList:
      return ['operation-table__skeleton_operation'];

    default:
      return [];
  }
};

/**
 * Возвращает colspan колонки для итоговой строки.
 * @param columnKey - Ключ колонки.
 * @returns Количество физических колонок.
 */
const getResultColumnColspan = (columnKey?: tablesEnumConfig): number => {
  if (columnKey === tablesEnumConfig.operationList) {
    // operationList разворачивается в несколько td и должен совпасть с colgroup.
    return getMaxLengthOperation.value;
  }

  return 1;
};

/**
 * Возвращает итоговое значение для time-колонки.
 * @param columnKey - Ключ колонки.
 * @returns Значение итоговой ячейки или undefined.
 */
const getResultColumnValue = (
  columnKey?: tablesEnumConfig
): string | undefined => {
  switch (columnKey) {
    case tablesEnumConfig.totalTimePerItem:
      return getTimeFromMinute(props.totalTimePerItem || 0);

    case tablesEnumConfig.totalTime:
      return getTimeFromMinute(props.totalTime || 0);

    case tablesEnumConfig.totalRemainingTime:
      return getTimeFromMinute(props.totalRemainingTime || 0);

    default:
      return undefined;
  }
};

/**
 * Возвращает классы итоговой ячейки.
 * @param columnKey - Ключ колонки.
 * @returns CSS-классы итоговой ячейки.
 */
const getResultColumnClasses = (columnKey?: tablesEnumConfig): string[] => {
  switch (columnKey) {
    case tablesEnumConfig.totalTimePerItem:
      return [
        'operation-table__cell',
        'operation-table__cell_per-item',
        'center'
      ];

    case tablesEnumConfig.totalTime:
      return ['operation-table__cell', 'operation-table__cell_total', 'center'];

    case tablesEnumConfig.totalRemainingTime:
      return ['operation-table__cell', 'operation-table__cell_left', 'center'];

    default:
      return [];
  }
};

/**
 * Формирует итоговую строку в порядке отображения колонок таблицы.
 * @returns Ячейки итоговой строки.
 */
const resultRowCells = computed<OperationResultRowCell[]>(() => {
  const cells: OperationResultRowCell[] = [];
  let mergedColspan = 0;
  let isResultTitleAdded = false;

  sortedResultItems.value.forEach(column => {
    const columnKey = column.type === 'column' ? column.columnKey : undefined;
    const resultValue = getResultColumnValue(columnKey);

    if (resultValue === undefined) {
      // Неитоговые колонки объединяем до ближайшей колонки со значением.
      mergedColspan += getResultColumnColspan(columnKey);
      return;
    }

    if (mergedColspan) {
      cells.push({
        classes: ['operation-table__td_result'],
        colspan: mergedColspan,
        key: `result_${column.key}_title`,
        value: isResultTitleAdded ? '' : 'Итого:'
      });
      isResultTitleAdded = true;
      mergedColspan = 0;
    }

    cells.push({
      classes: getResultColumnClasses(columnKey),
      colspan: 1,
      key: `result_${column.key}`,
      value: resultValue
    });
  });

  if (mergedColspan) {
    cells.push({
      classes: ['operation-table__td_result'],
      colspan: mergedColspan,
      key: 'result_empty_tail',
      value: isResultTitleAdded ? '' : 'Итого:'
    });
  }

  return cells;
});

/**
 * Закрывает модальные окна, которые открываются из строки таблицы.
 */
const unmountCloseModal = (): void => {
  // Сначала закрываем флаги отображения, затем очищаем выбранные сущности.
  state.isShowOperationByPtModal = false;
  state.isShowProductionTaskByParentsModal = false;
  state.isShowShipmentsModal = false;
  state.isShowProductionTaskModal = false;
  state.isShowWorkersForIzd = false;
  state.openCbed = false;
  state.openDetal = false;
  state.openProduct = false;

  state.selectedId = null;
  state.selecteEntityType = null;
  state.selectedEntityId = null;
  state.selectProductionTaskId = null;
};

/**
 * Прокидывает событие блокировки отметки для выбранного маршрута.
 * @param mark - Отметка, которую нужно заблокировать.
 */
const unmountBanMark = (mark: ModelMarks): void => {
  // Для МО и сборки используются разные id, поэтому проверяем оба состояния.
  if (state.metaloworkingId)
    emit('unmount-ban-mark', mark, state.metaloworkingId);

  if (state.assembleId) emit('unmount-ban-mark', mark, state.assembleId);
};

/**
 * Прокидывает наружу измененный список операций.
 * @param operations - Новый список операций маршрута.
 */
const unmountChangeOperations = (operations: ModelOperation[]): void => {
  // Родительскому компоненту нужен id текущего маршрута для обновления строки.
  if (state.metaloworkingId)
    emit('unmount-change-operations', operations, state.metaloworkingId);

  if (state.assembleId)
    emit('unmount-change-operations', operations, state.assembleId);
};

/**
 * Возвращает активные колонки сортировки с внутренним приоритетом.
 * @returns Активные колонки сортировки.
 */
const getActiveSortColumns =
  (): ITableSortThItemWithNumber<ProductionPlanSortField>[] => {
    // Приоритет нужен только активным сортировкам.
    return Object.values(state.sortThColumns).filter(item =>
      isSortDescActive(item.sortDesc)
    );
  };

/**
 * Возвращает следующий номер приоритета сортировки.
 * @returns Следующий номер приоритета.
 */
const getNextSortNumber = (): number => {
  // Максимальный номер среди активных колонок становится базой для следующей.
  const maxNumber = Math.max(
    0,
    ...getActiveSortColumns().map(item => item.number)
  );

  // Новый приоритет всегда идет после уже активных сортировок.
  return maxNumber + 1;
};

/**
 * Сжимает номера активных сортировок без пропусков.
 */
const normalizeSortNumbers = (): void => {
  const activeSortColumns = getActiveSortColumns().sort(
    (firstItem, secondItem) => {
      // Нулевой номер считаем отсутствующим приоритетом и переносим в конец.
      const firstNumber =
        firstItem.number === 0 ? Number.MAX_SAFE_INTEGER : firstItem.number;

      // Нулевой номер считаем отсутствующим приоритетом и переносим в конец.
      const secondNumber =
        secondItem.number === 0 ? Number.MAX_SAFE_INTEGER : secondItem.number;

      // Сортируем по текущему внутреннему приоритету.
      return firstNumber - secondNumber;
    }
  );

  activeSortColumns.forEach((item, index) => {
    // После нормализации приоритеты идут подряд с единицы.
    item.number = index + 1;
  });
};

/**
 * Возвращает активные сортировки для внешнего события без внутреннего number.
 * @returns Отсортированные данные сортировки для emit.
 */
const getSortItemsForEmit = (): ITableSortThItem<ProductionPlanSortField>[] => {
  // Внешний контракт не должен получать внутренний number.
  return getActiveSortColumns()
    .sort((firstItem, secondItem) => firstItem.number - secondItem.number)
    .map(item => ({
      sortField: item.sortField,
      sortDesc: item.sortDesc
    }));
};

/**
 * Обрабатывает изменение направления сортировки и пересчитывает приоритеты.
 * @param sortType - Поле сортировки.
 */
const handleChangeThSort = (sortType: ProductionPlanSortField): void => {
  const sortColumn = state.sortThColumns[sortType];

  if (isSortDescActive(sortColumn.sortDesc) && sortColumn.number === 0) {
    // Новая активная сортировка получает следующий приоритет.
    sortColumn.number = getNextSortNumber();
  }

  if (!isSortDescActive(sortColumn.sortDesc)) {
    // Сброшенная сортировка больше не участвует в приоритетах.
    sortColumn.number = 0;
  }

  // Убираем пропуски в номерах после возможного сброса.
  normalizeSortNumbers();

  // Наружу отправляем только активные сортировки в порядке приоритета.
  emit('unmount-sort', getSortItemsForEmit());
};

/**
 * Открывает связанный объект для требуемого времени готовности.
 * @param item - Строка изделия, по которой выполняется переход.
 */
const handleClickOnRequiredTime = async (item: any): Promise<void> => {
  // Без расчетной даты переход к связанному объекту не нужен.
  if (!item.calculatedCreateTime) return;

  state.selectedId = item.entity.id;
  let type: IzdType = IzdType.detal;

  if (item.type_izd === ActionEntityTypes.cbed) {
    type = IzdType.cbed;
  } else if (item.type_izd === ActionEntityTypes.product) {
    type = IzdType.product;
  } else {
    type = IzdType.detal;
  }

  state.selecteEntityType = type;
  try {
    // На время запроса показываем общий loader таблицы.
    state.loader = true;
    const response = await fetchGetRelativeDateForEntity(item.entity.id, type);

    switch (response.relativeType) {
      case ActionEntityTypes.production_task:
        // Связанная сущность является ПЗ.
        state.selectProductionTaskId = response.relativeId;
        state.isShowProductionTaskModal = true;
        break;

      case ActionEntityTypes.cbed:
      case ActionEntityTypes.product:
      case ActionEntityTypes.detal:
        // Для производственных сущностей открываем ПЗ родителей.
        state.selectedId = item.entity.id;
        state.isShowProductionTaskByParentsModal = true;
        state.selecteEntityType = type;
        break;

      case ActionEntityTypes.shipment:
        // Для отгрузки открываем модалку отгрузки.
        state.selectedId = response.relativeId;
        state.isShowShipmentsModal = true;
        break;

      case ActionEntityTypes.stock_order:
        // Для складского заказа показываем исполнителей по изделию.
        state.workersForIzd = {
          id: item.entity.id,
          type,
          name: item.entity.name,
          designation: item.entity.designation
        };

        state.isShowWorkersForIzd = true;

        break;

      default:
        break;
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    // Loader закрывается и при успехе, и при ошибке запроса.
    state.loader = false;
  }
};

/**
 * Открывает модальное окно операции по ПЗ.
 * @param operationId - Id операции.
 * @param productionTaskId - Id производственного задания.
 * @param entityId - Id изделия или детали.
 * @param entityType - Тип производственной сущности.
 * @param shipmentByProductionTask - Количество, заказанное по ПЗ.
 */
const handleClickOnOperation = (
  operationId: number,
  productionTaskId: number,
  entityId: number,
  entityType: StockOrderType,
  shipmentByProductionTask?: number
): void => {
  // Операцию нельзя открыть, если деталь не заказана по ПЗ.
  if (!shipmentByProductionTask || shipmentByProductionTask === 0) {
    showMessage('', 'Деталь не заказана в ПЗ', 'w');
    return;
  }

  // Без id сущности модальное окно не сможет загрузить данные.
  if (!entityId) {
    showMessage('', 'Ошибка открытия модального окна', 'w');
    return;
  }

  state.selectedId = operationId;
  state.selecteEntityType = entityType;
  state.selectedEntityId = entityId;
  state.selectProductionTaskId = productionTaskId;
  state.isShowOperationByPtModal = true;
};

/**
 * Переключает popover производственного задания.
 * @param id - Уникальный ключ popover.
 */
const openPopover = (id: string): void => {
  if (!state.openPopover[id]) {
    // При открытии нового popover закрываем ранее открытые.
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

/**
 * Закрывает модальное окно маршрута операций.
 */
const closeOperationModal = () => {
  // Сбрасываем id, чтобы следующее открытие не использовало старый маршрут.
  state.metaloworkingId = null;
  state.assembleId = null;
  state.keyOperationPathModal = null;
  state.showOperationPathModal = false;
  state.isShowAssembleOperationModal = false;
};

/**
 * Прокидывает двойной клик по производственному заданию наружу.
 * @param item - Строка производственного задания.
 */
const dbClick = (item: any): void => {
  emit('unmount-dbclick', item);
};

/**
 * Возвращает количество операций в строке.
 * @param entity - Строка таблицы.
 * @returns Количество операций или 0.
 */
const showOperationLength = entity => {
  // Для пустого маршрута отображается 0.
  return entity?.operations?.length || 0;
};

/**
 * Открывает маршрут операций для сборки или МО.
 * @param entity - Строка таблицы.
 * @returns Сообщение, если операций нет.
 */
const openOperationPath = entity => {
  // Без операций открывать маршрут нечего.
  if (!entity.operations || !entity.operations?.length)
    return showMessage('', 'Нет Технологической операции!', 'w');

  if (props.workingType === StockOrderType.ass) {
    state.assembleId = entity?.id;
    state.isShowAssembleOperationModal = true;
  } else if (props.workingType === StockOrderType.metall) {
    state.metaloworkingId = entity?.id;
    state.showOperationPathModal = true;
  }

  state.keyOperationPathModal = random(1, 999);
};

/**
 * Считает время выполнения по операциям.
 * @param item - Производственная сущность с операциями.
 * @param isMultyOperationCount - Нужно ли умножать время на количество.
 * @returns Время выполнения в минутах.
 */
const getExecutionTime = (
  item: (ModelMetaloworking | ModelAssemble) & {
    operations: (ModelOperation & {
      actualCount: number;
    })[];
  },
  isMultyOperationCount: boolean = false
) => {
  const operations = item.operations;
  // Суммируем подготовительное, вспомогательное и основное время операций.
  return operations.reduce(
    (aggr, operation) =>
      aggr +
      operation.preTime +
      (operation.helperTime + operation.mainTime) *
        (isMultyOperationCount ? operation.actualCount : 1),
    0
  );
};

/**
 * Считает оставшееся время выполнения по операциям.
 * @param item - Производственная сущность с операциями.
 * @returns Оставшееся время в минутах.
 */
const getLeftTime = (
  item: (ModelMetaloworking | ModelAssemble) & {
    operations: (ModelOperation & {
      actualCount: number;
      markCreated: number;
    })[];
  }
) => {
  const operations = item.operations;
  const time = operations.reduce((aggr, operation) => {
    // Учитываем только незакрытое количество по операции.
    const count = Math.max(operation.actualCount - operation.markCreated, 0);

    if (count) {
      // worksHors возвращает время для оставшегося количества операции.
      const timePerOpertaion =
        count === 0 ? 0 : Math.ceil(worksHors(operation, count));

      aggr += timePerOpertaion;
    }

    return aggr;
  }, 0);

  return time;
};

/**
 * Передает поисковую строку в родительский компонент.
 * @param val - Новая строка поиска.
 */
const handleSearch = (val: string) => {
  emit('unmount-search', val);
};

/**
 * Открывает карточку изделия, сборки или детали.
 * @param item - Строка таблицы.
 */
const openModal = item => {
  // Для МО всегда открывается карточка детали.
  if (props.workingType === StockOrderType.metall) {
    state.openDetal = true;
    state.selectDetal = item?.entity;
    return;
  }

  // Для сборки выбираем модальное окно по типу изделия.
  if (item?.type_izd === ActionEntityTypes.cbed) {
    state.openCbed = true;
    state.selectCbed = item?.entity;
  }

  if (item?.type_izd === ActionEntityTypes.product) {
    state.openProduct = true;
    state.selectProduct = item?.entity;
  }
};

/**
 * Открывает список отгрузок для строки.
 * @param item - Строка таблицы.
 */
const openShipments = item => {
  // Для МО тип сущности всегда деталировка, иначе берем тип из строки.
  if (props.workingType === StockOrderType.metall) {
    state.entityTypeForShipment = ActionEntityTypes.detal;
  } else state.entityTypeForShipment = item?.type_izd;

  state.shipmentKey = random(1, 999);
  state.entityIdForShipment = item.entity.id;
};

/**
 * Прокидывает событие пагинации наружу.
 * @param event - Событие скролла таблицы.
 */
const handlePaginate = (event: Event) => {
  emit('unmount-pagination', event);
};
</script>

<style scoped>
.operation-table {
  height: calc(100vh - 415px);
  color: var(--text-color);
}

.founded-operation {
  border: 1.5px solid var(--text-color) !important;
}

.table-th {
  line-height: 18px !important;
}

.operation {
  padding: 17px 8px;

  & p {
    margin: 0;
  }

  & span {
    font-weight: 700;
  }

  & .center_block {
    margin-top: 5px;
    font-weight: 700;
  }
}
.border-left {
  border-left: 0.5px solid var(--border-color) !important;
}

td {
  word-break: break-word;
  height: 125px;
}

.operation-table__row_result td {
  height: auto;
}

.operation-table__th {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.operation-table .operation-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.operation-table__th_time,
.operation-table__cell_left,
.operation-table__cell_per-item,
.operation-table__cell_total,
.operation-table__row_result > * {
  position: sticky;
}

td.operation-table__cell_total,
td.operation-table__cell_per-item,
td.operation-table__cell_left,
.operation-table__row_result > * {
  background: var(--white);
  transition: all 0.2s ease;
}

.operation-table__row:hover
  :is(
    td.operation-table__cell_total,
    td.operation-table__cell_per-item,
    td.operation-table__cell_left,
    .operation-table__row_result > *
  ) {
  background-color: var(--primary-hover-light-color);
}

.operation-table__th_time,
.operation-table__cell_left,
.operation-table__cell_per-item,
.operation-table__cell_total {
  right: 0;
}

.operation-table:has(.operation-table__cell_left).operation-table:has(
    .operation-table__cell_total
  )
  .operation-table__cell_per-item {
  right: 160px;
}

.operation-table:has(.operation-table__cell_left) .operation-table__cell_total,
.operation-table:has(.operation-table__cell_left)
  .operation-table__cell_per-item {
  right: 80px;
}

.operation-table:has(.operation-table__cell_total)
  .operation-table__cell_per-item {
  right: 80px;
}

.operation-table__row_result > td.operation-table__td {
  bottom: 0;
}

.operation-table__td_result {
  font-size: 16px;
  font-weight: 700;
}

.operation-table__image {
  --width: 85px;
  --height: 76px;
}

.operation-table-production__td {
  position: relative;
}

.operation-table-production__icon {
  color: var(--text-color);
}

.operation-table-production__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
}

.operation-table-production__icon_not-exist {
  position: absolute;
  right: 8px;
  bottom: 8px;
}

.operation-table__td_operation {
  position: relative;
}

.operation-table__skeleton {
  min-height: 1lh;
}

.operation-table__th.operation-table__th_delay-start
  :deep(.table-th-sort__content) {
  hyphens: none;
  overflow-wrap: normal;
}

.operation-table__skeleton_image {
  width: 100px;
  height: 100px;
  margin: 0 auto;
}

.operation-table__skeleton_operation {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}
</style>
