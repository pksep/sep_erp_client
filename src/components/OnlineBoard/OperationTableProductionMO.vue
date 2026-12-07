<template>
  <YTable
    ref="table"
    class="operation-table"
    data-testid="OperationTable-table"
    data-tour-id="OperationTableProductionMO-Table"
    :column-count="dynamicCountColumn"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="handlePaginate"
  >
    <template #colspan>
      <!-- popover -->
      <col class="no-print" style="width: 28px" />

      <col
        v-for="column in sortedColgroupItems"
        :key="column.key"
        :style="{ width: `${column.width}px` }"
      />
    </template>

    <template #head>
      <YHeadTableRow
        data-testid="OperationTable-theadRow"
        data-tour-id="OperationTableProductionMO-TheadRow"
      >
        <YTableTh
          class="no-print"
          data-testid="OperationTable-Popover"
          data-tour-id="OperationTableProductionMO-Popover"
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
            data-tour-id="OperationTableProductionMO-thExecutionTime"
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
        class="no-print"
        data-testid="OperationTable-SearchInput"
        data-tour-id="OperationTableProductionMO-SearchInput"
        placeholder="Поиск по обозначению и наименованию"
        style="width: 590px"
        show-history
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>
    <template #body>
      <template v-if="isLoading">
        <YTableRow v-for="l in 20" :key="l" class="operation-table__row">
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
          :key="`${item.productionTaskId}-${item.detalId}-${item.detalProductionTaskId ?? 'none'}`"
          class="td-row operation-table__row"
          data-testid="OperationTable-tbodyRow"
          is-observed
          :scrolled-element="tableRef?.scrollWrapperRef?.slotRef"
        >
          <template #default>
            <!-- Действия -->
            <YTableTd
              class="center no-print"
              data-testid="OperationTable-Popover"
              @click="
                openPopover(
                  `${item.detalId}-${item.productionTaskId}-${item.detalProductionTaskId ?? 'none'}`
                )
              "
              @click.stop
            >
              <div class="center_block">
                <ActionPopover
                  tooltip="Список заказов и др."
                  :is-show="
                    state.openPopover[
                      `${item.detalId}-${item.productionTaskId}-${item.detalProductionTaskId ?? 'none'}`
                    ]
                  "
                  :options="[
                    {
                      value: 'Список заказов',
                      permission: ORDERS_LIST_VIEW_POLICY,
                      function: () => openShipments(item)
                    },
                    {
                      value: 'Производственные задания',
                      disabled:
                        !item.detalProductionTaskId ||
                        !permissionsStore.canRequirement(
                          PRODUCTION_TASKS_VIEW_PERMISSION
                        ),
                      disabledReason: !item.detalProductionTaskId
                        ? 'Для этой строки ПЗ металлообработки ещё не назначено'
                        : PRODUCTION_TASKS_VIEW_PERMISSION.reason,
                      function: () => {
                        state.selectProductionTaskId =
                          item.detalProductionTaskId;
                        state.isShowProductionTaskModal = true;
                      }
                    },
                    {
                      value: 'Принадлежность',
                      function: () =>
                        (state.selectNeedShipmentDetalId = item.detalId)
                    },

                    {
                      value: 'ПЗ по родителям',
                      disabled: !permissionsStore.canRequirement(
                        PRODUCTION_TASKS_VIEW_PERMISSION
                      ),
                      disabledReason: PRODUCTION_TASKS_VIEW_PERMISSION.reason,
                      function: () => {
                        handleClickOnParentPT(item.detalId);
                      }
                    }
                  ]"
                  @close="
                    () =>
                      (state.openPopover[
                        `${item.detalId}-${item.productionTaskId}-${item.detalProductionTaskId ?? 'none'}`
                      ] = false)
                  "
                />
              </div>
            </YTableTd>

            <template v-for="column in sortedColumnItemsBody" :key="column.key">
              <component :is="column.render({ item, inx })" />
            </template>
          </template>

          <template #skeleton>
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
        <ModalDetal
          :id="state.selectDetalId"
          :data-testid="`OperationTable-ModalDetal${state.selectDetalId}`"
          :open="state.openDetal"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.entityIdForShipment"
          :open="state.isShowOrdersModal"
          :type="EntityTypes.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`OperationTable-PrintControls-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.metaloworkingId"
          :open="state.showOperationPathModal"
          :production-task-id="state.selectProductionTaskId"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-close="unmountCloseModal"
          @unmount-mark-ban="unmountBanMark"
        />

        <ModalOneProductionTaskNew
          :id="state.selectProductionTaskId"
          :open="state.isShowProductionTaskModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectNeedShipmentDetalId"
          :open="!!state.selectNeedShipmentDetalId"
          :type="IzdType.detal"
          @unmount-close="state.selectNeedShipmentDetalId = null"
        />

        <ModalProductionTaskByParents
          :id="state.selectDetalId"
          :open="state.isShowProductionTaskByParentsModal"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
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
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import {
  getVisibleExcelColumnDefinitions,
  OnlineBoardMetalByAssemblyExcelExportColumnDefinitions
} from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  Fragment,
  h,
  nextTick,
  reactive,
  useTemplateRef,
  type VNodeChild,
  watch,
  withDirectives
} from 'vue';
import {
  StockOrderType,
  ProductionPlanSortField,
  ModelOperation,
  ModelMarks,
  IGetDeficitsDetalByProductionTask,
  EntityTypes,
  IzdType,
  tablesEnumConfig,
  metalDeficitByAssembleTableConfig,
  worksHors
} from '@pksep/zod-shared';
import {
  IOperationTabelProps,
  IOperationTableEmit,
  IOnlineBoardProductionMOItem
} from '@/components/OnlineBoard/interfaces/interface';
import { useProductionTaskStore } from '@/stores/production-task';
import { showMessage } from '@/utils';
import { getTimeHoursAndMinutes } from '@/utils/time';
import TableImage from '@/UI/TableImage.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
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
import { Table, TableTd, TableTh, Tooltip as YTooltip } from '@pksep/yui';
import TableThSort from '@/UI/Table/TableThSort.vue';
import {
  ITableHeaderRenderData,
  ITableSortThItem,
  ITableSortItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';
import { TCalculatedCreatedAndNeedTimeProductionDelaySortField } from '@/utils/interface/sorting';
import { isSortDescActive } from '@/utils/guards/sorting/is-sort-desc-active';
import vNumberColored from '@/utils/directives/v-number-colored';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import { usePermissionsStore } from '@/stores/permissions';
import {
  DETALS_VIEW_PERMISSION,
  PRODUCTION_TASKS_VIEW_PERMISSION
} from '@/utils/permissions/permission-policies';

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalOperationPathMetaloworking = defineAsyncComponent(
  () =>
    import('@/components/Metalloworking/ModalOperationPathMetaloworking.vue')
);
const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);
const ModalNeedShipmentsToSclad = defineAsyncComponent(
  () => import('../Sclad/ModalNeedShipmentsToSclad.vue')
);
const ModalProductionTaskByParents = defineAsyncComponent(
  () =>
    import(
      '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue'
    )
);
const ModalOperationByPt = defineAsyncComponent(
  () => import('@/components/ProductionTask/ModalOperationByPt.vue')
);
const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);

const props = withDefaults(defineProps<IOperationTabelProps>(), {
  isErrorFetch: false
});

const emit =
  defineEmits<
    IOperationTableEmit<TCalculatedCreatedAndNeedTimeProductionDelaySortField>
  >();

/**
 * Запрашивает повторную загрузку данных доски МО у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с сохраненными параметрами таблицы.
  emit('unmount-refresh');
};

const productionTaskStore = useProductionTaskStore();
const permissionsStore = usePermissionsStore();

const tableStore = useTablesStore();
const { configTables } = storeToRefs(tableStore);

const visibleColumns = computed<tablesEnumConfig[]>(() => {
  if (props.sortArr?.length) {
    // Родитель уже передает видимые колонки в порядке TableSettings.
    return props.sortArr;
  }

  // Fallback оставляем для сценариев, где таблицу используют без sort-arr.
  return (
    configTables.value?.metalworking_deficit_by_assemble
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || metalDeficitByAssembleTableConfig
  );
});

const timeColumns = new Set<tablesEnumConfig>([
  tablesEnumConfig.totalTimePerItem,
  tablesEnumConfig.totalTime,
  tablesEnumConfig.totalRemainingTime
]);

type OperationListItem = Partial<ModelOperation> & {
  actualCount?: number;
  calculateNeedsTime?: string;
  startTime?: Date | string | null;
  full_name?: string;
  isCorrectDate?: boolean;
  markCreated?: number;
  countCreated?: number;
  minutesToDo?: number;
};

type OperationTableItem = IOnlineBoardProductionMOItem & {
  calculatedCreateTime?: string;
  entity?: {
    attention?: boolean;
    description?: string;
    discontinued?: boolean;
  };
};

type OperationTableRenderData = {
  item: OperationTableItem;
  inx: number;
};

type OperationTableColumn = ITableSortItem<tablesEnumConfig> & {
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
      column: OperationTableColumn;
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
  value: string | number;
};

/**
 * Рендерит готовый заголовок таблицы для переданной колонки.
 * @param column - Колонка с функцией рендера заголовка.
 * @param selected - Признак выбранной колонки.
 * @param colspan - Количество физических колонок для объединения.
 * @returns VNode заголовка таблицы.
 */
const renderHeaderLabel = (
  column: OperationTableColumn,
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
const renderProductionMoHeaderTooltip = (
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
const renderProductionMoHeader = (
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
  const currentTimeClass = timeClassByKey[data.key];
  const currentTimeHeaderStyle = timeHeaderStyleByKey[data.key];
  const isTimeColumn = timeColumns.has(data.key);

  // Time-колонки находятся во второй строке заголовка и не получают rowspan.
  return h(
    TableTh,
    {
      'data-excel-column': data.key,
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
        renderProductionMoHeaderTooltip(label, dataTestId, withTooltip)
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
const renderProductionMoSortHeader = (
  data: ITableHeaderRenderData<tablesEnumConfig>,
  label: string,
  dataTestId: string,
  dataTourId: string,
  sortType: TCalculatedCreatedAndNeedTimeProductionDelaySortField,
  withTooltip = true,
  classes: string[] = []
): VNodeChild => {
  const headerData = data as OperationHeaderRenderData;

  // Сортируемые колонки находятся в первой строке и сохраняют общий стиль th.
  return h(
    TableThSort,
    {
      'data-excel-column': data.key,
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
        renderProductionMoHeaderTooltip(label, dataTestId, withTooltip)
    }
  );
};

/**
 * Возвращает максимальное количество операций в строке таблицы.
 */
const getMaxLengthOperation = computed(() => {
  let maxSize = 1;

  for (const item of props.items) {
    // Колонка операций должна иметь одинаковую ширину для всех строк.
    const size = item.detalTechProcess?.operations?.length || 0;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
});

/**
 * Рендерит простую текстовую ячейку таблицы.
 */
const renderSimpleCell = (
  className: string | string[],
  dataTestId: string,
  value: VNodeChild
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
 * Рендерит простую текстовую ячейку таблицы.
 */
const renderSimpleCellWithNumberDirective = (
  className: string | string[],
  dataTestId: string,
  value: string | number,
  isPositiveColored: boolean = false,
  colorValue: string | number = value
): VNodeChild =>
  // Для цвета используем минуты: текст чч:мм не является числом.
  withDirectives(
    h(
      TableTd,
      {
        class: className,
        'data-testid': dataTestId
      },
      {
        default: () => value
      }
    ),
    [
      [
        vNumberColored,
        colorValue,
        undefined,
        {
          isPositive: isPositiveColored
        }
      ]
    ]
  );

/**
 * Рендерит ячейку с изображением детали.
 */
const renderImageCell = (data: OperationTableRenderData): VNodeChild =>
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
          avaAlt: data.item?.detalAva,
          avaPath: data.item?.detalAva,
          thumbnailPath: data.item?.detalThumbnailPath,
          scrolledElement: tableRef?.value?.scrollWrapperRef?.slotRef
        })
    }
  );

/**
 * Рендерит кликабельную ячейку наименования с предупреждающими иконками.
 */
const renderNameCell = (data: OperationTableRenderData): VNodeChild =>
  withDirectives(
    h(
      TableTd,
      {
        class: 'operation-table__td operation-table__td_name link',
        'data-testid': 'OperationTable-tdName',
        onClick: () => openModal(data.item.detalId)
      },
      {
        default: () =>
          h(
            TableNameCell,
            {
              attention: data.item?.entity?.attention,
              description: data.item?.entity?.description,
              discontinued: data.item.entity?.discontinued,
              footerDataTestid: `OperationTableProductionMO-Row${data.item.detalId}-Name-Footer`,
              isOrderedByStockOrder: data.item?.isOrderedByStockOrder,
              isShowReadness: false,
              operations: data.item.detalTechProcess?.operations?.length || 0,
              onUnmountClickOperation: () => openOperationPath(data.item),
              readness: 0
            },
            {
              default: () => data.item.detalName
            }
          )
      }
    ),
    [[vPermissionDisabled, DETALS_VIEW_PERMISSION]]
  );

/**
 * Рендерит ячейку начала работ с проверкой раннего старта.
 */
const renderStartTimeCell = (data: OperationTableRenderData): VNodeChild => {
  // Вся цепочка проверяется по соседним операциям, а первая — только относительно сейчас.
  const alert = getOperationSequenceStartAlert(
    data.item.startTime,
    data.item.detalTechProcess?.operations || []
  );

  return h(
    TableTd,
    {
      class: ['center operation-table-production-mo__td', alert.className],
      'data-testid': 'OperationTable-tdStartDate'
    },
    () => [
      data.item.startTime
        ? getLocalDateAndTime(data.item.startTime, true)
        : '-',
      alert.tooltip
        ? h(TableTimeAttentionIcon, {
            class: 'operation-table-production-mo__icon_time',
            tooltip: alert.tooltip
          })
        : ''
    ]
  );
};

/**
 * Рендерит ячейку требуемого времени готовности.
 */
const renderRequiredTimeCell = (data: OperationTableRenderData): VNodeChild =>
  withDirectives(
    h(
      TableTd,
      {
        class: [
          'center operation-table-production-mo__td',
          {
            link: data.item.startTime
          }
        ],
        'data-testid': 'OperationTable-tdUrgencyDate',
        onClick: () => handleClickOnRequiredTime(data.item)
      },
      {
        default: () =>
          data.item.startTime
            ? getLocalDateAndTime(data.item.startTime, true)
            : '-'
      }
    ),
    [[vPermissionDisabled, ORDERS_LIST_VIEW_POLICY]]
  );

/**
 * Рендерит расчетную дату изготовления с предупреждениями по датам и времени.
 */
const renderPlanDateCell = (data: OperationTableRenderData): VNodeChild =>
  h(
    TableTd,
    {
      class: [
        'operation-table-production-mo__td',
        'center',
        getAlertDateClass(data.item.calculateNeedsTime, data.item.startTime),
        {
          color_red: getAlertIsNotExistMainTime(
            data.item.detalTechProcess?.operations
          )
        }
      ],
      'data-testid': 'OperationTable-tdPlanDate'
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
              class: 'operation-table-production-mo__icon_time',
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
        getAlertIsNotExistMainTime(data.item.detalTechProcess?.operations)
          ? h(TableIsNotExistTimeIcon, {
              class:
                'operation-table-production-mo__icon operation-table-production-mo__icon_not-exist'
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
  data: OperationTableRenderData
): VNodeChild =>
  renderSimpleCell(
    'center',
    'OperationTable-tdChildrenCalculateNeedsTime',
    getLocalDateAndTime(
      (data.item as Record<string, any>).childrenCalculateNeedsTime,
      true
    ) || '-'
  );

/** Показывает просрочку первой операции полного задания; пустое значение остаётся прочерком. */
const renderWorkStartReadinessDelayCell = (
  data: OperationTableRenderData
): VNodeChild => {
  const workStartReadinessDelay = data.item.workStartReadinessDelay;
  const isNumberDelay = typeof workStartReadinessDelay === 'number';

  // Цвет применяем только для фактически полученного числового значения.
  return renderSimpleCellWithNumberDirective(
    ['center'],
    'OperationTable-tdWorkStartReadinessDelay',
    isNumberDelay ? getTimeHoursAndMinutes(workStartReadinessDelay) : '-',
    true,
    workStartReadinessDelay ?? '-'
  );
};

const renderCalculatedStartTimeDelayCell = (
  data: OperationTableRenderData
): VNodeChild => {
  const calculatedStartTimeDelay = data.item.calculatedStartTimeDelay;
  const isNumberDelay = typeof calculatedStartTimeDelay === 'number';

  // Цвет применяем только для фактически полученного числового значения.
  return renderSimpleCellWithNumberDirective(
    ['center'],
    'OperationTable-tdCalculatedStartTimeDelay',
    isNumberDelay ? getTimeHoursAndMinutes(calculatedStartTimeDelay) : '-',
    true,
    calculatedStartTimeDelay ?? '-'
  );
};

/**
 * Рендерит набор ячеек операций с учетом максимальной длины списка операций.
 */
const renderOperationListCell = (data: OperationTableRenderData): VNodeChild =>
  h(
    Fragment,
    null,
    drawOperations(data.item).map((operation, operInx) => {
      // В пустые позиции приходит 0, поэтому свойства операции читаются безопасно.
      const operationItem = operation as OperationListItem;

      return h(
        TableTdOperationExtension,
        {
          operationDelays: operationItem,
          id: operationItem.id,
          'data-tour-id': operationItem.id
            ? 'OperationTableProductionMO-OperationCell'
            : undefined,
          key: `oper_${data.item.detalId}_${operInx}`,
          class: [
            'operation-table-production-mo__td operation-table-production-mo__td_operation',
            {
              // Локальный класс сохраняет нейтральный фон и общую подсветку строки.
              'operation-table-production-mo__td_operation-neutral':
                operationItem.id &&
                (data.item.shipmentByProductionTask || 0) === 0
            }
          ],
          count: operationItem.actualCount,
          dateExecute: operationItem.calculateNeedsTime,
          // Время подготовки добавляется один раз к оставшейся партии.
          executionTime: worksHors(
            operationItem,
            Math.max(
              0,
              (operationItem.actualCount || 0) -
                (operationItem.markCreated || 0)
            )
          ),
          finishedCount: operationItem.markCreated,
          isCorrectDate: operationItem.isCorrectDate,
          isHasMaterial: data.item.isHasMaterial,
          isShowMaterialInfo: operInx === 0,
          mainTime: operationItem.mainTime,
          startTime: operationItem.startTime,
          prevDateExecute: getOperationDateNeighbours(
            operationItem,
            data.item.detalTechProcess?.operations || []
          ).previous?.calculateNeedsTime,
          nextStartTime: getOperationDateNeighbours(
            operationItem,
            data.item.detalTechProcess?.operations || []
          ).next?.startTime,
          onUnmountClick: (operationId: number) =>
            handleClickOnOperation(
              operationId,
              data.item.detalProductionTaskId,
              data.item.metalloworkingDetalId,
              StockOrderType.metall,
              data.item.shipmentByProductionTask || 0
            )
        },
        {
          default: () => operationItem.full_name
        }
      );
    })
  );

/**
 * Формирует список видимых колонок таблицы с функциями рендера ячеек.
 */
const visibleItems = computed<OperationTableColumn[]>(() => {
  const items: OperationTableColumn[] = [];

  for (const item of visibleColumns.value) {
    // Порядок switch повторяет конфигурацию колонок и задает поведение каждой ячейки.
    switch (item) {
      case tablesEnumConfig.number:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              '№',
              'OperationTable-thNumber',
              'OperationTableProductionMO-thNumber',
              false
            ),
          width: 40,
          dataTestId: 'OperationTable-thNumber',
          dataTourId: 'OperationTableProductionMO-thNumber',
          render: (data: OperationTableRenderData) =>
            renderSimpleCell('center', 'OperationTable-tdNumber', data.inx + 1)
        });
        break;

      case tablesEnumConfig.relativeProductionTaskId:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              'Номер ПЗ сборки',
              'OperationTable-thProductionTaskNumber',
              'OperationTableProductionMO-thProductionTaskNumber',
              false
            ),
          width: 70,
          dataTestId: 'OperationTable-thProductionTaskNumber',
          dataTourId: 'OperationTableProductionMO-thProductionTaskNumber',
          render: (data: OperationTableRenderData) =>
            renderSimpleCell(
              'center',
              'OperationTable-tdProductionTaskNumber',
              h(ProductionTaskNumber, {
                productionTaskId: data.item.productionTaskId
              })
            )
        });
        break;

      case tablesEnumConfig.productionTaskDueDate:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              'Дата выполнения ПЗ',
              'OperationTable-thProductionTaskFinishDate',
              'OperationTableProductionMO-thProductionTaskFinishDate',
              false
            ),
          width: 90,
          dataTestId: 'OperationTable-thProductionTaskFinishDate',
          dataTourId: 'OperationTableProductionMO-thProductionTaskFinishDate',
          render: (data: OperationTableRenderData) =>
            renderSimpleCell(
              'center',
              'OperationTable-tdProductionTaskFinishDate',
              getLocalDate(data.item.productionTaskDueDate)
            )
        });
        break;

      case tablesEnumConfig.image:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              'Изображение',
              'OperationTable-thImage',
              'OperationTableProductionMO-thImage',
              false
            ),
          width: 95,
          dataTestId: 'OperationTable-thImage',
          dataTourId: 'OperationTableProductionMO-thImage',
          render: renderImageCell
        });
        break;

      case tablesEnumConfig.designation:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              'Обозначение',
              'OperationTable-thDesignation',
              'OperationTableProductionMO-thDesignation',
              false
            ),
          width: 140,
          dataTestId: 'OperationTable-thDesignation',
          dataTourId: 'OperationTableProductionMO-thDesignation',
          render: (data: OperationTableRenderData) =>
            renderSimpleCell(
              {
                color_red: !data.item.detalShipment
              },
              'OperationTable-tdDesignation',
              data.item.detalDesignation
            )
        });
        break;

      case tablesEnumConfig.name:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              'Наименование',
              'OperationTable-thName',
              'OperationTableProductionMO-thName',
              false
            ),
          width: 180,
          dataTestId: 'OperationTable-thName',
          dataTourId: 'OperationTableProductionMO-thName',
          render: renderNameCell
        });
        break;

      case tablesEnumConfig.startTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              'Начало работ сборки',
              'OperationTable-thStartDate',
              'OperationTableProductionMO-thStartDate',
              false
            ),
          width: 90,
          dataTestId: 'OperationTable-thStartDate',
          dataTourId: 'OperationTableProductionMO-thStartDate',
          render: renderStartTimeCell
        });
        break;

      case tablesEnumConfig.calculatedCreateTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoSortHeader(
              data,
              'Требуемое время готовности',
              'OperationTable-thUrgencyDate',
              'OperationTableProductionMO-thUrgencyDate',
              ProductionPlanSortField.calculatedCreateTime,
              false
            ),
          width: 100,
          dataTestId: 'OperationTable-thUrgencyDate',
          dataTourId: 'OperationTableProductionMO-thUrgencyDate',
          render: renderRequiredTimeCell
        });
        break;

      case tablesEnumConfig.calculateNeedsTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoSortHeader(
              data,
              'Расчетная дата изготовления',
              'OperationTable-thPlanDate',
              'OperationTableProductionMO-thPlanDate',
              ProductionPlanSortField.calculateNeedsTime,
              false
            ),
          width: 108,
          dataTestId: 'OperationTable-thPlanDate',
          dataTourId: 'OperationTableProductionMO-thPlanDate',
          render: renderPlanDateCell
        });
        break;

      case tablesEnumConfig.workStartReadinessDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              'Просрочка готовности начала работ, чч:мм',
              'OperationTable-thWorkStartReadinessDelay',
              'OperationTableProductionMO-thWorkStartReadinessDelay',
              false
            ),
          width: 100,
          dataTestId: 'OperationTable-thWorkStartReadinessDelay',
          dataTourId: 'OperationTableProductionMO-thWorkStartReadinessDelay',
          render: data => renderWorkStartReadinessDelayCell(data)
        });
        break;

      case tablesEnumConfig.calculatedStartTimeDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoSortHeader(
              data,
              'Просрочка расчётного начала работ, чч:мм',
              'OperationTable-thCalculatedStartTimeDelay',
              'OperationTableProductionMO-thCalculatedStartTimeDelay',
              ProductionPlanSortField.calculatedStartTimeDelay,
              false,
              ['operation-table__th_delay-start']
            ),
          width: 100,
          dataTestId: 'OperationTable-thCalculatedStartTimeDelay',
          dataTourId: 'OperationTableProductionMO-thCalculatedStartTimeDelay',
          render: data => renderCalculatedStartTimeDelayCell(data)
        });
        break;

      case tablesEnumConfig.productionDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoSortHeader(
              data,
              'Просрочка изготовления, чч:мм',
              'OperationTable-thProductionDelay',
              'OperationTableProductionMO-thProductionDelay',
              ProductionPlanSortField.productionDelay,
              false
            ),
          width: 100,
          dataTestId: 'OperationTable-thProductionDelay',
          dataTourId: 'OperationTableProductionMO-thProductionDelay',
          render: data =>
            renderSimpleCellWithNumberDirective(
              ['center'],
              'OperationTable-tdProductionDelay',
              getTimeHoursAndMinutes(data.item.productionDelay),
              true,
              data.item.productionDelay ?? 0
            )
        });
        break;

      case tablesEnumConfig.childrenCalculateNeedsTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              'Готовность к комплектации',
              'OperationTable-thChildrenCalculateNeedsTime',
              'OperationTableProductionMO-thChildrenCalculateNeedsTime',
              false
            ),
          width: 110,
          dataTestId: 'OperationTable-thChildrenCalculateNeedsTime',
          dataTourId: 'OperationTableProductionMO-thChildrenCalculateNeedsTime',
          render: renderChildrenCalculateNeedsTimeCell
        });
        break;

      case tablesEnumConfig.deficitByProductionTask:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              'Дефицит по ПЗ',
              'OperationTable-thNeedDeficitCount',
              'OperationTableProductionMO-thNeedDeficitCount',
              false
            ),
          width: 80,
          dataTestId: 'OperationTable-thNeedDeficitCount',
          dataTourId: 'OperationTableProductionMO-thNeedDeficitCount',
          render: (data: OperationTableRenderData) =>
            renderSimpleCellWithNumberDirective(
              'center',
              'OperationTable-tdNeedDeficitCount',
              data.item.deficitByDetal
            )
        });
        break;

      case tablesEnumConfig.orderedByProduction:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoSortHeader(
              data,
              'Заказано по ПЗ МО',
              'OperationTable-thOrderedProductionTaskMO',
              'OperationTableProductionMO-thOrderedProductionTaskMO',
              ProductionPlanSortField.orderedByProduction,
              false
            ),
          width: 80,
          dataTestId: 'OperationTable-thOrderedProductionTaskMO',
          dataTourId: 'OperationTableProductionMO-thOrderedProductionTaskMO',
          render: (data: OperationTableRenderData) =>
            renderSimpleCell(
              'center',
              'OperationTable-tdOrderedProductionTaskMO',
              data.item.shipmentByProductionTask || 0
            )
        });
        break;

      case tablesEnumConfig.ordered:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              'Заказано на производстве',
              'OperationTable-thOrdered',
              'OperationTableProductionMO-thOrdered',
              true
            ),
          width: 83,
          dataTestId: 'OperationTable-thOrdered',
          dataTourId: 'OperationTableProductionMO-thOrdered',
          render: (data: OperationTableRenderData) =>
            renderSimpleCell(
              'center',
              'OperationTable-tdOrdered',
              data.item.actualCount
            )
        });
        break;

      case tablesEnumConfig.operationList:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              'Операции',
              'OperationTable-thOperations',
              'OperationTableProductionMO-thOperations',
              false
            ),
          width: 162,
          dataTestId: 'OperationTable-thOperations',
          dataTourId: 'OperationTableProductionMO-thOperations',
          render: renderOperationListCell
        });
        break;

      case tablesEnumConfig.totalTimePerItem:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              '1 шт',
              'OperationTable-thItemTime',
              'OperationTableProductionMO-thItemTime',
              false
            ),
          width: 80,
          dataTestId: 'OperationTable-thItemTime',
          dataTourId: 'OperationTableProductionMO-thItemTime',
          timeClass: 'operation-table__cell_per-item',
          timeHeaderStyle:
            'color: var(--text-brand); height: 50px; border-left: 1px solid var(--border-table);',
          render: (data: OperationTableRenderData) =>
            renderSimpleCell(
              'center operation-table__cell_per-item',
              'OperationTable-tdItemTime',
              getTimeHoursAndMinutes(data.item.productionTime)
            )
        });
        break;

      case tablesEnumConfig.totalTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              'Все по ПЗ',
              'OperationTable-thAllTime',
              'OperationTableProductionMO-thAllTime',
              false
            ),
          width: 80,
          dataTestId: 'OperationTable-thAllTime',
          dataTourId: 'OperationTableProductionMO-thAllTime',
          timeClass: 'operation-table__cell_total',
          timeHeaderStyle:
            'color: var(--text-brand); height: 50px; padding-inline: 22px !important;',
          render: (data: OperationTableRenderData) =>
            renderSimpleCell(
              'center operation-table__cell_total',
              'OperationTable-tdAllTime',
              getTimeHoursAndMinutes(data.item.productionTimeCurrent)
            )
        });
        break;

      case tablesEnumConfig.totalRemainingTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderProductionMoHeader(
              data,
              'Осталось на ПЗ',
              'OperationTable-thLeftTime',
              'OperationTableProductionMO-thLeftTime',
              false
            ),
          width: 80,
          dataTestId: 'OperationTable-thLeftTime',
          dataTourId: 'OperationTableProductionMO-thLeftTime',
          timeClass: 'operation-table__cell_left',
          timeHeaderStyle: 'color: var(--text-brand); height: 50px;',
          render: (data: OperationTableRenderData) =>
            renderSimpleCell(
              'center operation-table__cell_left',
              'OperationTable-tdLeftTime',
              getTimeHoursAndMinutes(data.item.productionTimeRemaining)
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
 * Возвращает позицию колонки в сохраненном пользовательском порядке.
 */
const getSortIndex = (key: tablesEnumConfig): number => {
  const index = props.sortArr?.indexOf(key) ?? -1;

  // Колонки без сохраненной позиции остаются после отсортированных.
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
};

/**
 * Сортирует видимые колонки по сохраненному конфигу позиций.
 */
const sortedColumnItems = computed<OperationTableColumn[]>(() => {
  if (!props.sortArr?.length) return visibleItems.value;

  return [...visibleItems.value].sort(
    (firstColumn, secondColumn) =>
      getSortIndex(firstColumn.key) - getSortIndex(secondColumn.key)
  );
});

/**
 * Возвращает колонки времени для второй строки заголовка.
 */
const timeColumnItems = computed<OperationTableColumn[]>(() =>
  sortedColumnItems.value.filter(column => timeColumns.has(column.key))
);

/**
 * Формирует первую строку заголовков с общей группой для колонок времени.
 */
const sortedHeaderItems = computed<OperationHeaderItem[]>(() => {
  const headerItems: OperationHeaderItem[] = [];
  let isTimeGroupAdded = false;

  sortedColumnItems.value.forEach(column => {
    if (timeColumns.has(column.key)) {
      // Группа времени должна появиться один раз на позиции первой time-колонки.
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
 * Разворачивает логические колонки в физические colgroup-колонки таблицы.
 */
const sortedColgroupItems = computed<OperationColgroupItem[]>(() => {
  const items: OperationColgroupItem[] = [];

  sortedColumnItems.value.forEach(column => {
    if (column.key === tablesEnumConfig.operationList) {
      // Операции занимают несколько физических колонок в зависимости от данных.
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
 */
const sortedColumnItemsBody = computed<OperationTableColumn[]>(
  () => sortedColumnItems.value
);

/**
 * Возвращает количество физических колонок таблицы с учетом popover-колонки.
 */
const dynamicCountColumn = computed<number>(() => {
  // popover-колонка не входит в пользовательский конфиг, но входит в разметку.
  return sortedColgroupItems.value.length + 1;
});

/**
 * Возвращает классы ячейки skeleton для специальных колонок.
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
 * Возвращает классы skeleton-элемента для специальных колонок.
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
 * Возвращает количество физических колонок, которое занимает итоговая ячейка.
 */
const getResultColumnColspan = (columnKey: tablesEnumConfig): number => {
  if (columnKey === tablesEnumConfig.operationList) {
    // Итоговая строка должна учитывать все развернутые колонки операций.
    return getMaxLengthOperation.value;
  }

  return 1;
};

/**
 * Возвращает значение итоговой ячейки для колонки времени.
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
 * Возвращает классы итоговой ячейки для колонки времени.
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
 * Формирует ячейки итоговой строки в том же порядке, что и тело таблицы.
 */
const resultRowCells = computed<OperationResultRowCell[]>(() => {
  const cells: OperationResultRowCell[] = [];
  let mergedColspan = 1;
  let isResultTitleAdded = false;

  sortedColumnItemsBody.value.forEach(column => {
    const resultValue = getResultColumnValue(column.key);

    if (resultValue === undefined) {
      // Неитоговые колонки объединяются до первой колонки со значением.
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

const state = reactive({
  searchString: props.searchString,
  selectProduct: null,
  selectDetalId: null,
  selectNeedShipmentDetalId: null,
  selectedId: null,
  selectedEntityId: null,
  selecteEntityType: null,

  openDetal: false,
  openPopover: {},
  entityIdForShipment: null,
  getAllCount: computed(() => productionTaskStore.getOnlineBoardCount),
  metaloworkingId: null,
  selectProductionTaskId: null,
  showOperationPathModal: false,
  isShowOrdersModal: false,
  isShowProductionTaskByParentsModal: false,
  isShowProductionTaskModal: false,
  isShowOperationByPtModal: false,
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
    [ProductionPlanSortField.productionDelay]: {
      sortField: ProductionPlanSortField.productionDelay,
      sortDesc: undefined,
      number: 0
    },
    [ProductionPlanSortField.calculatedStartTimeDelay]: {
      sortField: ProductionPlanSortField.calculatedStartTimeDelay,
      sortDesc: undefined,
      number: 0
    },
    [ProductionPlanSortField.orderedByProduction]: {
      sortField: ProductionPlanSortField.orderedByProduction,
      sortDesc: undefined,
      number: 0
    }
  } as Record<
    TCalculatedCreatedAndNeedTimeProductionDelaySortField,
    ITableSortThItemWithNumber<TCalculatedCreatedAndNeedTimeProductionDelaySortField>
  >
});

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table');

watch(
  visibleColumns,
  () => {
    const checkedColumns: [
      tablesEnumConfig,
      TCalculatedCreatedAndNeedTimeProductionDelaySortField
    ][] = [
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

/**
 * Прокидывает событие блокировки отметки наружу с текущим id МО.
 */
const unmountBanMark = (mark: ModelMarks): void => {
  // Без выбранного МО событие не имеет контекста для родителя.
  if (state.metaloworkingId)
    emit('unmount-ban-mark', mark, state.metaloworkingId);
};

/**
 * Прокидывает измененный список операций наружу с текущим id МО.
 */
const unmountChangeOperations = (operations: ModelOperation[]): void => {
  // Проверяем id, чтобы не отправлять событие после закрытия модального окна.
  if (state.metaloworkingId)
    emit('unmount-change-operations', operations, state.metaloworkingId);
};

/**
 * Возвращает активные колонки сортировки с внутренним приоритетом.
 * @returns Активные колонки сортировки.
 */
const getActiveSortColumns =
  (): ITableSortThItemWithNumber<TCalculatedCreatedAndNeedTimeProductionDelaySortField>[] => {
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
const getSortItemsForEmit =
  (): ITableSortThItem<TCalculatedCreatedAndNeedTimeProductionDelaySortField>[] => {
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
const handleChangeThSort = (
  sortType: TCalculatedCreatedAndNeedTimeProductionDelaySortField
): void => {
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
 * Обрабатывает клик по дейсвтию "ПЗ по родителям"
 *
 * Открывает модальное окно со список пз родителей
 * @param id
 */
const handleClickOnParentPT = (id: number): void => {
  if (!permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION))
    return;

  // Сохраняем id детали для модального окна ПЗ родителей.
  state.selectDetalId = id;
  state.isShowProductionTaskByParentsModal = true;
};

/**
 * Дополняет список операций пустыми ячейками до максимальной длины.
 */
const drawOperations = (item: IGetDeficitsDetalByProductionTask) => {
  const operations = item.detalTechProcess?.operations || [];
  const differenseSize = getMaxLengthOperation.value - operations?.length;

  if (differenseSize) {
    // Пустые значения нужны, чтобы строки сохраняли одинаковое количество td.
    const generateEmptyOperation = new Array(differenseSize).fill(0);
    return operations.concat(generateEmptyOperation);
  }

  return operations;
};

/**
 * Открывает карточку детали.
 */
const openModal = (detalId: number) => {
  if (!permissionsStore.canRequirement(DETALS_VIEW_PERMISSION)) return;

  // Сначала задаем флаг открытия, затем передаем id выбранной детали.
  state.openDetal = true;
  state.selectDetalId = detalId;
};

/**
 * Открывает модальное окно заказов по детали.
 */
const openShipments = (item: IGetDeficitsDetalByProductionTask): void => {
  // В модалку заказов передается id детали из текущей строки.
  state.entityIdForShipment = item.detalId;
  state.isShowOrdersModal = true;
};

/**
 * Переключает popover действий для строки.
 */
const openPopover = (id: number | string): void => {
  if (!state.openPopover[id]) {
    // При открытии нового popover закрываем предыдущие.
    state.openPopover = {};
  }

  state.openPopover[id] = !state.openPopover[id];
};

/**
 * Сбрасывает состояние всех модальных окон таблицы.
 */
const unmountCloseModal = (): void => {
  // При закрытии операции сохраняем ее тип до окончания анимации выхода.
  const isOperationClosing = state.isShowOperationByPtModal;

  // Очистка нужна, чтобы следующее открытие не использовало старые id.
  state.metaloworkingId = null;
  state.showOperationPathModal = false;
  state.isShowOrdersModal = false;
  state.isShowProductionTaskByParentsModal = false;
  state.selectDetalId = null;
  state.isShowOperationByPtModal = false;
  state.isShowProductionTaskModal = false;
  state.openDetal = false;

  if (!isOperationClosing) clearOperationByPtSelection();
};

/** Очищает выбранную операцию после завершения анимации закрытия. */
const clearOperationByPtSelection = (): void => {
  // Повторно открытое окно должно сохранить новый контекст.
  if (state.isShowOperationByPtModal) return;

  state.selectedId = null;
  state.selecteEntityType = null;
  state.selectedEntityId = null;
  state.selectProductionTaskId = null;
};

/**
 * Открывает список заказов по требуемому времени при наличии даты старта.
 */
const handleClickOnRequiredTime = (
  item: IGetDeficitsDetalByProductionTask
): void => {
  // Если старт не рассчитан, список заказов по дате не открываем.
  if (!item.startTime) return;

  // Требуемая дата относится к детали текущей строки.
  openShipments(item);
};

/**
 * Открывает модальное окно операции по ПЗ.
 */
const handleClickOnOperation = (
  operationId: number,
  productionTaskId: number,
  entityId: number,
  entityType: StockOrderType,
  shipmentByProductionTask?: number
): void => {
  if (!shipmentByProductionTask || shipmentByProductionTask === 0) {
    // Нельзя открыть операцию по ПЗ, если деталь не заказана.
    showMessage('', 'Деталь не заказана в ПЗ', 'w');
    return;
  }

  // Сохраняем контекст операции для модального окна.
  state.selectedId = operationId;
  state.selecteEntityType = entityType;
  state.selectedEntityId = entityId;
  state.selectProductionTaskId = productionTaskId;

  // Сначала монтируем окно закрытым, чтобы переход отработал при открытии.
  nextTick((): void => {
    state.isShowOperationByPtModal = true;
  });
};

/**
 * Открывает маршрут операций металлообработки.
 */
const openOperationPath = (entity: IGetDeficitsDetalByProductionTask) => {
  if (
    !entity.detalTechProcess?.operations?.length ||
    !entity.metalloworkingDetalId
  )
    return showMessage('', 'Нет Технологической операции!', 'w');

  // В модалку маршрута передается id позиции металлообработки.
  state.metaloworkingId = entity.metalloworkingDetalId;
  // ПЗ строки определяет основную операцию и подсветку в остальных операциях.
  state.selectProductionTaskId = entity.detalProductionTaskId;
  state.showOperationPathModal = true;
};

/**
 * Отправляет поисковую строку родительскому компоненту.
 */
const handleSearch = (val: string) => {
  // Поиск выполняется на уровне родителя, таблица только эмитит значение.
  emit('unmount-search', val);
};

/**
 * Отправляет событие пагинации родительскому компоненту.
 */
const handlePaginate = (event: Event) => {
  // YTable передает событие скролла, родитель решает загружать ли следующую страницу.
  emit('unmount-pagination', event);
};
/** Логическая колонка операций выбирается один раз, даже когда занимает несколько ячеек. */
const excelColumnDefinitions = computed(() =>
  getVisibleExcelColumnDefinitions(
    {
      ...OnlineBoardMetalByAssemblyExcelExportColumnDefinitions,
      // Сохраняем подписи табло и с закреплённой версией общей библиотеки.
      startTime: {
        ...OnlineBoardMetalByAssemblyExcelExportColumnDefinitions.startTime,
        header: 'Начало работ сборки'
      },
      ordered: {
        ...OnlineBoardMetalByAssemblyExcelExportColumnDefinitions.ordered,
        header: 'Заказано на производстве'
      }
    },
    sortedColumnItemsBody.value.map(column => column.key)
  )
);
defineExpose({ excelColumnDefinitions });
</script>

<style scoped>
.operation-table {
  height: calc(100vh - 369px);
  color: var(--text-primary);
}

.founded-operation {
  border: 1.5px solid var(--text-primary) !important;
}

.operation {
  padding: 6.5px 8px;

  & p {
    margin: 0;
  }

  & span {
    font-weight: 700;
  }

  & .center_block {
    margin-block: 5px;
    gap: 5px;
    font-weight: 700;
  }

  & .operation-duration-time {
    font-size: 12px;
  }

  & .operation-end-time {
    font-weight: 400;
  }
}

td {
  overflow-wrap: anywhere;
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

td.operation-table__td_name {
  overflow: hidden;
  position: relative;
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

.operation-table__th_time {
  hyphens: auto;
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

td.operation-table-production-mo__td_operation-neutral,
td.table-td-operation_empty {
  background-color: var(--table-surface);
  transition: background-color 0.2s ease;
}

/* Подсветка нейтральных ячеек сохраняет статусные цвета операций. */
.operation-table__row:hover
  > td:not(
    .table-td-operation_started,
    .table-td-operation_finished,
    .table-td-operation_queue
  ),
.operation-table__row:hover > td.table-td-operation_empty,
.operation-table__row:hover
  > td.operation-table-production-mo__td_operation-neutral {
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

.operation-table__td_result {
  font-size: 16px;
  font-weight: 700;
}

.operation-table__image {
  --width: 85px;
  --height: 76px;
}

.operation-table-production-mo__td {
  position: relative;
}

.operation-table-production-mo__td_operation {
  height: 125px;
}

.operation-table-production-mo__icon {
  color: var(--text-primary);
}

.operation-table-production-mo__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
}

.operation-table-production-mo__icon_not-exist {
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
