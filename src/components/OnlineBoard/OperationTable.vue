<template>
  <YTable
    class="operation-table"
    data-testid="OperationTable-table"
    data-tour-id="OperationTable-Table"
    :column-count="dynamicCountColumn"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="handlePaginate"
  >
    <template #colspan>
      <!-- popover -->
      <col class="no-print" style="width: 26px" />

      <col
        v-for="column in sortedColgroupItems"
        :key="column.key"
        :style="{ width: `${column.width}px` }"
      />
    </template>

    <template #head>
      <YHeadTableRow
        data-testid="OperationTable-theadRow"
        data-tour-id="OperationTable-TheadRow"
      >
        <YTableTh
          class="no-print operation-table__th"
          data-testid="OperationTable-Popover"
          data-tour-id="OperationTable-Popover"
          rowspan="2"
          style="height: 30px"
        />

        <template v-for="headItem in sortedHeaderItems" :key="headItem.key">
          <component
            :is="
              renderHeaderLabel(
                headItem.column,
                selectedColumns?.has(headItem.column.key) ?? false,
                headItem.colspan
              )
            "
            v-if="headItem.type === 'column'"
          />

          <YTableTh
            v-else
            class="operation-table__th operation-table__th_time"
            data-testid="OperationTable-thExecutionTime"
            data-tour-id="OperationTable-thExecutionTime"
            style="height: 30px"
            :class="{
              'selected-th': timeColumnItems.some(column =>
                selectedColumns?.has(column.key)
              )
            }"
            :colspan="timeColumnItems.length"
          >
            Время выполнения, чч:мм
          </YTableTh>
        </template>
      </YHeadTableRow>

      <YHeadTableRow
        class="operation-table__head-row operation-table__head-row_time"
        data-testid="OperationTable-theadRow-2"
      >
        <component
          :is="
            renderHeaderLabel(column, selectedColumns?.has(column.key) ?? false)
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
        <YTableRow v-for="l in 10" :key="l" class="operation-table__row">
          <!-- popover -->
          <YTableTd class="operation-table__td">
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <YTableTd
            v-for="column in sortedColgroupItems"
            :key="column.key"
            class="operation-table__td"
            :class="getSkeletonCellClass(column.columnKey)"
          >
            <YSkeleton
              class="operation-table__skeleton"
              :class="getSkeletonClass(column.columnKey)"
            />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="(item, inx) of items"
          :key="`${item.id}_${inx}`"
          class="td-row operation-table__row"
          data-testid="OperationTable-tbodyRow"
        >
          <!-- Действия -->
          <YTableTd
            class="center no-print"
            data-testid="OperationTable-Popover"
            @click="openPopover(item.id)"
            @click.stop
          >
            <div class="center_block">
              <ActionPopover
                tooltip="Список заказов"
                :is-show="state.openPopover[item.id]"
                :options="[
                  {
                    value: 'Список заказов',
                    permission: ORDERS_LIST_VIEW_POLICY,
                    function: () => openShipments(item)
                  }
                ]"
                @close="() => (state.openPopover[item.id] = false)"
              />
            </div>
          </YTableTd>

          <template v-for="column in sortedColumnItemsBody" :key="column.key">
            <component :is="column.render({ item, inx })" />
          </template>
        </YTableRow>

        <YTableRow v-if="isPaginating" class="operation-table__row">
          <!-- popover -->
          <YTableTd class="operation-table__td">
            <YSkeleton class="operation-table__skeleton" />
          </YTableTd>

          <YTableTd
            v-for="column in sortedColgroupItems"
            :key="column.key"
            class="operation-table__td"
            :class="getSkeletonCellClass(column.columnKey)"
          >
            <YSkeleton
              class="operation-table__skeleton"
              :class="getSkeletonClass(column.columnKey)"
            />
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-if="items.length"
          id="result-row"
          class="td-row operation-table__row operation-table__row_result result-row"
          data-testid="OperationTable-tbodyRow"
          data-print-summary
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

      <Teleport to="body">
        <ModalCbed
          :id="state.selectCbed?.id"
          :data-testid="`OperationTable-ModalCbed${state.selectCbed?.id}`"
          :open="state.openCbed"
          @unmount-close="unmountCloseModal"
        />
        <ModalProduct
          :id="state.selectProduct?.id"
          :data-testid="`OperationTable-ModalProduct${state.selectProduct?.id}`"
          :open="state.openProduct"
          @unmount-close="unmountCloseModal"
        />
        <ModalDetal
          :id="state.selectDetal?.id"
          :data-testid="`OperationTable-ModalDetal${state.selectDetal?.id}`"
          :open="state.openDetal"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          v-if="state.shipmentKey"
          :id="state.entityIdForShipment"
          :key="state.shipmentKey"
          :type="state.entityTypeForShipment"
        />

        <ModalOperationPath
          :assemble-id="state.assembleId"
          :data-testid="`OperationTable-PrintControls-ModalOperation`"
          :open="state.showAssembleOperationPathModal"
          :production-task-id="state.selectProductionTaskId"
          @unmount-change-options="unmountChangeOperations"
          @unmount-close="closeOperationModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`OperationTable-PrintControls-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.metaloworkingId"
          :open="state.showOperationPathModal"
          :production-task-id="state.selectProductionTaskId"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-close="closeOperationModal"
          @unmount-mark-ban="unmountBanMark"
        />

        <ModalOperationByPt
          :entity-id="state.selectedEntityId"
          :entity-type="state.selecteEntityType"
          :open="state.isShowOperationByPtModal"
          :operation-id="state.selectedId"
          :production-task-id="state.selectProductionTaskId"
          @unmount-close="unmountCloseModal"
          @unmount-end-animation="clearOperationByPtSelection"
        />

        <ModalOneProductionTaskNew
          :id="state.selectProductionTaskId"
          :open="state.isShowProductionTaskModal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import {
  getVisibleExcelColumnDefinitions,
  OnlineBoardExcelExportColumnDefinitions
} from '@pksep/zod-shared';
import { random } from 'lodash';
import {
  computed,
  defineAsyncComponent,
  Fragment,
  h,
  nextTick,
  reactive,
  withDirectives,
  type VNodeChild,
  watch
} from 'vue';
import {
  StockOrderType,
  ActionEntityTypes,
  ModelAssemble,
  ModelMetaloworking,
  ModelOperation,
  ModelMarks,
  tablesEnumConfig,
  onlineBoardTableConfig,
  ProductionPlanSortField,
  worksHors
} from '@pksep/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import {
  IOperationTabelProps,
  IOperationTableEmit
} from '@/components/OnlineBoard/interfaces/interface';
import { useProductionTaskStore } from '@/stores/production-task';
import { showMessage } from '@/utils';
import { getTimeHoursAndMinutes } from '@/utils/time';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import getAlertIsNotExistMainTime from '@/utils/operation/getAlertIsNotExistMainTime';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import {
  getOperationDateNeighbours,
  getOperationSequenceStartAlert
} from '@/utils/date/get-operation-date-alert';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { DateAlertMessage } from '@/utils/enums';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import {
  Badges,
  BadgesTypeEnum,
  TableTd,
  TableTh,
  Tooltip as YTooltip
} from '@pksep/yui';
import {
  ITableHeaderRenderData,
  ITableSortItem,
  ITableSortThItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';
import TableThSort from '@/UI/Table/TableThSort.vue';
import { isSortDescActive } from '@/utils/guards/sorting/is-sort-desc-active';
import vNumberColored from '@/utils/directives/v-number-colored';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { usePermissionsStore } from '@/stores/permissions';
import { getCatalogEntityViewPermission } from '@/utils/permissions/permission-policies';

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
const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);

const props = withDefaults(defineProps<IOperationTabelProps>(), {
  isErrorFetch: false
});

const tableStore = useTablesStore();
const { configTables } = storeToRefs(tableStore);

const emit = defineEmits<IOperationTableEmit>();

/**
 * Запрашивает повторную загрузку данных онлайн-доски у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель хранит параметры запроса и выполняет фактическое обновление.
  emit('unmount-refresh');
};

const productionTaskStore = useProductionTaskStore();
const permissionsStore = usePermissionsStore();

const markColumns = new Set<tablesEnumConfig>([
  tablesEnumConfig.totalTimePerItem,
  tablesEnumConfig.totalTime,
  tablesEnumConfig.totalRemainingTime
]);
const state = reactive({
  searchString: props.searchString,
  selectCbed: null,
  selectProduct: null,
  selectDetal: null,

  pathCDN: computed(() => PATH_TO_FILE_CDN),

  selectedId: null,
  selecteEntityType: null,
  selectedEntityId: null,
  selectProductionTaskId: null,
  isShowOperationByPtModal: false,

  tdSelect: null,
  openProduct: false,
  openDetal: false,
  openCbed: false,
  shipmentKey: null,
  entityTypeForShipment: null,
  openPopover: {},
  entityIdForShipment: null,
  getAllCount: computed(() => productionTaskStore.getOnlineBoardCount),
  metaloworkingId: null,
  assembleId: null,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  showAssembleOperationPathModal: false,
  isShowProductionTaskModal: false,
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
    [ProductionPlanSortField.calculatedStartTimeDelay]: {
      sortField: ProductionPlanSortField.calculatedStartTimeDelay,
      sortDesc: undefined,
      number: 0
    }
  } as Record<
    ProductionPlanSortField,
    ITableSortThItemWithNumber<ProductionPlanSortField>
  >
});

/**
 * Возвращает максимальное количество операций в строках таблицы.
 * @returns Количество физических колонок для списка операций.
 */
const getMaxLengthOperation = computed(() => {
  let maxSize = 1;
  if (props.isLoading) return maxSize;
  for (const item of props.items) {
    // Минимум одна колонка нужна даже для строк без операций.
    const size = item.operations?.length;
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
    configTables.value?.online_board
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || onlineBoardTableConfig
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
      [
        tablesEnumConfig.calculatedStartTimeDelay,
        ProductionPlanSortField.calculatedStartTimeDelay
      ]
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

type OperationRenderData = {
  inx: number;
  item: any;
};

type OperationColumn = ITableSortItem<tablesEnumConfig> & {
  dataTourId?: string;
  timeClass?: string;
  timeHeaderStyle?: string | Record<string, string>;
};

type OperationHeaderRenderData = ITableHeaderRenderData<tablesEnumConfig> & {
  colspan?: number;
};

type OperationColgroupItem = {
  columnKey: tablesEnumConfig;
  key: string;
  width: number;
};

type OperationHeaderItem =
  | {
      column: OperationColumn;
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

/**
 * Рендерит готовый заголовок таблицы для переданной колонки.
 * @param column - Колонка с функцией рендера заголовка.
 * @param selected - Признак выбранной колонки.
 * @param colspan - Количество физических колонок для объединения.
 * @returns VNode заголовка таблицы.
 */
const renderHeaderLabel = (
  column: OperationColumn,
  selected: boolean,
  colspan?: number
): VNodeChild =>
  column.headerLabel({
    colspan,
    key: column.key,
    selected
  } as OperationHeaderRenderData);

/**
 * Рендерит текст заголовка с tooltip полного названия колонки.
 * @param label - Текст заголовка.
 * @param dataTestId - Идентификатор заголовка для тестов.
 * @param withTooltip - Нужно ли оборачивать текст в tooltip.
 * @returns VNode текста заголовка.
 */
const renderOperationHeaderTooltip = (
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
 * @param withTooltip - Нужно ли показывать tooltip для текста заголовка.
 * @returns VNode th заголовка.
 */
const renderOperationHeader = (
  data: ITableHeaderRenderData<tablesEnumConfig>,
  label: string,
  dataTestId: string,
  dataTourId: string,
  withTooltip = true
): VNodeChild => {
  const headerData = data as OperationHeaderRenderData;
  const timeClassByKey: Partial<Record<tablesEnumConfig, string>> = {
    [tablesEnumConfig.totalTimePerItem]: 'operation-table__cell_per-item',
    [tablesEnumConfig.totalTime]: 'operation-table__cell_total',
    [tablesEnumConfig.totalRemainingTime]: 'operation-table__cell_left'
  };
  const timeHeaderStyleByKey: Partial<
    Record<tablesEnumConfig, string | Record<string, string>>
  > = {
    [tablesEnumConfig.totalTimePerItem]:
      'color: var(--text-brand); height: 50px; border-left: 1px solid var(--border-table);',
    [tablesEnumConfig.totalTime]: 'color: var(--text-brand); height: 50px;',
    [tablesEnumConfig.totalRemainingTime]:
      'color: var(--text-brand); height: 50px;'
  };
  const isTimeColumn = markColumns.has(data.key);

  // Обычные колонки находятся в первой строке, time-колонки - во второй.
  return h(
    TableTh,
    {
      'data-excel-column': data.key,
      class: [
        'operation-table__th',
        timeClassByKey[data.key],
        { 'selected-th': data.selected }
      ],
      colspan: headerData.colspan,
      'data-testid': dataTestId,
      'data-tour-id': dataTourId,
      rowspan: isTimeColumn ? undefined : 2,
      style: isTimeColumn ? timeHeaderStyleByKey[data.key] : 'height: 30px'
    },
    {
      default: () =>
        renderOperationHeaderTooltip(label, dataTestId, withTooltip)
    }
  );
};

const renderOperationSortHeader = (
  data: ITableHeaderRenderData<tablesEnumConfig>,
  label: string,
  dataTestId: string,
  dataTourId: string,
  sortType: ProductionPlanSortField,
  withTooltip = true,
  classes: string[] = []
): VNodeChild => {
  const headerData = data as OperationHeaderRenderData;
  const timeClassByKey: Partial<Record<tablesEnumConfig, string>> = {
    [tablesEnumConfig.totalTimePerItem]: 'operation-table__cell_per-item',
    [tablesEnumConfig.totalTime]: 'operation-table__cell_total',
    [tablesEnumConfig.totalRemainingTime]: 'operation-table__cell_left'
  };
  const timeHeaderStyleByKey: Partial<
    Record<tablesEnumConfig, string | Record<string, string>>
  > = {
    [tablesEnumConfig.totalTimePerItem]:
      'color: var(--text-brand); height: 50px; border-left: 1px solid var(--border-table);',
    [tablesEnumConfig.totalTime]:
      'color: var(--text-brand); height: 50px; padding-inline: 22px !important;',
    [tablesEnumConfig.totalRemainingTime]:
      'color: var(--text-brand); height: 50px;'
  };
  const isTimeColumn = markColumns.has(data.key);

  // Обычные колонки находятся в первой строке, time-колонки - во второй.
  return h(
    TableThSort,
    {
      'data-excel-column': data.key,
      class: [
        'operation-table__th',
        timeClassByKey[data.key],
        { 'selected-th': data.selected },
        ...classes
      ],
      disabled: props.isLoading || props.isPaginating,
      modelValue: state.sortThColumns[sortType].sortDesc,
      colspan: headerData.colspan,
      'data-testid': dataTestId,
      'data-tour-id': dataTourId,
      rowspan: isTimeColumn ? undefined : 2,
      style: isTimeColumn ? timeHeaderStyleByKey[data.key] : 'height: 30px',
      'onUpdate:modelValue': (value: boolean | undefined) => {
        // Синхронизируем направление сортировки с v-model TableThSort.
        state.sortThColumns[sortType].sortDesc = value;
      },
      onUnmountChange: () => handleChangeThSort(sortType)
    },
    {
      default: () =>
        renderOperationHeaderTooltip(label, dataTestId, withTooltip)
    }
  );
};

/**
 * Рендерит текстовую ячейку таблицы.
 * @param className - CSS-классы ячейки.
 * @param dataTestId - Идентификатор для тестов.
 * @param value - Значение для отображения.
 * @returns VNode ячейки таблицы.
 */
const renderTextCell = (
  className: string | string[],
  dataTestId: string,
  value: string | number
): VNodeChild =>
  h(
    TableTd,
    {
      class: className,
      'data-testid': dataTestId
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
 * @param isPositiveColored - Нужно ли подсвечивать неотрицательные значения зеленым.
 * @param colorValue - Исходное число для проверки знака независимо от формата текста.
 * @returns VNode ячейки таблицы с директивой.
 */
const renderTextCellWithNumberDirective = (
  className: string | string[],
  dataTestId: string,
  value: string | number,
  isPositiveColored = false,
  colorValue: string | number = value
): VNodeChild =>
  // Для цвета используем минуты: текст чч:мм не является числом.
  withDirectives(renderTextCell(className, dataTestId, value), [
    [
      vNumberColored,
      colorValue,
      undefined,
      {
        isPositive: isPositiveColored
      }
    ]
  ]);

/**
 * Рендерит изображение производственной сущности.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки изображения.
 */
const renderImageCell = (data: OperationRenderData): VNodeChild =>
  h(
    TableTd,
    {
      class: 'center',
      'data-testid': 'OperationTable-tdImage'
    },
    {
      default: () =>
        h(TableImage, {
          class: 'operation-table__image',
          avaAlt: data.item?.entity?.name,
          avaPath: data.item.entity?.ava_path,
          thumbnailPath: data.item.entity?.ava_thumbnail_path
        })
    }
  );

/**
 * Рендерит кликабельное наименование с признаками внимания.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки наименования.
 */
const renderNameCell = (data: OperationRenderData): VNodeChild =>
  withDirectives(
    h(
      TableTd,
      {
        class: 'operation-table__td operation-table__td_name link',
        'data-testid': 'OperationTable-tdName',
        onClick: () => openModal(data.item)
      },
      {
        default: () =>
          h(
            TableNameCell,
            {
              attention: data.item?.entity?.attention,
              description: data.item?.entity?.description,
              discontinued: data.item.entity?.discontinued,
              footerDataTestid: `OperationTable-Row${data.item.id}-Name-Footer`,
              isOrderedByStockOrder: data.item?.isOrderedByStockOrder,
              isShowReadness: false,
              operations: data.item.operations?.length || 0,
              onUnmountClickOperation: () => openOperationPath(data.item),
              readness: 0
            },
            {
              default: () => data.item.entity?.name
            }
          )
      }
    ),
    [
      [
        vPermissionDisabled,
        getCatalogEntityViewPermission(
          props.workingType === StockOrderType.metall
            ? ActionEntityTypes.detal
            : data.item?.type_izd
        )
      ]
    ]
  );

/**
 * Рендерит тип изделия бейджем.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки типа.
 */
const renderEntityTypeCell = (data: OperationRenderData): VNodeChild =>
  h(
    TableTd,
    {
      'data-testid': 'OperationTable-tdType',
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
            text: data.item?.type_izd === ActionEntityTypes.cbed ? 'СБ' : 'ИЗД'
          })
        )
    }
  );

/**
 * Рендерит дату начала работ с предупреждением.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки начала работ.
 */
const renderStartTimeCell = (data: OperationRenderData): VNodeChild => {
  // Вся цепочка проверяется по соседним операциям, а первая — только относительно сейчас.
  const alert = getOperationSequenceStartAlert(
    data.item.startTime,
    data.item.entity?.techProcesses?.operations || []
  );

  return h(
    TableTd,
    {
      class: ['center operation-table__td', alert.className],
      'data-testid': 'OperationTable-tdStartTime'
    },
    () => [
      data.item.startTime
        ? getLocalDateAndTime(data.item.startTime, true)
        : '-',
      alert.tooltip
        ? h(TableTimeAttentionIcon, {
            class: 'operation-table__icon_time',
            tooltip: alert.tooltip
          })
        : ''
    ]
  );
};

/**
 * Рендерит требуемое время готовности.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки требуемого времени.
 */
const renderRequiredTimeCell = (data: OperationRenderData): VNodeChild =>
  withDirectives(
    h(
      TableTd,
      {
        class: [
          'center operation-table__td',
          {
            link: data.item.calculatedCreateTime
          }
        ],
        'data-testid': 'OperationTable-tdStartTime',
        onClick: () => handleClickOnRequiredTime(data.item)
      },
      {
        default: () =>
          data.item.calculatedCreateTime
            ? getLocalDateAndTime(data.item.calculatedCreateTime, true)
            : '-'
      }
    ),
    [[vPermissionDisabled, ORDERS_LIST_VIEW_POLICY]]
  );

/**
 * Рендерит расчетную дату изготовления с предупреждениями.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки расчетной даты.
 */
const renderCalculateNeedsTimeCell = (data: OperationRenderData): VNodeChild =>
  h(
    TableTd,
    {
      class: [
        'center operation-table__td',
        getAlertDateClass(
          data.item.calculateNeedsTime,
          data.item.calculatedCreateTime
        ),
        {
          color_red: getAlertIsNotExistMainTime(
            data.item.entity?.techProcesses?.operations
          )
        }
      ],
      'data-testid': 'OperationTable-tdEstimateDate'
    },
    {
      default: () => [
        data.item.calculateNeedsTime
          ? getLocalDateAndTime(data.item.calculateNeedsTime, true)
          : '-',
        data.item.isHasIncorrectDate ||
        getAlertDateClass(
          data.item.calculateNeedsTime,
          data.item.calculatedCreateTime
        )
          ? h(TableTimeAttentionIcon, {
              class: 'operation-table__icon_time',
              tooltip: getDateTooltip([
                [
                  data.item.isHasIncorrectDate,
                  DateAlertMessage.lateNextOperation
                ],
                [
                  getAlertDateClass(
                    data.item.calculateNeedsTime,
                    data.item.calculatedCreateTime
                  ),
                  DateAlertMessage.latePrepare
                ]
              ])
            })
          : '',
        getAlertIsNotExistMainTime(data.item.entity?.techProcesses?.operations)
          ? h(TableIsNotExistTimeIcon, {
              class: 'operation-table__icon operation-table__icon_not-exist'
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
  data: OperationRenderData
): VNodeChild =>
  renderTextCell(
    'center',
    'OperationTable-tdChildrenCalculateNeedsTime',
    getLocalDateAndTime(data.item.childrenCalculateNeedsTime, true) || '-'
  );

/** Показывает просрочку первой операции полного задания; пустое значение остаётся прочерком. */
const renderWorkStartReadinessDelayCell = (
  data: OperationRenderData
): VNodeChild => {
  const workStartReadinessDelay = data.item.workStartReadinessDelay;
  const isNumberDelay = typeof workStartReadinessDelay === 'number';

  // Директиву применяем только для фактически полученного числового значения.
  return renderTextCellWithNumberDirective(
    'center',
    'OperationTable-tdWorkStartReadinessDelay',
    isNumberDelay ? getTimeHoursAndMinutes(workStartReadinessDelay) : '-',
    isNumberDelay,
    workStartReadinessDelay ?? '-'
  );
};

const renderCalculatedStartTimeDelayCell = (
  data: OperationRenderData
): VNodeChild => {
  const calculatedStartTimeDelay = data.item.calculatedStartTimeDelay;
  const isNumberDelay = typeof calculatedStartTimeDelay === 'number';

  // Директиву применяем только для фактически полученного числового значения.
  return renderTextCellWithNumberDirective(
    'center',
    'OperationTable-tdCalculatedStartTimeDelay',
    isNumberDelay ? getTimeHoursAndMinutes(calculatedStartTimeDelay) : '-',
    isNumberDelay,
    calculatedStartTimeDelay ?? '-'
  );
};

/**
 * Рендерит список операций с добивкой до максимальной длины.
 * @param data - Данные строки таблицы.
 * @returns VNode с набором ячеек операций.
 */
const renderOperationListCell = (data: OperationRenderData): VNodeChild =>
  h(
    Fragment,
    null,
    drawOperations(data.item).map((operation, operInx) =>
      h(
        TableTdOperationExtension,
        {
          operationDelays: operation,
          id: operation.id,
          'data-tour-id': operation.id
            ? 'OperationTable-OperationCell'
            : undefined,
          key: `oper_${data.item.id}_${operInx}`,
          class: 'operation-table__td operation-table__td_operation',
          count: operation.actualCount,
          dateExecute: operation.calculateNeedsTime,
          // Норма относится ко всему незавершённому количеству операции.
          executionTime: worksHors(
            operation,
            Math.max(
              0,
              (operation.actualCount || 0) - (operation.markCreated || 0)
            )
          ),
          finishedCount: operation.markCreated,
          isCorrectDate: operation.isCorrectDate,
          isHasMaterial: data.item.isHasMaterial,
          isShowMaterialInfo:
            operInx === 0 && props.workingType === StockOrderType.metall,
          mainTime: operation.mainTime,
          startTime: operation.startTime,
          prevDateExecute: getOperationDateNeighbours(
            operation,
            data.item.entity?.techProcesses?.operations || []
          ).previous?.calculateNeedsTime,
          nextStartTime: getOperationDateNeighbours(
            operation,
            data.item.entity?.techProcesses?.operations || []
          ).next?.startTime,
          onUnmountClick: (operationId: number) =>
            handleClickOnOperation(
              operationId,
              data.item?.actualCountByProduction?.id,
              data.item.id,
              props.workingType,
              data.item.totalOrderedByProductionTask || 0
            )
        },
        {
          default: () => operation.full_name
        }
      )
    )
  );

/**
 * Формирует список видимых колонок с рендерами ячеек.
 * @returns Видимые колонки таблицы.
 */
const visibleItems = computed<OperationColumn[]>(() => {
  const items: OperationColumn[] = [];

  for (const item of visibleColumns.value) {
    // switch задает ширину, заголовок и render для каждой поддержанной колонки.
    switch (item) {
      case tablesEnumConfig.number:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              '№',
              'OperationTable-thNumber',
              'OperationTable-thNumber',
              false
            ),
          width: 40,
          dataTestId: 'OperationTable-thNumber',
          dataTourId: 'OperationTable-thNumber',
          render: (data: OperationRenderData) =>
            renderTextCell('center', 'OperationTable-tdNumber', data.inx + 1)
        });
        break;

      case tablesEnumConfig.image:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              'Изображение',
              'OperationTable-thImage',
              'OperationTable-thImage',
              false
            ),
          width: 95,
          render: renderImageCell
        });
        break;

      case tablesEnumConfig.designation:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              'Обозначение',
              'OperationTable-thDesignation',
              'OperationTable-thDesignation',
              false
            ),
          width: 140,
          render: (data: OperationRenderData) =>
            renderTextCell(
              data.item.shipment ? '' : 'color_red',
              'OperationTable-tdDesignation',
              data.item.entity?.designation || ''
            )
        });
        break;

      case tablesEnumConfig.name:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              'Наименование',
              'OperationTable-thName',
              'OperationTable-thName',
              false
            ),
          width: 180,
          render: renderNameCell
        });
        break;

      case tablesEnumConfig.entityType:
        if (props.workingType !== StockOrderType.ass) break;
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              'Тип',
              'OperationTable-thType',
              'OperationTable-thType',
              false
            ),
          width: 50,
          render: renderEntityTypeCell
        });
        break;

      case tablesEnumConfig.startTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              'Начало работ',
              'OperationTable-thStartTime',
              'OperationTable-thStartTime',
              false
            ),
          width: 90,
          render: renderStartTimeCell
        });
        break;

      case tablesEnumConfig.calculatedCreateTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationSortHeader(
              data,
              'Требуемое время готовности',
              'OperationTable-thNeedTime',
              'OperationTable-thNeedTime',
              ProductionPlanSortField.calculatedCreateTime,
              false
            ),
          width: 100,
          render: renderRequiredTimeCell
        });
        break;

      case tablesEnumConfig.calculateNeedsTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationSortHeader(
              data,
              'Расчётная дата изготовления',
              'OperationTable-thEstimateDate',
              'OperationTable-thEstimateDate',
              ProductionPlanSortField.calculateNeedsTime,
              false
            ),
          width: 108,
          render: renderCalculateNeedsTimeCell
        });
        break;

      case tablesEnumConfig.warehouseReadinessDate:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationSortHeader(
              data,
              'Дата требуемой готовности склада',
              'OperationTable-thWarehouseReadinessDate',
              'OperationTable-thWarehouseReadinessDate',
              ProductionPlanSortField.warehouseReadinessDate
            ),
          width: 100,
          render: (data: OperationRenderData) =>
            renderTextCell(
              'center',
              'OperationTable-tdWarehouseReadinessDate',
              getLocalDate(data.item.entity?.warehouseReadinessDate, '-')
            )
        });
        break;

      case tablesEnumConfig.deficitByProductionTask:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationSortHeader(
              data,
              'Заказано по ПЗ',
              'OperationTable-thOrdered',
              'OperationTable-thOrderedByProduction',
              ProductionPlanSortField.orderedByProduction,
              false
            ),
          width: 100,
          render: (data: OperationRenderData) =>
            renderTextCell(
              'center',
              'OperationTable-tdOrdered',
              data.item.totalOrderedByProductionTask || 0
            )
        });
        break;

      case tablesEnumConfig.ordered:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              'Заказано на производстве',
              'OperationTable-thOrdered',
              'OperationTable-thOrdered',
              true
            ),
          width: 80,
          render: (data: OperationRenderData) =>
            renderTextCell(
              'center',
              'OperationTable-tdOrdered-2',
              data.item.actualCount
            )
        });
        break;

      case tablesEnumConfig.productionDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationSortHeader(
              data,
              'Просрочка изготовления, чч:мм',
              'OperationTable-thProductionDelay',
              'OperationTable-thProductionDelay',
              ProductionPlanSortField.productionDelay,
              false
            ),
          width: 100,
          render: (data: OperationRenderData) =>
            renderTextCellWithNumberDirective(
              'center',
              'OperationTable-tdProductionDelay-2',
              getTimeHoursAndMinutes(data.item.productionDelay),
              true,
              data.item.productionDelay ?? 0
            )
        });
        break;

      case tablesEnumConfig.workStartReadinessDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              'Просрочка готовности начала работ, чч:мм',
              'OperationTable-thWorkStartReadinessDelay',
              'OperationTable-thWorkStartReadinessDelay',
              false
            ),
          width: 100,
          render: data => renderWorkStartReadinessDelayCell(data)
        });
        break;

      case tablesEnumConfig.calculatedStartTimeDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationSortHeader(
              data,
              'Просрочка расчётного начала работ, чч:мм',
              'OperationTable-thCalculatedStartTimeDelay',
              'OperationTable-thCalculatedStartTimeDelay',
              ProductionPlanSortField.calculatedStartTimeDelay,
              false,
              ['operation-table__th_delay-start']
            ),
          width: 100,
          render: data => renderCalculatedStartTimeDelayCell(data)
        });
        break;

      case tablesEnumConfig.childrenCalculateNeedsTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              'Готовность к комплектации',
              'OperationTable-thChildrenCalculateNeedsTime',
              'OperationTable-thChildrenCalculateNeedsTime',
              false
            ),
          width: 108,
          render: renderChildrenCalculateNeedsTimeCell
        });
        break;

      case tablesEnumConfig.readyToComplect:
        if (props.workingType !== StockOrderType.ass) break;
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              'Готово к комплектации',
              'OperationTable-thRendessToComplectation',
              'OperationTable-thRendessToComplectation',
              false
            ),
          width: 80,
          render: (data: OperationRenderData) =>
            renderTextCell(
              'center',
              'OperationTable-rendessToComplectation',
              data.item?.quantityToComplect || 0
            )
        });
        break;

      case tablesEnumConfig.operationList:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              'Операции',
              'OperationTable-thOperations',
              'OperationTable-thOperations',
              false
            ),
          width: 162,
          render: renderOperationListCell
        });
        break;

      case tablesEnumConfig.totalTimePerItem:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              '1 шт',
              'OperationTable-thItemTime',
              'OperationTable-thItemTime',
              false
            ),
          width: 80,
          timeClass: 'operation-table__cell_per-item',
          timeHeaderStyle:
            'color: var(--text-brand); height: 50px; border-left: 1px solid var(--border-table);',
          render: (data: OperationRenderData) =>
            renderTextCell(
              'center operation-table__cell_per-item',
              'OperationTable-tdItemTime',
              getTimeHoursAndMinutes(getExecutionTime(data.item))
            )
        });
        break;

      case tablesEnumConfig.totalTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              'Все',
              'OperationTable-thAllTime',
              'OperationTable-thAllTime',
              false
            ),
          width: 80,
          timeClass: 'operation-table__cell_total',
          timeHeaderStyle:
            'color: var(--text-brand); height: 50px; padding-inline: 22px !important;',
          render: (data: OperationRenderData) =>
            renderTextCell(
              'center operation-table__cell_total',
              'OperationTable-tdAllTime',
              getTimeHoursAndMinutes(getExecutionTime(data.item, true))
            )
        });
        break;

      case tablesEnumConfig.totalRemainingTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderOperationHeader(
              data,
              'Оставшиеся',
              'OperationTable-thLeftTime',
              'OperationTable-thLeftTime',
              false
            ),
          width: 80,
          timeClass: 'operation-table__cell_left',
          timeHeaderStyle: 'color: var(--text-brand); height: 50px;',
          render: (data: OperationRenderData) =>
            renderTextCell(
              'center operation-table__cell_left',
              'OperationTable-tdLeftTime',
              getTimeHoursAndMinutes(getLeftTime(data.item))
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
 * Возвращает позицию колонки из пользовательского порядка.
 * @param key - Ключ колонки.
 * @returns Индекс колонки или большое число для новых колонок.
 */
const getSortIndex = (key: tablesEnumConfig): number => {
  const index = props.sortArr?.indexOf(key) ?? -1;

  // Колонки без позиции не теряются и отображаются в конце.
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
};

/**
 * Сортирует видимые колонки по сохраненному порядку.
 * @returns Отсортированные колонки.
 */
const sortedColumnItems = computed<OperationColumn[]>(() => {
  if (!props.sortArr?.length) return visibleItems.value;

  return [...visibleItems.value].sort(
    (firstColumn, secondColumn) =>
      getSortIndex(firstColumn.key) - getSortIndex(secondColumn.key)
  );
});

/**
 * Возвращает колонки времени для второй строки заголовка.
 * @returns Колонки времени.
 */
const timeColumnItems = computed<OperationColumn[]>(() =>
  sortedColumnItems.value.filter(column => markColumns.has(column.key))
);

/**
 * Формирует первую строку заголовка с группой time-колонок.
 * @returns Элементы заголовка.
 */
const sortedHeaderItems = computed<OperationHeaderItem[]>(() => {
  const headerItems: OperationHeaderItem[] = [];
  let isTimeGroupAdded = false;

  sortedColumnItems.value.forEach(column => {
    if (markColumns.has(column.key)) {
      // Группа времени добавляется один раз на позиции первой time-колонки.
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
 * @returns Физические колонки таблицы.
 */
const sortedColgroupItems = computed<OperationColgroupItem[]>(() => {
  const items: OperationColgroupItem[] = [];

  sortedColumnItems.value.forEach(column => {
    if (column.key === tablesEnumConfig.operationList) {
      // Список операций занимает несколько физических колонок.
      for (let index = 0; index < getMaxLengthOperation.value; index++) {
        items.push({
          columnKey: column.key,
          key: `${column.key}_${index}`,
          width: column.width || 162
        });
      }

      return;
    }

    items.push({
      columnKey: column.key,
      key: column.key,
      width: column.width || 100
    });
  });

  return items;
});

/**
 * Возвращает отсортированные элементы тела таблицы.
 * @returns Колонки тела таблицы.
 */
const sortedColumnItemsBody = computed<OperationColumn[]>(
  () => sortedColumnItems.value
);

/**
 * Возвращает количество физических колонок таблицы с popover-колонкой.
 * @returns Количество колонок.
 */
const dynamicCountColumn = computed<number>(
  () => sortedColgroupItems.value.length + 1
);

/**
 * Возвращает классы td skeleton для специальных колонок.
 * @param columnKey - Ключ колонки.
 * @returns CSS-классы ячейки skeleton.
 */
const getSkeletonCellClass = (columnKey: tablesEnumConfig): string[] => {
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
const getSkeletonClass = (columnKey: tablesEnumConfig): string[] => {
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
 * Возвращает colspan для итоговой строки.
 * @param columnKey - Ключ колонки.
 * @returns Количество физических колонок.
 */
const getResultColumnColspan = (columnKey: tablesEnumConfig): number => {
  if (columnKey === tablesEnumConfig.operationList) {
    // Итоговая строка должна учитывать все развернутые колонки операций.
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
  columnKey: tablesEnumConfig
): string | undefined => {
  switch (columnKey) {
    case tablesEnumConfig.totalTimePerItem:
      return getTimeHoursAndMinutes(props.totalTimePerItem);

    case tablesEnumConfig.totalTime:
      return getTimeHoursAndMinutes(props.totalTime);

    case tablesEnumConfig.totalRemainingTime:
      return getTimeHoursAndMinutes(props.totalRemainingTime);

    default:
      return undefined;
  }
};

/**
 * Возвращает классы итоговой ячейки.
 * @param columnKey - Ключ колонки.
 * @returns CSS-классы итоговой ячейки.
 */
const getResultColumnClasses = (columnKey: tablesEnumConfig): string[] => {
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
 * Формирует ячейки итоговой строки в порядке отображения колонок.
 * @returns Ячейки итоговой строки.
 */
const resultRowCells = computed<OperationResultRowCell[]>(() => {
  const cells: OperationResultRowCell[] = [];
  let mergedColspan = 1;
  let isResultTitleAdded = false;

  sortedColumnItemsBody.value.forEach(column => {
    const resultValue = getResultColumnValue(column.key);

    if (resultValue === undefined) {
      // Неитоговые колонки объединяются до ближайшей колонки со значением.
      mergedColspan += getResultColumnColspan(column.key);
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
      classes: getResultColumnClasses(column.key),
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
 * Прокидывает событие блокировки отметки по текущему маршруту.
 * @param mark - Отметка, которую нужно заблокировать.
 */
const unmountBanMark = (mark: ModelMarks): void => {
  // Для МО и сборки используются разные id маршрутов.
  if (state.metaloworkingId)
    emit('unmount-ban-mark', mark, state.metaloworkingId);

  if (state.assembleId) emit('unmount-ban-mark', mark, state.assembleId);
};

/**
 * Прокидывает измененные операции наружу с id текущего маршрута.
 * @param operations - Новый список операций.
 */
const unmountChangeOperations = (operations: ModelOperation[]): void => {
  // Родителю нужен id маршрута, который сейчас открыт в модальном окне.
  if (state.metaloworkingId)
    emit('unmount-change-operations', operations, state.metaloworkingId);

  if (state.assembleId)
    emit('unmount-change-operations', operations, state.assembleId);
};

/**
 * Закрывает все связанные модальные окна таблицы.
 */
const unmountCloseModal = (): void => {
  // Операция должна сохранить тип до завершения анимации выхода.
  const isOperationClosing = state.isShowOperationByPtModal;

  // Как и раньше, закрываем все окна, открываемые из строки таблицы.
  state.isShowOperationByPtModal = false;
  state.isShowProductionTaskModal = false;
  state.openProduct = false;
  state.openCbed = false;
  state.openDetal = false;

  if (!isOperationClosing) clearOperationByPtSelection();
};

/** Очищает контекст операции после завершения анимации закрытия. */
const clearOperationByPtSelection = (): void => {
  // Повторное открытие до окончания перехода сохраняет новый контекст.
  if (state.isShowOperationByPtModal) return;

  state.selectedId = null;
  state.selecteEntityType = null;
  state.selectedEntityId = null;
  state.selectProductionTaskId = null;
};

/**
 * Открывает список заказов по требуемой дате при наличии расчетной даты.
 * @param item - Строка таблицы.
 */
const handleClickOnRequiredTime = (item: any): void => {
  // Без расчетной даты список заказов не открываем.
  if (!item.calculatedCreateTime) return;

  // Переиспользуем существующий путь открытия «Списка заказов».
  openShipments(item);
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
 * Открывает модальное окно операции по ПЗ.
 * @param operationId - Id операции.
 * @param productionTaskId - Id производственного задания.
 * @param entityId - Id производственной сущности.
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
  // Нельзя открыть операцию, если сущность не заказана в ПЗ.
  if (!shipmentByProductionTask || shipmentByProductionTask === 0) {
    showMessage('', 'Деталь не заказана в ПЗ', 'w');
    return;
  }
  state.selectedId = operationId;
  state.selecteEntityType = entityType;
  state.selectedEntityId = entityId;
  state.selectProductionTaskId = productionTaskId;

  // Сначала монтируем окно с open=false, чтобы переход отработал при открытии.
  nextTick((): void => {
    state.isShowOperationByPtModal = true;
  });
};

/**
 * Считает время выполнения операций.
 * @param item - Производственная сущность с операциями.
 * @param isMultyOperationCount - Нужно ли умножать время на количество.
 * @returns Время выполнения в минутах.
 */
const getExecutionTime = (
  item: (ModelMetaloworking | ModelAssemble) & {
    operations: (ModelOperation & {
      actualCount: number;
      markCreated: number;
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
): number => {
  const operations = item.operations;

  return operations.reduce((aggr, operation) => {
    // Учитываем только количество, которое еще не закрыто отметками.
    const count = Math.max(
      0,
      (operation.actualCount || 0) - (operation.markCreated || 0)
    );

    // Используем формулу производственного пути, включая ноль после завершения.
    return aggr + worksHors(operation, count);
  }, 0);
};

/**
 * Дополняет список операций пустыми значениями до максимальной длины таблицы.
 * @param payload - Строка таблицы с entity.
 * @returns Список операций одинаковой длины для всех строк.
 */
const drawOperations = ({ entity }) => {
  const operationLength = entity?.techProcesses?.operations?.length || 0;
  const differenseSize = getMaxLengthOperation.value - operationLength;

  const operations = entity?.techProcesses?.operations || [];

  if (differenseSize) {
    // Пустые элементы нужны, чтобы строки сохраняли одинаковое число td.
    const generateEmptyOperation = new Array(differenseSize).fill(0);
    return operations.concat(generateEmptyOperation);
  }

  return operations;
};

/**
 * Открывает карточку детали, сборки или изделия.
 * @param item - Строка таблицы.
 */
const openModal = item => {
  const entityType =
    props.workingType === StockOrderType.metall
      ? ActionEntityTypes.detal
      : item?.type_izd;
  const permission = getCatalogEntityViewPermission(entityType);

  if (permission && !permissionsStore.canRequirement(permission)) return;

  // Для МО всегда открывается карточка детали.
  if (props.workingType === StockOrderType.metall) {
    state.openDetal = true;
    state.selectDetal = item?.entity;
    return;
  }

  // Для сборки выбираем модалку по типу изделия.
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
 * Открывает список отгрузок по строке.
 * @param item - Строка таблицы.
 */
const openShipments = item => {
  // Для МО тип сущности всегда деталь, иначе берем тип из строки.
  if (props.workingType === StockOrderType.metall) {
    state.entityTypeForShipment = ActionEntityTypes.detal;
  } else state.entityTypeForShipment = item?.type_izd;

  state.shipmentKey = random(1, 999);
  state.entityIdForShipment = item.entity.id;
};

/**
 * Переключает popover действий строки.
 * @param id - Id строки.
 */
const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    // При открытии нового popover закрываем предыдущие.
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

/**
 * Закрывает модальные окна маршрута операций.
 */
const closeOperationModal = () => {
  // Очищаем оба возможных типа маршрутов.
  state.metaloworkingId = null;
  state.assembleId = null;
  state.keyOperationPathModal = null;
  state.showOperationPathModal = false;
  state.showAssembleOperationPathModal = false;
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

  // Строки без ПЗ сохраняют стандартный складской путь.
  state.selectProductionTaskId = entity.productionTaskId || null;
  if (props.workingType === StockOrderType.ass) {
    state.assembleId = entity?.id;
    state.showAssembleOperationPathModal = true;
  } else if (props.workingType === StockOrderType.metall) {
    state.metaloworkingId = entity?.id;
    state.showOperationPathModal = true;
  }
};

/**
 * Передает поисковую строку родительскому компоненту.
 * @param val - Новое значение поиска.
 */
const handleSearch = (val: string) => {
  emit('unmount-search', val);
};

/**
 * Передает событие пагинации родительскому компоненту.
 * @param event - Событие скролла таблицы.
 */
const handlePaginate = (event: Event) => {
  emit('unmount-pagination', event);
};
/** Логическая колонка операций выбирается один раз, даже когда занимает несколько ячеек. */
const excelColumnDefinitions = computed(() =>
  getVisibleExcelColumnDefinitions(
    OnlineBoardExcelExportColumnDefinitions,
    sortedColumnItemsBody.value.map(column => column.key)
  )
);
defineExpose({ excelColumnDefinitions });
</script>

<style scoped>
.operation-table {
  color: var(--text-primary);
}

.founded-operation {
  border: 1.5px solid var(--text-primary) !important;
}

.table-th {
  height: 66px;
}

th.operation-table__th_time {
  hyphens: auto;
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

td {
  word-break: break-word;
  height: auto;
  min-height: 125px;
}

.operation-table__row:not(.operation-table__row_result)
  > td.table-td-operation {
  height: var(--table-td-operation-min-height, 155px);
}

.operation-table__row:not(.operation-table__row_result)
  > td.table-td-operation
  :deep(.table-td-operation__wrapper) {
  min-height: 100%;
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
  width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.operation-table__td {
  position: relative;
}

td.operation-table__td_name {
  overflow: hidden;
  position: relative;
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
  background: var(--surface-overlay);
  transition: all 0.2s ease;
}

/* Подсветка нейтральных ячеек сохраняет статусные цвета операций. */
.operation-table__row:hover
  > td:not(
    .table-td-operation_started,
    .table-td-operation_finished,
    .table-td-operation_queue
  ),
.operation-table__row:hover > td.table-td-operation_empty {
  background-color: var(--action-secondary-pressed-bg);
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

.operation-table__icon {
  color: var(--text-primary);
}

.operation-table__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
}

.operation-table__icon_not-exist {
  position: absolute;
  right: 8px;
  bottom: 8px;
}

.operation-table__td_result {
  font-size: 16px;
  font-weight: 700;
}

.operation-table__image {
  --width: 85px;
  --height: 76px;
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
  width: 85px;
  height: 76px;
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
