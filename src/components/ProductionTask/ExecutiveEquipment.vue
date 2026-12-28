<template>
  <YTable
    ref="table"
    class="executive-table production-queue-drag-compact production-queue-drag-hide-controls"
    :class="{ 'production-queue-drag-enabled': props.resourceQueueEnabled }"
    :column-count="dynamicCountColumn"
    :data-testid
    @unmount-scroll="!isPaginationSuspended && $emit('unmount-scroll', $event)"
  >
    <template #colspan>
      <!-- drag -->
      <col
        class="no-print"
        style="width: 34px"
        :data-testid="`${dataTestid}-Table-ColumnDrag`"
      />

      <!-- popover -->
      <col
        class="no-print"
        style="width: 26px"
        :data-testid="`${dataTestid}-Table-ColumnPopover`"
      />

      <col
        v-for="column in sortedColgroupItems"
        :key="column.key"
        :class="column.colClass"
        :data-column-select-key="column.key"
        :data-testid="`${dataTestid}-Table-Column${column.key}`"
        :style="{ width: `${column.width}px` }"
      />
    </template>

    <template #head>
      <YHeadTableRow
        class="executive-table__head-row"
        :data-testid="`${dataTestid}-HeadRow1`"
      >
        <YTableTh
          class="executive-table__th executive-table__th_drag no-print"
          :data-testid="`${dataTestid}-HeadRow1-ThNumber`"
          :data-tour-id="getTourId('ExecutiveTable-Th-Drag')"
          :rowspan="markCountColumn > 0 ? 2 : 1"
        />

        <YTableTh
          class="executive-table__th executive-table__th_popover no-print"
          :data-testid="`${dataTestid}-HeadRow1-ThPopover`"
          :data-tour-id="getTourId('ExecutiveTable-Th-Popup')"
          :rowspan="markCountColumn > 0 ? 2 : 1"
        />

        <template v-for="headItem in sortedHeaderItems" :key="headItem.key">
          <component
            :is="
              headItem.column.headerLabel({
                key: headItem.column.key,
                selected: selectedColumns?.has(headItem.column.key) ?? false
              })
            "
            v-if="headItem.type === 'column'"
          />

          <YTableTh
            v-else
            class="executive-table__th executive-table__th_mark-of-completion"
            rowspan="1"
            :class="{
              'selected-th': markColumnItems.some(column =>
                selectedColumns?.has(column.key)
              )
            }"
            :colspan="markCountColumn"
            :data-column-select-group="
              markColumnItems.map(column => column.key).join(' ')
            "
            :data-testid="`${dataTestid}-HeadRow1-ThMarkOfCompletion`"
          >
            Отметки о выполнении
          </YTableTh>
        </template>
      </YHeadTableRow>

      <YHeadTableRow
        v-if="markCountColumn > 0"
        class="executive-table__head-row"
        :data-testid="`${dataTestid}-HeadRow2`"
      >
        <component
          :is="
            column.headerLabel({
              key: column.key,
              selected: selectedColumns?.has(column.key) ?? false
            })
          "
          v-for="column in markColumnItems"
          :key="column.key"
        />
      </YHeadTableRow>
    </template>

    <template #search>
      <QueueStartBoundary
        v-if="props.queueStart"
        :disabled="props.queueBusy"
        :starts="queueRowStarts"
        :viewport="tableRef?.scrollWrapperRef?.slotRef"
        @change="handleQueueStartChange"
      />
      <YSearch
        v-model="state.searchString"
        class="executive-table__search"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        :data-testid="`${dataTestid}-Table-Search`"
        :data-tour-id="getTourId('ExecutiveTable-Search')"
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body-group>
      <draggableComponent
        v-model="displayPositions"
        v-queue-start-boundary="queueStartSlot"
        v-bind="productionQueueDragOptions"
        class="executive-table__body"
        handle=".drag-handle_active"
        tag="tbody"
        :disabled="props.queueBusy"
        :group="productionQueueDragGroup"
        :item-key="getEquipmentQueueKey"
        :move="event => canUseSortableMove() && canMoveEquipmentRow(event)"
        @change="handleChangeOrder"
        @end="stopQueueDrag"
        @start="startQueueDrag"
        @unchoose="stopQueueDrag"
      >
        <template #item="{ element: item, index: idx }">
          <YTableRow
            class="executive-table__row production-queue-drag-compact-row"
            :data-assignment-id="item.assignmentId ?? 'primary'"
            :data-operation-position-id="item.operationPosId"
            :data-queue-row-key="getEquipmentQueueKey(item)"
            :data-testid="`${dataTestid}-Row${item.id}`"
          >
            <template #default>
              <!-- drag -->
              <YTableTd
                class="executive-table__td drag-handle no-print"
                :aria-disabled="
                  props.queueBusy ||
                  (props.resourceQueueEnabled && !canMoveQueuePosition(item)) ||
                  undefined
                "
                :class="{
                  'drag-handle_active':
                    props.resourceQueueEnabled &&
                    !props.queueBusy &&
                    canMoveQueuePosition(item),
                  'drag-handle_disabled': props.queueBusy
                }"
                :data-testid="`${dataTestid}-Tbody-Row${idx}-TdDrag`"
                :title="
                  props.queueBusy ? 'Сохраняется порядок позиций' : undefined
                "
              >
                <div
                  class="center_block"
                  style="height: 100%"
                  :data-testid="`${dataTestid}-Tbody-Row${idx}-TdDrag-Div`"
                >
                  <YIcon
                    color="var(--text-light-color)"
                    name="move"
                    :data-testid="`${dataTestid}-Tbody-Row${idx}-TdDrag-Div-IconMove`"
                  />
                </div>
              </YTableTd>

              <!-- Popopover -->
              <YTableTd
                class="executive-table__td center no-print"
                :data-testid="`${dataTestid}-Row${item.id}-Popover`"
                @click.stop="togglePopover(getEquipmentQueueKey(item))"
              >
                <div
                  class="executive-table__wrapper"
                  :data-testid="`${dataTestid}-Row${item.id}-Popover-Wrapper`"
                >
                  <ActionPopover
                    class="executive-table__popover"
                    :data-testid="`${dataTestid}-Row${item.id}-Popover-Wrapper`"
                    :is-show="
                      statePopover.popoverOpen[getEquipmentQueueKey(item)]
                    "
                    :options="[
                      {
                        value: 'Список заказов',
                        permission: ORDERS_LIST_VIEW_POLICY,
                        function: () => {
                          openShipmentsModal(item);
                        }
                      },

                      {
                        value: 'ПЗ по родителям',
                        disabled: !permissionsStore.canRequirement(
                          PRODUCTION_TASKS_VIEW_PERMISSION
                        ),
                        disabledReason: PRODUCTION_TASKS_VIEW_PERMISSION.reason,
                        function: () => {
                          openModalPTByParents(item);
                        }
                      },
                      ...getDecompositionOptions(item),
                      ...getManualStartTimeOptions(item)
                    ]"
                    @click.stop="togglePopover(getEquipmentQueueKey(item))"
                    @close="closePopover(getEquipmentQueueKey(item))"
                  />
                </div>
              </YTableTd>

              <template
                v-for="column in sortedColumnItemsBody"
                :key="column.key"
              >
                <component
                  :is="column.render({ item, idx })"
                  :data-column-select-key="
                    isMarkColumn(column.key) ? undefined : column.key
                  "
                />
              </template>
            </template>
          </YTableRow>
        </template>
      </draggableComponent>

      <YTableRow
        v-if="items.length"
        class="executive-table__row executive-table__row_result"
        data-print-summary
      >
        <YTableTd
          v-for="cell in resultRowCells"
          :key="cell.key"
          class="executive-table__td"
          :class="cell.classes"
          :colspan="cell.colspan"
        >
          {{ cell.value }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalShipmentsToIzed`"
          :open="state.isShowOrdersModal"
          :type="state.selectedType"
          @unmount-close="unmountCloseModal"
        />

        <ModalInformation
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalEquipment`"
          :open="state.isShowEquipmentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalUserInfo
          :id="state.selectedId"
          :open="state.isShowUserModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProductModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalDetal`"
          :open="state.isShowDetalModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMaterialInformation
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalMaterialInformation`"
          :open="state.isShowMaterialModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`${dataTestid}-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.selectedId"
          :open="state.isShowMetalloworkingOperationModal"
          :production-task-id="state.selectProductionTaskId"
          @unmount-change-operations="handleChangedOperations"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPath
          :assemble-id="state.selectedId"
          :data-testid="`${dataTestid}-ModalOperationPath`"
          :open="state.isShowAssembleOperationModal"
          :production-task-id="state.selectProductionTaskId"
          @unmount-change-options="handleChangedOperations"
          @unmount-close="unmountCloseModal"
        />

        <ModalMark
          :id="state.selectedMarkItem?.id"
          :data-testid="`${dataTestid}-ModalMark`"
          :mark-id="state?.selectedMarkId"
          :open="state?.isShowMarkModal"
          :operation-id="state?.selectedMarkItem?.currentOperation?.id"
          :production-taks-id="state?.selectedMarkItem?.productionTaskId"
          :t-operation-id="
            state?.selectedMarkItem?.currentOperation?.typeOperationId
          "
          :type-izd="state?.selectedMarkItem?.productionOperationType"
          :update="isMarkModalUpdate"
          @close="unmountCloseModal"
          @unmount="handleSavedMark"
        />

        <ModalOperationByPt
          :entity-id="state.selectedEntityId"
          :entity-type="state.selecteEntityType"
          :open="state.isShowOperationByPtModal"
          :operation-id="state.selectedId"
          :production-task-id="state.selectProductionTaskId"
          @unmount-change-operations="handleChangedOperations"
          @unmount-close="unmountCloseModal"
        />

        <ModalProductionTaskByParents
          :id="state.selectedEntityId"
          :open="state.isShowPTByParentModal"
          :type="state.selectedType"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import type { IOption } from '@/components/interface';
import type {
  IExecutiveEquipmentState,
  ExecutiveEquipmentColumn,
  ExecutiveEquipmentHeaderItem,
  ExecutiveEquipmentResultCell,
  ExecutiveEquipmentRenderData
} from './interface/executive-equipment-render';
import {
  isProductionTaskCompletionColumn,
  productionTaskCompletionColumns as markColumns
} from '@/utils/production-task-completion-columns';
import {
  EMPLOYEES_VIEW_PERMISSION,
  ORDERS_LIST_VIEW_POLICY,
  PRODUCTION_TASK_START_TIME_UPDATE_POLICY
} from '@/utils/permissions/permission-policies';
import { usePermissionsStore } from '@/stores/permissions';
import { useRouter } from 'vue-router';
import { PRODUCTION_TASKS_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import { PARALLEL_ASSIGNMENTS_ENABLED } from '@/utils/production-task-parallel-assignments';
import {
  getVisibleExcelColumnDefinitions,
  openInNewTab,
  ProductionTaskEquipmentExcelExportColumnDefinitions
} from '@pksep/zod-shared';
import TableZag from '@/components/Metalloworking/TableZag.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import {
  IExecutiveEquipmentEmit,
  IExecutiveMark,
  IExecutiveTableItem,
  IExecutiveTableProps
} from '@/components/ProductionTask/interface';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import useUsersFilter from '@/extensions/users/use-users-filter';
import ModalUserInfo from '@/components/Users/ModalUserInfo.vue';
import usePopover from '@/extensions/popover/use-popover';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import ProductionTaskExecuterCell from './ProductionTaskExecuterCell.vue';
import type { IProductionTaskExecuterCellBindings } from './interface/executer-cell';
import ManualStartTimeCalendarIcon from './ManualStartTimeCalendarIcon.vue';
import QueueStartBoundary from './QueueStartBoundary.vue';
import { getManualStartTimeEditorValue } from '@/utils/date/get-manual-start-time-editor-value';
import WorkStartCalcTypeIcon from './WorkStartCalcTypeIcon.vue';
import { getOperationPathWorkStartBorderClass } from '@/utils/work-start-calc-filter';
import './operation-path-work-start.css';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import TableImage from '@/UI/TableImage.vue';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import getAlertIsNotExistMainTime from '@/utils/operation/getAlertIsNotExistMainTime';
import { getOperationStartAlert } from '@/utils/date/get-operation-date-alert';
import { getDurationFromMinutes, getTimeFromMinute } from '@/utils/time';
import {
  IzdType,
  type ModelMarks,
  ProductionOperationType,
  ProductionPlanSortField,
  ProductionTaskResourceSortField,
  productionTaskByEquipmentTableConfig,
  StockOrderType,
  tablesEnumConfig,
  WorkStartCalcType
} from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  h,
  reactive,
  shallowRef,
  useTemplateRef,
  withDirectives,
  type VNodeChild,
  type VNode,
  type Component,
  watch
} from 'vue';
import vNumberColored from '@/utils/directives/v-number-colored';
import draggableComponent from 'vuedraggable';
import { useProductionQueueDrag } from './composables/use-production-queue-drag';
import {
  getQueueStartSlot,
  vQueueStartBoundary
} from './utils/queue-start-boundary';
import {
  applyResourceQueueOrder,
  getQueueWindowTarget,
  getQueueCompletionRef,
  getQueueCompletionRefFromOperations,
  isSameResourceQueueRef
} from './utils/resource-queue-order';
import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';
import type { IProductionQueueDragGroup } from './interface/production-queue-drag';
import type {
  IEquipmentQueueMoveEvent,
  IResourceQueueOrderChange
} from './interface/resource-production-queue';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { DateAlertMessage } from '@/utils/enums';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import {
  Badges,
  BadgesTypeEnum,
  BaseFilter,
  Button,
  ButtonTypeEnum,
  Icon,
  IconNameEnum,
  SizesEnum,
  Table,
  TableTd,
  TableTh,
  Tooltip as YTooltip
} from '@pksep/yui';
import {
  ITableHeaderRenderData,
  ITableItemPopoverOption,
  ITableSortThItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';
import TableThSort from '@/UI/Table/TableThSort.vue';
import { useExecutiveSorting } from './composables/use-executive-sorting';
import type { ExecutiveSortField } from './interface/executive-sorting';
import { isSortDescActive } from '@/utils/guards/sorting/is-sort-desc-active';
import { observeElementVisibility } from '@/utils/observers/shared-element-observers';

const ModalOperationPath = defineAsyncComponent(
  () => import('@/components/Assembly/ModalOperationPath.vue')
);

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);

const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);

const ModalInformation = defineAsyncComponent(
  () => import('@/components/Equipment/ModalInformation.vue')
);

const ModalOperationPathMetaloworking = defineAsyncComponent(
  () =>
    import('@/components/Metalloworking/ModalOperationPathMetaloworking.vue')
);

const ModalOperationByPt = defineAsyncComponent(
  () => import('@/components/ProductionTask/ModalOperationByPt.vue')
);

const ModalMark = defineAsyncComponent(
  () => import('@/components/Sclad/ModalMark.vue')
);

const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);

const ModalProductionTaskByParents = defineAsyncComponent(
  () =>
    import(
      '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue'
    )
);

const ModalMaterialInformation = defineAsyncComponent(
  () => import('@/components/Materials/ModalMaterialInformation.vue')
);

const permissionsStore = usePermissionsStore();
const router = useRouter();

defineOptions({
  name: 'ExecutiveTable'
});

const props = withDefaults(defineProps<IExecutiveTableProps>(), {
  hoursMinutesFormat: true,
  isShowExtensionTime: false,
  isTourEnabled: true,
  searchValue: '',
  dataTestid: 'ExecutiveTable',
  manageManualStartTime: false,
  sortArr: () => productionTaskByEquipmentTableConfig,
  tourIdPrefix: 'ExecutiveTable'
});
const emit = defineEmits<IExecutiveEquipmentEmit>();

/**
 * Проверяет, доступно ли ручное начало для строки текущей страницы.
 * @param item - Строка производственного задания.
 * @returns true для существующей позиции детали или работы на ЧПУ.
 */
const canManageManualStartTime = (item: IExecutiveTableItem): boolean => {
  // Общие потребители таблицы не получают новый управляющий элемент.
  if (!props.manageManualStartTime || !item.operationPosId) return false;

  return (
    item.isCnc ||
    item.productionOperationType !== ProductionOperationType.assembly
  );
};

// Стабильная группа сохраняет активный перенос при повторном рендере таблицы.
const productionQueueDragGroup = computed<IProductionQueueDragGroup | string>(
  () =>
    props.resourceQueueEnabled
      ? { name: 'local-equipment-queue', pull: false, put: false }
      : 'tasks'
);

/** Переносит работу в очередь ЧПУ, исполнителя или свободных деталей станка. */
const canMoveQueuePosition = (item: IExecutiveTableItem): boolean =>
  canManageManualStartTime(item) &&
  Boolean(
    item.isCnc ||
      item.responsibleUser?.id ||
      item.productionOperationType === ProductionOperationType.metalworking
  ) &&
  permissionsStore.canRequirement(PRODUCTION_TASK_START_TIME_UPDATE_POLICY);

/** Несколько долей одной операции имеют независимые строки на одном станке. */
const getEquipmentQueueKey = (item: IExecutiveTableItem): string =>
  `${item.operationPosId}:${item.assignmentId ?? 0}`;

// Скрытый Search создаёт измеряемое DOM-зеркало орфографии даже при пустом вводе.
// Включаем штатный поиск только после первого открытия конкретной ресурсной ячейки.
const activatedResourceFilters = reactive(new Set<string>());

const hoveredStartTimeKey = shallowRef<string | null>(null);

/** Показывает пояснение крестика, уступая наведение подсказкам кнопок и значков. */
const handleStartTimeCellHover = (
  event: MouseEvent,
  item: IExecutiveTableItem,
  hasPlanningHint: boolean
): void => {
  const target = event.target;
  const isControl =
    target instanceof Element &&
    Boolean(target.closest('button, .tooltip-yui-kit'));

  // Невидимая привязка подсказки не перехватывает выбор даты и действия ячейки.
  hoveredStartTimeKey.value =
    hasPlanningHint && !isControl ? getEquipmentQueueKey(item) : null;
};

/** ЧПУ принадлежит очереди станка при любом назначенном исполнителе. */
const getQueueUserId = (row: IExecutiveTableItem): number | undefined =>
  row.isCnc ? undefined : row.responsibleUser?.id;

/** Чужая работа с назначенным началом задаёт границу окна для вставки. */
const isExternalQueueTarget = (
  source: IExecutiveTableItem,
  target: IExecutiveTableItem
): boolean =>
  getQueueUserId(source) !== getQueueUserId(target) &&
  Boolean(
    target.startTimeValue &&
      Number.isFinite(new Date(target.startTimeValue).getTime())
  );

/** Позволяет перенести свою работу рядом с работой из другой очереди. */
const canMoveEquipmentRow = (event: IEquipmentQueueMoveEvent): boolean =>
  canMoveQueueDrag() &&
  !props.queueBusy &&
  (!props.resourceQueueEnabled ||
    (canMoveQueuePosition(event.draggedContext.element) &&
      Boolean(
        event.relatedContext.element &&
          (isExternalQueueTarget(
            event.draggedContext.element,
            event.relatedContext.element
          ) ||
            (getQueueUserId(event.draggedContext.element) ===
              getQueueUserId(event.relatedContext.element) &&
              canMoveQueuePosition(event.relatedContext.element)))
      )));

/** Сохраняет отдельную ссылку для основной операции и каждой её доли. */
const equipmentQueueRef = (item: IExecutiveTableItem): ResourceQueueRef => ({
  operationPositionId: item.operationPosId,
  assignmentId: item.assignmentId ?? null
});

/** У перечёркнутой ячейки дата начала относится к очереди назначенного исполнителя. */
const hasEmployeeStartTime = (item: IExecutiveTableItem): boolean =>
  !item.isCnc &&
  item.productionOperationType === ProductionOperationType.metalworking &&
  Boolean(
    item.responsibleUser?.id &&
      item.startTimeValue &&
      Number.isFinite(new Date(item.startTimeValue).getTime())
  );

/**
 * Передаёт выбранную строку в модальное окно страницы.
 * @param item - Строка производственного задания.
 */
const openManualStartTimeEditor = (item: IExecutiveTableItem): void => {
  // Защищаем emit от строк без допустимой позиции операции.
  if (!canManageManualStartTime(item) || !item.operationPosId) return;

  // Календарь и меню строки объясняют, где меняется дата такой операции.
  if (hasEmployeeStartTime(item)) {
    showMessage(
      '',
      'Дату начала этой операции можно изменить только в ПЗ по исполнителю.',
      'i',
      undefined,
      false
    );

    return;
  }

  // Берём фактический порядок таблицы, учитывая долю разделённой операции.
  const positionIndex = state.positions.findIndex(
    position =>
      position.operationPosId === item.operationPosId &&
      (position.assignmentId ?? null) === (item.assignmentId ?? null)
  );
  const startTime = props.resourceQueueEnabled
    ? item.startTimeValue
    : getManualStartTimeEditorValue(
        item.startTimeValue,
        Boolean(item.isManualStartTime),
        state.positions[positionIndex - 1]?.calculatedTime
      );

  emit(
    'unmount-edit-start-time',
    item.operationPosId,
    startTime,
    Boolean(item.isManualStartTime),
    item.assignmentId ?? null,
    item.initialAdditionalHours,
    (item.isCnc ||
      item.productionOperationType === ProductionOperationType.metalworking) &&
      item.workStartCalcType === WorkStartCalcType.automatic
  );
};

/**
 * Рендерит подсказку типа расчёта и доступный календарь редактирования начала.
 * @param item - Строка производственного задания.
 * @returns Индикатор начала и, при доступности редактирования, календарь.
 */
const renderStartTimeControl = (item: IExecutiveTableItem): VNodeChild => {
  // Индикатор учитывает ручную дату независимо от доступности редактирования.
  const indicator = h(WorkStartCalcTypeIcon, {
    startTime: item.startTimeValue,
    calculatedStartTime: item.calculatedStartTimeValue,
    workStartCalcType: item.workStartCalcType,
    isManualStartTime: item.isManualStartTime,
    isManualQueuePosition: item.isManualQueuePosition,
    dataTestid: `${props.dataTestid}-Row${item.id}-WorkStartCalcType`
  });

  // Сохраняем прежние права и доступность календаря для автоматических операций.
  if (!canManageManualStartTime(item)) return indicator;

  const canUpdate = permissionsStore.canRequirement(
    PRODUCTION_TASK_START_TIME_UPDATE_POLICY
  );
  const actionLabel = item.isManualStartTime
    ? 'Изменить или сбросить начало работ'
    : 'Изменить начало работ';
  const tooltipText = canUpdate
    ? actionLabel
    : PRODUCTION_TASK_START_TIME_UPDATE_POLICY.reason;

  return [
    indicator,
    h(
      YTooltip,
      {
        class: 'executive-table__start-time-tooltip',
        dataTestid: `${props.dataTestid}-Row${item.id}-EditStartTimeTooltip`,
        hint: tooltipText,
        position: 'top-center',
        size: 'small'
      },
      {
        default: (): VNodeChild =>
          h(
            Button,
            {
              class: 'executive-table__start-time-button',
              dataTestid: `${props.dataTestid}-Row${item.id}-EditStartTime`,
              disabled: !canUpdate,
              size: SizesEnum.little,
              type: ButtonTypeEnum.ghost,
              'aria-label': actionLabel,
              onClick: (event: MouseEvent | KeyboardEvent): void => {
                // Клик по календарю не должен запускать обработчики строки таблицы.
                event.stopPropagation();
                openManualStartTimeEditor(item);
              }
            },
            {
              default: (): VNodeChild => h(ManualStartTimeCalendarIcon)
            }
          )
      }
    )
  ];
};

/**
 * Возвращает действие ручного начала только для automatic-операций страницы ПЗ.
 * @param item - Строка производственного задания.
 * @returns Дополнительные действия меню строки.
 */
const getManualStartTimeOptions = (
  item: IExecutiveTableItem
): ITableItemPopoverOption[] => {
  // Скрываем действие по тем же правилам, что и видимую кнопку календаря.
  if (!canManageManualStartTime(item)) return [];

  return [
    {
      value: item.isManualStartTime
        ? 'Изменить или сбросить начало работ'
        : 'Изменить начало работ',
      permission: PRODUCTION_TASK_START_TIME_UPDATE_POLICY,
      function: (): void => {
        // Оба входа используют один сценарий открытия модального окна.
        openManualStartTimeEditor(item);
      }
    }
  ];
};
/** Возвращает разделение ПЗ в меню страниц пользователя и оборудования. */
const getDecompositionOptions = (
  item: IExecutiveTableItem
): ITableItemPopoverOption[] => {
  // Остальные страницы сохраняют прежнюю точку входа через плюс.
  if (!props.allowOperationSplit) return [];

  return [
    {
      value: 'Разделить ПЗ',
      permission: PRODUCTION_TASKS_VIEW_PERMISSION,
      disabled: item.transferableQuantity <= 0,
      disabledReason: 'Нет доступного количества для разделения',
      function: (): void => {
        // Сохраняем проверку остатка при программном вызове пункта меню.
        if (item.transferableQuantity <= 0) return;

        closePopover(getEquipmentQueueKey(item));
        emit('unmount-decompose', item.productionTaskId, item.id);
      }
    }
  ];
};

/** Настраивает плюс для штатной формы разделения на текущей странице. */
const getExecuterSplitBindings = (
  item: IExecutiveTableItem
): IProductionTaskExecuterCellBindings => {
  // Деление операции не зависит от количества, переносимого в другое ПЗ.
  const splitDisabledReason = props.allowOperationSplit
    ? !PARALLEL_ASSIGNMENTS_ENABLED
      ? 'Разделение операции ещё не доступно'
      : !permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION)
        ? PRODUCTION_TASKS_VIEW_PERMISSION.reason
        : ''
    : item.transferableQuantity <= 0
      ? 'Нет доступного количества для разделения'
      : '';

  return {
    splitLabel: props.allowOperationSplit
      ? 'Разделить операцию'
      : 'Разделить ПЗ',
    splitDisabledReason,
    /** Открывает существующую форму с идентификаторами выбранной строки. */
    onSplit: (): void => {
      // Недоступное действие не запускается даже без обработчика кнопки.
      if (splitDisabledReason) return;

      if (props.allowOperationSplit) {
        // Передаём позицию текущей операции, чтобы форма сразу выбрала её.
        emit(
          'unmount-split-operation',
          item.productionTaskId,
          item.id,
          item.operationPosId
        );
      } else {
        emit('unmount-decompose', item.productionTaskId, item.id);
      }
    }
  };
};

const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const {
  loadEquipmentForFilter,
  paginate,
  state: stateEquipment,
  getEquipmentById
} = useEquipemntesFilter(undefined, { includeAllEquipment: true });

const { loadUsersForFilter, state: stateUsers, getUserById } = useUsersFilter();

const { closePopover, togglePopover, state: statePopover } = usePopover();

const isMarkModalUpdate = computed(() => Boolean(state.selectedMarkId));

const { sortThColumns, startManualSort } = useExecutiveSorting();

const state = reactive<IExecutiveEquipmentState>({
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowMetalloworkingOperationModal: false,
  isShowAssembleOperationModal: false,
  isShowPTByParentModal: false,
  isShowOrdersModal: false,
  isShowEquipmentModal: false,
  isShowUserModal: false,
  isShowMaterialModal: false,
  isShowMarkModal: false,
  isShowOperationByPtModal: false,
  selectedMarkItem: null,
  selectedMarkId: null,
  selectedId: null,
  selectedType: null,
  selectedEntityId: null,
  selecteEntityType: null,
  selectProductionTaskId: null,
  oldPositions: [],
  positions: [],
  searchString: props.searchValue,
  sortThColumns
});

let previousEquipmentRows: IExecutiveTableItem[] = [];
const pendingEquipmentRows = shallowRef<IExecutiveTableItem[] | null>(null);

/** Отделяет мгновенный результат drop от последнего ответа с данными таблицы. */
const displayPositions = computed<IExecutiveTableItem[]>({
  get: () =>
    pendingEquipmentRows.value ??
    applyResourceQueueOrder(
      state.positions,
      props.queueOrder,
      equipmentQueueRef
    ),
  set: rows => {
    if (props.queueBusy) return;
    previousEquipmentRows = displayPositions.value;
    if (props.resourceQueueEnabled) {
      // Строка остаётся в выбранном месте до подтверждения или отката родителем.
      pendingEquipmentRows.value = rows;
      return;
    }
    state.positions = rows;
  }
});

/** Даты строк в том же порядке, в котором их видит пользователь. */
const queueRowStarts = computed(() =>
  displayPositions.value.map(row => row.startTimeValue)
);

/** Сохраняет выбранный промежуток даже между работами с одинаковым началом. */
const handleQueueStartChange = (start: Date, index: number): void => {
  const row = displayPositions.value[index];
  if (row) emit('queue-start-change', start, equipmentQueueRef(row));
};

/** Сопоставляет начало очереди с датами строк в фактическом порядке таблицы. */
const queueStartSlot = computed<number | null>(() => {
  if (!props.queueStart) return null;

  const sort = state.sortThColumns[ProductionTaskResourceSortField.startTime];

  return getQueueStartSlot(
    props.queueStart,
    queueRowStarts.value,
    sort.number === 1 && sort.sortDesc === true,
    props.hasMorePositions,
    props.queueStartBefore
      ? displayPositions.value.findIndex(row =>
          isSameResourceQueueRef(equipmentQueueRef(row), props.queueStartBefore)
        )
      : undefined,
    props.queueStartBefore?.fixedPosition
  );
});

watch(
  () => props.queueOrder,
  (): void => {
    // Новый порядок применяется поверх свежих полей, не заменяя их снимком.
    pendingEquipmentRows.value = null;
  }
);

const thClassByKey: Partial<Record<tablesEnumConfig, string>> = {
  [tablesEnumConfig.number]: 'executive-table__th_number',
  [tablesEnumConfig.productionTaskId]: 'executive-table__th_pt',
  [tablesEnumConfig.responsibleEquipment]: 'executive-table__th_equipment',
  [tablesEnumConfig.responsibleUserName]: 'executive-table__th_equipment',
  [tablesEnumConfig.productionTaskDueDate]: 'executive-table__th_date-execute',
  [tablesEnumConfig.description]: 'executive-table__th_description',
  [tablesEnumConfig.createMarkLabel]: 'executive-table__th_mark',
  [tablesEnumConfig.entityType]: 'executive-table__th_type',
  [tablesEnumConfig.image]: 'executive-table__th_image',
  [tablesEnumConfig.designation]: 'executive-table__th_designation',
  [tablesEnumConfig.name]: 'executive-table__th_name',
  [tablesEnumConfig.material]: 'executive-table__th_material',
  [tablesEnumConfig.entityCalculatedCreateTimeColumn]:
    'executive-table__th_entity-calculated-create-time',
  [tablesEnumConfig.workpieceParameters]:
    'executive-table__th_workpiece-parameters',
  [tablesEnumConfig.startTime]: 'executive-table__th_startTime',
  [tablesEnumConfig.calculatedCreateTime]: 'executive-table__th_required-time',
  [tablesEnumConfig.calculateNeedsTime]: 'executive-table__th_calculated-date',
  [tablesEnumConfig.workStartReadinessDelay]: 'executive-table__th_delay-start',
  [tablesEnumConfig.calculatedStartTimeDelay]:
    'executive-table__th_delay-start',
  [tablesEnumConfig.productionDelay]: 'executive-table__th_production-delay',
  [tablesEnumConfig.deltaTime]: 'executive-table__th_delta-time',
  [tablesEnumConfig.calculateAssembleTime]:
    'executive-table__th_calculate-assemble-time',
  [tablesEnumConfig.orderedByProduction]:
    'executive-table__th_count-by-production-task',
  [tablesEnumConfig.remainingByProductionTask]: 'executive-table__th_remaining',
  [tablesEnumConfig.timeToProduction]: 'executive-table__th_time-to-prepare',
  [tablesEnumConfig.prevOperation]: 'executive-table__th_prev-operation',
  [tablesEnumConfig.currentOperation]: 'executive-table__th_current-operation',
  [tablesEnumConfig.nextOperation]: 'executive-table__th_next-operation',
  [tablesEnumConfig.totalTimePerItem]: 'executive-table__th_date-execution',
  [tablesEnumConfig.totalTime]: 'executive-table__th_time-execution',
  [tablesEnumConfig.totalRemainingTime]: 'executive-table__th_count-complited'
};

/**
 * Рендерит текст заголовка с подсказкой полного названия колонки.
 * @param label - Полное название колонки.
 * @param dataTourId - Идентификатор тура заголовка.
 * @param withTooltip - Нужно ли оборачивать текст в tooltip.
 * @returns VNode текста заголовка или обычный текст.
 */
const renderEquipmentHeaderLabel = (
  label: string,
  dataTourId: string,
  withTooltip = true
): VNodeChild => {
  if (!withTooltip) {
    // Без tooltip возвращаем обычный текст заголовка.
    return label;
  }

  return h(
    YTooltip,
    {
      class: 'executive-table__tooltip',
      hint: label,
      position: 'top-right',
      'data-testid': `${dataTourId}-Tooltip`
    },
    {
      default: () => {
        // Tooltip сохраняет полный текст при переносе сжатого заголовка.
        return label;
      }
    }
  );
};

/**
 * Возвращает data-tour-id с учетом префикса конкретного экземпляра таблицы.
 * @param dataTourId - Базовый идентификатор тура компонента ExecutiveTable.
 * @returns Идентификатор тура для текущего экземпляра или undefined, если тур выключен.
 */
const getTourId = (dataTourId: string): string | undefined => {
  // Если тур для экземпляра отключен, Vue не добавит атрибут data-tour-id.
  if (!props.isTourEnabled) return undefined;

  // Дефолтный префикс сохраняет обратную совместимость старых селекторов.
  if (props.tourIdPrefix === 'ExecutiveTable') return dataTourId;

  // Меняем только ведущий префикс, чтобы суффиксы колонок оставались общими.
  return dataTourId.replace(/^ExecutiveTable/, props.tourIdPrefix);
};

/**
 * Рендерит th заголовка для конкретной колонки.
 * @param data - Данные состояния заголовка.
 * @param label - Текст заголовка.
 * @param dataTourId - Идентификатор тура для заголовка.
 * @param withTooltip - Нужно ли показывать tooltip для текста заголовка.
 * @returns VNode th заголовка.
 */
const renderEquipmentHeader = (
  data: ITableHeaderRenderData<tablesEnumConfig>,
  label: string,
  dataTourId: string,
  withTooltip = true
): VNodeChild => {
  const isMarkHeader = markColumns.includes(data.key);

  // Дочерние th отметок находятся во второй строке заголовка.
  return h(
    TableTh,
    {
      class: [
        'executive-table__th',
        thClassByKey[data.key],
        { 'selected-th': data.selected }
      ],
      'data-testid': `${props.dataTestid}-HeadRow${isMarkHeader ? 2 : 1}-Th${data.key}`,
      'data-tour-id': getTourId(dataTourId),
      'data-column-select-key': data.key,
      rowspan: isMarkHeader ? undefined : markCountColumn.value > 0 ? 2 : 1
    },
    {
      default: () => renderEquipmentHeaderLabel(label, dataTourId, withTooltip)
    }
  );
};

/**
 * Рендерит сортируемый th заголовка для колонки оборудования.
 * @param data - Данные состояния заголовка.
 * @param label - Текст заголовка.
 * @param dataTourId - Идентификатор тура для заголовка.
 * @param sortType - Поле серверной сортировки.
 * @param withTooltip - Нужно ли показывать tooltip для текста заголовка.
 * @returns VNode сортируемого th заголовка.
 */
const renderSortableEquipmentHeader = (
  data: ITableHeaderRenderData<tablesEnumConfig>,
  label: string,
  dataTourId: string,
  sortType: ExecutiveSortField,
  withTooltip = true
): VNodeChild => {
  return h(
    TableThSort,
    {
      class: [
        'executive-table__th',
        thClassByKey[data.key],
        { 'selected-th': data.selected }
      ],
      disabled: false,
      modelValue: state.sortThColumns[sortType].sortDesc,
      'data-testid': `${props.dataTestid}-HeadRow1-Th${data.key}`,
      'data-tour-id': getTourId(dataTourId),
      'data-column-select-key': data.key,
      rowspan: markCountColumn.value > 0 ? 2 : 1,
      'onUpdate:modelValue': (value: boolean | undefined) => {
        // Синхронизируем направление сортировки с v-model TableThSort.
        state.sortThColumns[sortType].sortDesc = value;
      },
      onUnmountChange: () => handleChangeThSort(sortType)
    },
    {
      default: () => renderEquipmentHeaderLabel(label, dataTourId, withTooltip)
    }
  );
};

const markCountColumn = computed(() => {
  return markColumns.filter(item => visibleColumns.value.includes(item)).length;
});

const dynamicCountColumn = computed<number>(() => {
  let count = visibleColumns.value.length;

  count += 2;

  return count;
});

const visibleColumns = computed<tablesEnumConfig[]>(() => {
  // Страница уже применила видимость и добавила новые колонки в старые настройки.
  return props.sortArr.filter(
    column => !isProductionTaskCompletionColumn(column)
  );
});

/**
 * Рендерит простую td-ячейку таблицы.
 * @param classes - Css-классы ячейки.
 * @param testId - Значение data-testid.
 * @param value - Содержимое ячейки.
 * @returns VNode ячейки таблицы.
 */
const renderSimpleCell = (
  classes: string | string[],
  testId: string,
  value: VNodeChild
): VNode => {
  // TableTd используется как компонент yui, чтобы основной template рендерил component.
  return h(
    TableTd,
    {
      class: classes,
      'data-testid': testId
    },
    () => value
  );
};

/**
 * Рендерит ячейку выбора оборудования.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки оборудования.
 */
const renderEquipmentCell = (
  data: ExecutiveEquipmentRenderData
): VNodeChild => {
  // h принимает публичный Vue-компонент; внутренние default-пропы YUI не обязательны.
  const filterComponent: Component = BaseFilter;

  return h(
    ProductionTaskExecuterCell,
    {
      class: 'executive-table__td center',
      'data-testid': `${props.dataTestid}-Row${data.item.id}-Equipment`,
      ...getExecuterSplitBindings(data.item)
    },
    () =>
      h(
        filterComponent,
        {
          class: 'executive-table__equipment-filter',
          isSearch: activatedResourceFilters.has(
            `equipment:${getEquipmentQueueKey(data.item)}`
          ),
          isUseAnchor: true,
          options: getEquipmentFilterOptions(data.item),
          onChange: (id: string) =>
            handleChangeExecuter(
              data.item.operationPosId,
              id,
              data.item.assignmentId
            ),
          onUnmountOpenOnce: (): void => {
            activatedResourceFilters.add(
              `equipment:${getEquipmentQueueKey(data.item)}`
            );
            handleLoadOptionsEquipment(
              data.item.currentOperation.typeOperationId
            );
          },
          onUnmountPagination: () =>
            paginate(data.item.currentOperation.typeOperationId),
          onDisabledClick: handleDisabledEquipmentOptionClick
        },
        {
          body: (slotBodyProps: { closeOpenList: () => void }) =>
            data.item.executerEntity
              ? h('div', { class: 'executive-table__executer-wrapper' }, [
                  h(
                    'div',
                    {
                      class: 'executive-table__executer link',
                      onClick: () => handleClickOnExecuter(data.item)
                    },
                    data.item.executerEntity?.label
                  ),
                  h(
                    Button,
                    {
                      class: 'executive-table__executer-button',
                      size: SizesEnum.little,
                      type: ButtonTypeEnum.secondary,
                      onClick: () => {
                        // Сначала сбрасываем исполнителя у строки.
                        handleResetExecuter(data.item.operationPosId);

                        // Затем закрываем выпадающий список фильтра.
                        slotBodyProps.closeOpenList();
                      }
                    },
                    () =>
                      h(Icon, {
                        class: 'executive-table__executer-icon',
                        height: 16,
                        name: IconNameEnum.reset,
                        width: 16
                      })
                  )
                ])
              : h(
                  'div',
                  { class: 'executive-table__executer-empty' },
                  h(
                    Button,
                    {
                      class: 'executive-table__executer-button',
                      size: SizesEnum.little,
                      type: ButtonTypeEnum.secondary,
                      onClick: () => slotBodyProps.closeOpenList()
                    },
                    () => 'Выбрать'
                  )
                )
        }
      )
  );
};

/** Рендерит выбор сотрудника и его карточку по образцу таблицы пользователя. */
const renderResponsibleUserCell = (
  data: ExecutiveEquipmentRenderData
): VNodeChild => {
  const typeOperationId = data.item.currentOperation?.typeOperationId ?? 0;

  return h(
    ProductionTaskExecuterCell,
    {
      class: 'executive-table__td',
      'data-testid': `${props.dataTestid}-Row${data.item.id}-ResponsibleUser`,
      // Обе ресурсные ячейки открывают штатное разделение текущей операции.
      ...getExecuterSplitBindings(data.item)
    },
    () =>
      h(
        BaseFilter,
        {
          class: 'executive-table__equipment-filter',
          dataTestid: `${props.dataTestid}-Row${data.item.id}-ResponsibleUser-Filter`,
          title: '',
          isSearch: activatedResourceFilters.has(
            `user:${getEquipmentQueueKey(data.item)}`
          ),
          isUseAnchor: true,
          options: stateUsers.optionsByTypeOperationId[typeOperationId] || [],
          onChange: (id: string): void => {
            const user = getUserById(id);

            if (!user || !data.item.operationPosId) return;

            // Передаём долю, чтобы смена сотрудника не затронула соседнее назначение.
            emit(
              'unmount-change-responsible',
              data.item.operationPosId,
              user.id,
              data.item.assignmentId
            );
          },
          onUnmountOpenOnce: (): void => {
            activatedResourceFilters.add(
              `user:${getEquipmentQueueKey(data.item)}`
            );
            if (!stateUsers.optionsByTypeOperationId[typeOperationId]?.length) {
              void loadUsersForFilter(typeOperationId);
            }
          }
        },
        {
          body: slotBodyProps =>
            data.item.responsibleUser?.login
              ? h(
                  'div',
                  {
                    class:
                      'executive-table__executer-wrapper executive-table__executer-wrapper_responsible',
                    'data-testid': `${props.dataTestid}-Row${data.item.id}-ResponsibleUser-Wrapper`
                  },
                  [
                    withDirectives(
                      h(
                        'div',
                        {
                          class: 'executive-table__executer link',
                          'data-testid': `${props.dataTestid}-Row${data.item.id}-ResponsibleUser-Label`,
                          onClick: (): void => {
                            // Переход к заданиям сотрудника сохраняет проверку права просмотра.
                            if (
                              !data.item.responsibleUser ||
                              !permissionsStore.canRequirement(
                                EMPLOYEES_VIEW_PERMISSION
                              )
                            )
                              return;

                            const route = router.resolve({
                              name: 'task-by-user',
                              params: {
                                taskId: 'null',
                                userId: data.item.responsibleUser.id
                              }
                            });

                            openInNewTab(route.fullPath);
                          }
                        },
                        data.item.responsibleUser.login
                      ),
                      [[vPermissionDisabled, EMPLOYEES_VIEW_PERMISSION]]
                    ),
                    h(
                      Button,
                      {
                        class: 'executive-table__executer-button',
                        size: SizesEnum.little,
                        type: ButtonTypeEnum.secondary,
                        'data-testid': `${props.dataTestid}-Row${data.item.id}-ResponsibleUser-Reset`,
                        onClick: slotBodyProps.closeOpenList
                      },
                      () =>
                        h(Icon, {
                          class: 'executive-table__executer-icon',
                          height: 16,
                          name: IconNameEnum.reset,
                          width: 16
                        })
                    )
                  ]
                )
              : h(
                  'div',
                  {
                    class: 'executive-table__responsible-user-empty',
                    'data-testid': `${props.dataTestid}-Row${data.item.id}-ResponsibleUser-Empty`
                  },
                  h(Button, {
                    class: 'executive-table__executer-button',
                    size: SizesEnum.little,
                    type: ButtonTypeEnum.secondary,
                    'aria-label': 'Выбрать исполнителя',
                    'data-testid': `${props.dataTestid}-Row${data.item.id}-ResponsibleUser-Choose`,
                    onClick: slotBodyProps.closeOpenList
                  })
                )
        }
      )
  );
};

/**
 * Проверяет, нужно ли заблокировать оборудование для строки.
 * @param item - Строка производственного задания.
 * @param equipmentId - Id оборудования из option.
 * @returns true, если оборудование выбрано другой долей этой операции.
 */
const isEquipmentOptionDisabled = (
  item: IExecutiveTableItem,
  equipmentId: number
): boolean => {
  // Для сборок и изделий правило блокировки оборудования не применяется.
  if (item.type !== IzdType.detal) return false;

  // Текущий станок остаётся доступен и в старых назначениях.
  if (!item.operationPosId || item.executerEntity?.id === equipmentId)
    return false;

  // Только параллельные доли одной операции конфликтуют за станок.
  return state.positions.some(
    position =>
      position.operationPosId === item.operationPosId &&
      (position.assignmentId ?? null) !== (item.assignmentId ?? null) &&
      position.executerEntity?.id === equipmentId
  );
};

/**
 * Возвращает список оборудования с disabled-статусом для строки.
 * @param item - Строка производственного задания.
 * @returns Опции оборудования с учётом назначений внутри одной операции.
 */
const getEquipmentFilterOptions = (
  item: IExecutiveTableItem
): IOption<string>[] => {
  // Берем options по типу текущей операции.
  const equipmentOptions =
    stateEquipment.optionsByTypeOperationId[
      item.currentOperation.typeOperationId
    ] || [];

  // Создаем новый массив, чтобы disabled пересчитывался отдельно для каждой строки.
  return equipmentOptions.map(option => ({
    ...option,
    // Сохраняем внешний disabled и добавляем запрет по долям одной операции.
    disabled: option.disabled || isEquipmentOptionDisabled(item, +option.key)
  }));
};

/**
 * Обрабатывает клик по заблокированной option оборудования.
 * @param equipmentId - Id оборудования, по которому кликнул пользователь.
 */
const handleDisabledEquipmentOptionClick = (equipmentId: string): void => {
  // Находим подпись станка в локальном кеше оборудования.
  const equipmentLabel = getEquipmentById(equipmentId)?.name || 'Оборудование';

  // Сообщаем пользователю причину блокировки выбора.
  showMessage(
    '',
    `${equipmentLabel} уже назначено на другую часть этой операции`,
    'w'
  );
};

/**
 * Рендерит ячейку создания отметки.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки создания отметки.
 */
const renderCreateMarkCell = (
  data: ExecutiveEquipmentRenderData
): VNodeChild => {
  return h(
    TableTd,
    {
      id: 'executive-table__td_mark',
      class: 'executive-table__td',
      'data-testid': `${props.dataTestid}-Row${data.item.id}-CreateMark`
    },
    () =>
      h(
        'div',
        {
          class: 'executive-table__wrapper',
          'data-testid': `${props.dataTestid}-Row${data.item.id}-CreateMark-Wrapper`
        },
        h(
          Button,
          {
            class: 'executive-table__button',
            type: ButtonTypeEnum.secondary,
            'data-testid': `${props.dataTestid}-Row${data.item.id}-CreateMark-Button`,
            onClick: () => handleClickCreateMark(data.item)
          },
          () =>
            h(Icon, {
              class: 'executive-table__icon',
              height: 16,
              name: IconNameEnum.openDocument,
              width: 16,
              'data-testid': `${props.dataTestid}-Row${data.item.id}-CreateMark-Button-Icon`
            })
        )
      )
  );
};

/**
 * Рендерит ячейку типа позиции.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки типа.
 */
const renderEntityTypeCell = (
  data: ExecutiveEquipmentRenderData
): VNodeChild => {
  return h(
    TableTd,
    {
      class: 'executive-table__td',
      'data-testid': `${props.dataTestid}-Row${data.item.id}-Type`
    },
    () =>
      h(
        'div',
        {
          class: 'executive-table__wrapper',
          'data-testid': `${props.dataTestid}-Row${data.item.id}-Type-Wrapper`
        },
        h(Badges, {
          class: 'executive-table__badges',
          disabled: true,
          text: data.item.typeLabel,
          type: BadgesTypeEnum.contrastBlue,
          'data-testid': `${props.dataTestid}-Row${data.item.id}-Type-Badges`
        })
      )
  );
};

/**
 * Рендерит ячейку изображения.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки изображения.
 */
const renderImageCell = (data: ExecutiveEquipmentRenderData): VNodeChild => {
  return h(
    TableTd,
    {
      class: 'executive-table__td',
      'data-testid': `${props.dataTestid}-Row${data.item.id}-Image`
    },
    () =>
      h(
        'div',
        {
          class: 'executive-table__wrapper',
          'data-testid': `${props.dataTestid}-Row${data.item.id}-Image-Wrapper`
        },
        h(TableImage, {
          class: 'executive-table__table-image',
          avaAlt: data.item.name,
          avaPath: data.item.image,
          dataTestid: `${props.dataTestid}-Row${data.item.id}-Image-TableImage`,
          scrolledElement: tableRef?.value?.scrollWrapperRef?.slotRef
        })
      )
  );
};

/**
 * Рендерит кликабельную ячейку наименования.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки наименования.
 */
const renderNameCell = (data: ExecutiveEquipmentRenderData): VNodeChild => {
  return withDirectives(
    h(
      TableTd,
      {
        class: 'executive-table__td executive-table__td_name link',
        'data-testid': `${props.dataTestid}-Row${data.item.id}-Name`,
        onClick: () => handleClickName(data.item)
      },
      () =>
        h(
          TableNameCell,
          {
            attention: data.item.attention,
            dataTestid: `${props.dataTestid}-Row${data.item.id}-Name-TableNameCell`,
            description: data.item?.description,
            discontinued: data.item.discontinued,
            footerDataTestid: `${props.dataTestid}-Row${data.item.id}-Name-Footer`,
            isOrderedByStockOrder: data.item.isOrderedByStockOrder,
            isShowReadness: false,
            operations: data.item.operation,
            onUnmountClickOperation: () => handleClickOperation(data.item),
            readness: 0
          },
          {
            default: () => data.item.name
          }
        )
    ),
    [[vPermissionDisabled, getCatalogEntityViewPermission(data.item.type)]]
  );
};

/**
 * Рендерит ячейку параметров заготовки.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки параметров заготовки.
 */
const renderWorkpieceParametersCell = (
  data: ExecutiveEquipmentRenderData
): VNodeChild => {
  // У детали используем параметры самой заготовки; для других типов — прежний источник.
  const characteristics =
    data.item.workpieceCharacteristics === undefined
      ? data.item.material?.characteristics
      : data.item.workpieceCharacteristics;

  return h(
    TableTd,
    {
      class: 'executive-table__td center',
      'data-testid': `${props.dataTestid}-Row${data.item.id}-WorkpieceParameters`
    },
    () =>
      characteristics
        ? h(TableZag, {
            // TableZag выводит только существующие параметры заготовки.
            characteristics
          })
        : h('div', '-')
  );
};

/**
 * Рендерит ячейку начала работ.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки начала работ.
 */
const renderStartTimeCell = (
  data: ExecutiveEquipmentRenderData
): VNodeChild => {
  const isEmployeeAssembly =
    !data.item.isCnc &&
    data.item.productionOperationType === ProductionOperationType.assembly;
  const isEmployeeStart = isEmployeeAssembly || hasEmployeeStartTime(data.item);
  const planningHint = isEmployeeAssembly
    ? 'Планирование сборки доступно только в ПЗ по исполнителю'
    : isEmployeeStart
      ? 'Начало работ рассчитано по очереди исполнителя'
      : '';

  // Для сравнений используем дату API, для вывода — прежнюю локализованную строку.
  const alert = getOperationStartAlert(
    data.item.startTimeValue,
    data.item.prevOperation?.dateExecute
  );

  return h(
    TableTd,
    {
      class: [
        'executive-table__td center',
        alert.className,
        { 'operation-path-work-start--employee': isEmployeeStart },
        'operation-path-work-start',
        getOperationPathWorkStartBorderClass(
          data.item.workStartCalcType,
          data.item.isManualStartTime,
          data.item.isManualQueuePosition
        )
      ],
      'data-testid': `${props.dataTestid}-Row${data.item.id}-RequiredTime`,
      'aria-description': planningHint || undefined,
      onMouseover: (event: MouseEvent): void =>
        handleStartTimeCellHover(event, data.item, Boolean(planningHint)),
      onMouseleave: (): void => {
        hoveredStartTimeKey.value = null;
      }
    },
    () => [
      planningHint
        ? h(YTooltip, {
            class: 'executive-table__planning-tooltip',
            dataTestid: `${props.dataTestid}-PlanningTooltip-${getEquipmentQueueKey(data.item)}`,
            hint: planningHint,
            hintGap: 6,
            position: 'top-center',
            isShow:
              hoveredStartTimeKey.value === getEquipmentQueueKey(data.item)
          })
        : null,
      data.item.startTime || '-',
      alert.tooltip
        ? h(TableTimeAttentionIcon, {
            class: 'executive-table__icon_time',
            tooltip: alert.tooltip
          })
        : '',
      renderStartTimeControl(data.item)
    ]
  );
};

/**
 * Рендерит ячейку требуемой готовности.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки требуемой готовности.
 */
const renderRequiredTimeCell = (
  data: ExecutiveEquipmentRenderData
): VNodeChild => {
  return renderSimpleCell(
    'executive-table__td center',
    `${props.dataTestid}-Row${data.item.id}-DateShipment`,
    data.item.requiredTime
      ? getLocalDateAndTime(data.item.requiredTime, true)
      : '-'
  );
};

/**
 * Рендерит ячейку планируемой готовности.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки планируемой готовности.
 */
const renderCalculatedTimeCell = (
  data: ExecutiveEquipmentRenderData
): VNodeChild => {
  return h(
    TableTd,
    {
      'data-testid': `${props.dataTestid}-Row${data.item.id}-CalculatedDate`,
      class: [
        'executive-table__td center',
        {
          'executive-table__td_danger': getAlertDateClass(
            data.item.calculatedTime,
            data.item.requiredTime
          ),
          color_red: getAlertIsNotExistMainTime(data.item.operationArr)
        }
      ]
    },
    () => [
      data.item.calculatedTime
        ? getLocalDateAndTime(data.item.calculatedTime, true)
        : '-',
      getAlertDateClass(data.item.calculatedTime, data.item.requiredTime)
        ? h(TableTimeAttentionIcon, {
            class: 'executive-table__icon_time',
            tooltip: getDateTooltip([
              [
                getAlertDateClass(
                  data.item.calculatedTime,
                  data.item.requiredTime
                ),
                DateAlertMessage.latePlaned
              ]
            ])
          })
        : '',
      getAlertIsNotExistMainTime(data.item.operationArr)
        ? h(TableIsNotExistTimeIcon, {
            class: 'executive-table__icon executive-table__icon_not-exist'
          })
        : ''
    ]
  );
};

/** Возвращает длительность из исходных минут либо прежний текст ячейки. */
const getDurationCellValue = (
  item: IExecutiveTableItem,
  key: tablesEnumConfig,
  fallback: string
): string => {
  // Формат включается страницей; прежние потребители используют готовые строки.
  if (!props.hoursMinutesFormat || !item.durationMinutes) return fallback;

  const minutes = item.durationMinutes[key];

  return minutes == null ? '-' : getDurationFromMinutes(minutes);
};

/**
 * Рендерит ячейку просрочки с цветовой индикацией числа.
 * @param data - Данные строки таблицы.
 * @param key - Ключ колонки просрочки.
 * @param testIdSuffix - Суффикс data-testid ячейки.
 * @returns VNode ячейки просрочки.
 */
const renderDelayCell = (
  data: ExecutiveEquipmentRenderData,
  key:
    | tablesEnumConfig.workStartReadinessDelay
    | tablesEnumConfig.calculatedStartTimeDelay
    | tablesEnumConfig.productionDelay,
  testIdSuffix: string
): VNodeChild => {
  // Числовая строка сохраняется для директивы цвета независимо от формата текста.
  const value = data.item[key] ?? '-';

  // Цвет совпадает с остальными таблицами просрочек: положительное значение подсвечивается как проблема.
  return withDirectives(
    renderSimpleCell(
      'executive-table__td center',
      `${props.dataTestid}-Row${data.item.id}-${testIdSuffix}`,
      getDurationCellValue(data.item, key, value)
    ),
    [[vNumberColored, value, undefined, { isPositive: true }]]
  );
};

/**
 * Рендерит ячейку операции.
 * @param data - Данные строки таблицы.
 * @param key - Ключ операции.
 * @returns VNode ячейки операции.
 */
const renderOperationCell = (
  data: ExecutiveEquipmentRenderData,
  key: tablesEnumConfig
): VNodeChild => {
  const operation =
    key === tablesEnumConfig.prevOperation
      ? data.item.prevOperation
      : key === tablesEnumConfig.currentOperation
        ? data.item.currentOperation
        : data.item.nextOperation;

  const testId =
    key === tablesEnumConfig.prevOperation
      ? 'PrevOperation'
      : key === tablesEnumConfig.currentOperation
        ? 'CurrentOperation'
        : 'NextOperation';

  return h(
    TableTdOperationExtension,
    {
      operationDelays: operation?.operationDelays,
      hoursMinutesFormat: props.hoursMinutesFormat,
      id: operation?.id,
      'data-tour-id': operation?.id
        ? getTourId(`ExecutiveTable-${testId}Cell`)
        : undefined,
      class: 'executive-table__td',
      count: operation?.total,
      dataTestid: `${props.dataTestid}-Row${data.item.id}-${testId}`,
      dateExecute: operation?.dateExecute,
      startTime: operation?.startTime,
      prevDateExecute:
        key === tablesEnumConfig.currentOperation
          ? data.item.prevOperation?.dateExecute
          : key === tablesEnumConfig.nextOperation
            ? data.item.currentOperation?.dateExecute
            : undefined,
      nextStartTime:
        key === tablesEnumConfig.prevOperation
          ? data.item.currentOperation?.startTime
          : key === tablesEnumConfig.currentOperation
            ? data.item.nextOperation?.startTime
            : undefined,
      executionTime: operation?.executionTime,
      finishedCount: operation?.complited,
      isCorrectDate: operation?.isCorrectDate,
      isHasMaterial: operation?.isHasMaterial,
      isShowMaterialInfo:
        key !== tablesEnumConfig.nextOperation &&
        data.item.type === IzdType.detal &&
        operation?.id === data.item?.operationArr[0]?.id,
      mainTime: operation?.mainTime,
      onUnmountClick: (operationId: number) =>
        handleClickOnOperation(
          operationId,
          data.item.productionTaskId,
          data.item?.id,
          data.item.type === IzdType.detal
            ? StockOrderType.metall
            : StockOrderType.ass,
          data.item.countByProductionTask || 0
        )
    },
    () => operation?.name
  );
};

/**
 * Рендерит общую ячейку отметок.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки отметок.
 */
const renderMarksCell = (data: ExecutiveEquipmentRenderData): VNodeChild => {
  return h(
    TableTd,
    {
      class: 'executive-table__td center p-0',
      colspan: markCountColumn.value,
      'data-column-select-group': markColumnItems.value
        .map(column => column.key)
        .join(' '),
      'data-testid': `${props.dataTestid}-Tbody-Row${data.item.id}-TdMarks`
    },
    () =>
      h(
        'div',
        {
          class: 'marks',
          'data-testid': `${props.dataTestid}-Tbody-Row${data.item.id}-TdMarks-Div`
        },
        data.item.marks.length
          ? data.item.marks.map((mark, markIdx) =>
              h(
                'div',
                {
                  key: markIdx,
                  'data-testid': `${props.dataTestid}-Tbody-Row${data.item.id}-TdMarks-Div-Mark${mark.id}`,
                  onClick: () => handleClickMark(data.item, mark)
                },
                markColumnItems.value.map(markColumn =>
                  h(
                    'div',
                    {
                      key: markColumn.key,
                      'data-column-select-key': markColumn.key,
                      class: ['center_block', getMarkCellClass(markColumn.key)],
                      'data-testid': `${props.dataTestid}-Tbody-Row${data.item.id}-TdMarks-Div-Mark${mark.id}-${markColumn.key}`
                    },
                    getMarkCellValue(markColumn.key, mark)
                  )
                )
              )
            )
          : h(
              'div',
              {
                'data-testid': `${props.dataTestid}-Tbody-Row${data.item.id}-TdMarks-Div-Empty`
              },
              markColumnItems.value.map(markColumn =>
                h(
                  'div',
                  {
                    key: markColumn.key,
                    'data-column-select-key': markColumn.key,
                    class: ['center_block', getMarkCellClass(markColumn.key)],
                    'data-testid': `${props.dataTestid}-Tbody-Row${data.item.id}-TdMarks-Div-Empty-${markColumn.key}`
                  },
                  '-'
                )
              )
            )
      )
  );
};

const visibleItems = computed<ExecutiveEquipmentColumn[]>(() => {
  // Описания колонок создаются только для видимых ключей из настроек таблицы.
  const items: ExecutiveEquipmentColumn[] = [];

  visibleColumns.value.forEach(item => {
    switch (item) {
      case tablesEnumConfig.number:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(data, '№', 'ExecutiveTable-Th-Number', false),
          width: 40,
          dataTestId: 'ExecutiveTable-Th-Number',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderSimpleCell(
              'executive-table__td center',
              `${props.dataTestid}-Row${data.item.id}-Number`,
              data.idx + 1
            )
        });
        break;

      case tablesEnumConfig.productionTaskId:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              '№ ПЗ',
              'ExecutiveTable-Th-NumberPT',
              false
            ),
          width: 50,
          dataTestId: 'ExecutiveTable-Th-NumberPT',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderSimpleCell(
              'executive-table__td center',
              `${props.dataTestid}-Row${data.item.id}-NumberPT`,
              h(ProductionTaskNumber, {
                productionTaskId: data.item.productionTaskId
              })
            )
        });
        break;

      case tablesEnumConfig.responsibleEquipment:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Оборудование',
              'ExecutiveTable-Th-Equipment',
              false
            ),
          width: 140,
          dataTestId: 'ExecutiveTable-Th-Equipment',
          render: renderEquipmentCell
        });
        break;

      case tablesEnumConfig.responsibleUserName:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Исполнитель',
              'ExecutiveTable-Th-ResponsibleUser',
              false
            ),
          width: 140,
          dataTestId: 'ExecutiveTable-Th-ResponsibleUser',
          render: renderResponsibleUserCell
        });
        break;

      case tablesEnumConfig.productionTaskDueDate:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Дата выполнения',
              'ExecutiveTable-Th-DateExecute',
              false
            ),
          width: 90,
          dataTestId: 'ExecutiveTable-Th-DateExecute',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderSimpleCell(
              'executive-table__td center',
              `${props.dataTestid}-Row${data.item.id}-DateExecute`,
              data.item.dateExecution
            )
        });
        break;

      case tablesEnumConfig.description:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Описание',
              'ExecutiveTable-Th-Description',
              false
            ),
          width: 120,
          dataTestId: 'ExecutiveTable-Th-Description',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderSimpleCell(
              'executive-table__td',
              `${props.dataTestid}-Row${data.item.id}-Description`,
              data.item.positionDescription || ''
            )
        });
        break;

      case tablesEnumConfig.createMarkLabel:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Создать отметку',
              'ExecutiveTable-Th-Mark'
            ),
          width: 71,
          colClass: 'no-print',
          dataTestId: 'ExecutiveTable-Th-Mark',
          render: renderCreateMarkCell
        });
        break;

      case tablesEnumConfig.entityType:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(data, 'Тип', 'ExecutiveTable-Th-Type', false),
          width: 50,
          dataTestId: 'ExecutiveTable-Th-Type',
          render: renderEntityTypeCell
        });
        break;

      case tablesEnumConfig.image:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Изображение',
              'ExecutiveTable-Th-Image',
              false
            ),
          width: 95,
          colClass: 'executive-equipment__col_image',
          dataTestId: 'ExecutiveTable-Th-Image',
          render: renderImageCell
        });
        break;

      case tablesEnumConfig.designation:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Обозначение',
              'ExecutiveTable-Th-Designation',
              false
            ),
          width: 140,
          dataTestId: 'ExecutiveTable-Th-Designation',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderSimpleCell(
              [
                'executive-table__td',
                !data.item.mainShipment ? 'color_red' : ''
              ],
              `${props.dataTestid}-Row${data.item.id}-Designation`,
              data.item.designation
            )
        });
        break;

      case tablesEnumConfig.name:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Наименование',
              'ExecutiveTable-Th-Name',
              false
            ),
          width: 180,
          dataTestId: 'ExecutiveTable-Th-Name',
          render: renderNameCell
        });
        break;

      case tablesEnumConfig.material:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Заготовка',
              'ExecutiveTable-Th-Material',
              false
            ),
          width: 120,
          dataTestId: 'ExecutiveTable-Th-Material',
          render: (data: ExecutiveEquipmentRenderData) =>
            h(
              TableTd,
              {
                class: [
                  'executive-table__td center',
                  { link: Boolean(data.item.material?.id) }
                ],
                'data-testid': `${props.dataTestid}-Row${data.item.id}-Material`,
                onClick: () => handleClickOnMaterial(data.item)
              },
              () => data.item.material?.name || '-'
            )
        });
        break;

      case tablesEnumConfig.entityCalculatedCreateTimeColumn:
        items.push({
          key: item,
          headerLabel: data =>
            renderSortableEquipmentHeader(
              data,
              'Требуемое время готовности',
              'ExecutiveTable-Th-EntityCalculatedCreateTime',
              ProductionTaskResourceSortField.entityCalculatedCreateTime,
              false
            ),
          width: 95,
          dataTestId: 'ExecutiveTable-Th-EntityCalculatedCreateTime',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderSimpleCell(
              'executive-table__td center',
              `${props.dataTestid}-Row${data.item.id}-EntityCalculatedCreateTime`,
              data.item.entityCalculatedCreateTime
                ? getLocalDateAndTime(
                    data.item.entityCalculatedCreateTime,
                    true
                  )
                : '-'
            )
        });
        break;

      case tablesEnumConfig.workpieceParameters:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Параметры заготовки',
              'ExecutiveTable-Th-WorkpieceParameters',
              false
            ),
          width: 130,
          dataTestId: 'ExecutiveTable-Th-WorkpieceParameters',
          render: renderWorkpieceParametersCell
        });
        break;

      case tablesEnumConfig.startTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderSortableEquipmentHeader(
              data,
              'Начало работ по операции',
              'ExecutiveTable-Th-StartTime',
              ProductionTaskResourceSortField.startTime,
              false
            ),
          width: 100,
          dataTestId: 'ExecutiveTable-Th-StartTime',
          render: renderStartTimeCell
        });
        break;

      case tablesEnumConfig.calculatedCreateTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Дата требуемой готовности на операцию',
              'ExecutiveTable-Th-RequiredTime'
            ),
          width: 90,
          dataTestId: 'ExecutiveTable-Th-RequiredTime',
          render: renderRequiredTimeCell
        });
        break;

      case tablesEnumConfig.calculateNeedsTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Расчётная дата изготовления на операцию',
              'ExecutiveTable-Th-CalculatedDate'
            ),
          width: 90,
          dataTestId: 'ExecutiveTable-Th-CalculatedDate',
          render: renderCalculatedTimeCell
        });
        break;

      case tablesEnumConfig.workStartReadinessDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              props.hoursMinutesFormat
                ? 'Просрочка готовности начала работ, чч:мм'
                : 'Просрочка готовности начала работ, чч:мм',
              'ExecutiveTable-Th-WorkStartReadinessDelay',
              false
            ),
          width: 110,
          dataTestId: 'ExecutiveTable-Th-WorkStartReadinessDelay',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderDelayCell(
              data,
              tablesEnumConfig.workStartReadinessDelay,
              'WorkStartReadinessDelay'
            )
        });
        break;

      case tablesEnumConfig.calculatedStartTimeDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderSortableEquipmentHeader(
              data,
              props.hoursMinutesFormat
                ? 'Просрочка расчетного начала работ, чч:мм'
                : 'Просрочка расчетного начала работ, чч:мм',
              'ExecutiveTable-Th-CalculatedStartTimeDelay',
              ProductionPlanSortField.calculatedStartTimeDelay
            ),
          width: 110,
          dataTestId: 'ExecutiveTable-Th-CalculatedStartTimeDelay',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderDelayCell(
              data,
              tablesEnumConfig.calculatedStartTimeDelay,
              'CalculatedStartTimeDelay'
            )
        });
        break;

      case tablesEnumConfig.productionDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderSortableEquipmentHeader(
              data,
              props.hoursMinutesFormat
                ? 'Просрочка изготовления, чч:мм'
                : 'Просрочка изготовления, чч:мм',
              'ExecutiveTable-Th-ProductionDelay',
              ProductionPlanSortField.productionDelay,
              false
            ),
          width: 100,
          dataTestId: 'ExecutiveTable-Th-ProductionDelay',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderDelayCell(
              data,
              tablesEnumConfig.productionDelay,
              'ProductionDelay'
            )
        });
        break;

      case tablesEnumConfig.deltaTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Дельта по времени',
              'ExecutiveTable-Th-DeltaTime',
              false
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-DeltaTime',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderSimpleCell(
              'executive-table__td center',
              `${props.dataTestid}-Row${data.item.id}-DeltaTime`,
              getDurationCellValue(
                data.item,
                tablesEnumConfig.deltaTime,
                data.item.deltaTime
              )
            )
        });
        break;

      case tablesEnumConfig.calculateAssembleTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              props.hoursMinutesFormat
                ? 'Расчетное время выполнения, чч:мм'
                : 'Расчетное время выполнения чч:мм',
              'ExecutiveTable-Th-CalculateAssembleTime'
            ),
          width: 90,
          dataTestId: 'ExecutiveTable-Th-CalculateAssembleTime',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderSimpleCell(
              'executive-table__td center',
              `${props.dataTestid}-Row${data.item.id}-CalculateAssembleTime`,
              getDurationCellValue(
                data.item,
                tablesEnumConfig.calculateAssembleTime,
                data.item.dateShipment
              )
            )
        });
        break;

      case tablesEnumConfig.orderedByProduction:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Кол-во заказанное по ПЗ',
              'ExecutiveTable-Th-CountByProductionTask',
              false
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-CountByProductionTask',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderSimpleCell(
              'executive-table__td center',
              `${props.dataTestid}-Row${data.item.id}-CountByProductionTask`,
              data.item.countByProductionTask
            )
        });
        break;

      case tablesEnumConfig.remainingByProductionTask:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Осталось сделать',
              'ExecutiveTable-Th-Remaining',
              false
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-Remaining',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderSimpleCell(
              'executive-table__td center',
              `${props.dataTestid}-Row${data.item.id}-Remaining`,
              data.item.remaining
            )
        });
        break;

      case tablesEnumConfig.timeToProduction:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              props.hoursMinutesFormat
                ? 'Время на изготовление, чч:мм'
                : 'Время на изготовление чч:мм',
              'ExecutiveTable-Th-TimeToPrepare'
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-TimeToPrepare',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderSimpleCell(
              'executive-table__td center',
              `${props.dataTestid}-Row${data.item.id}-TimeToPrepare`,
              getDurationCellValue(
                data.item,
                tablesEnumConfig.timeToProduction,
                data.item.timeToPrepare
              )
            )
        });
        break;

      case tablesEnumConfig.prevOperation:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Предыдущая операция',
              'ExecutiveTable-Th-PrevOperation',
              false
            ),
          width: 162,
          dataTestId: 'ExecutiveTable-Th-PrevOperation',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderOperationCell(data, tablesEnumConfig.prevOperation)
        });
        break;

      case tablesEnumConfig.currentOperation:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Текущая операция',
              'ExecutiveTable-Th-CurrentOperation',
              false
            ),
          width: 162,
          dataTestId: 'ExecutiveTable-Th-CurrentOperation',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderOperationCell(data, tablesEnumConfig.currentOperation)
        });
        break;

      case tablesEnumConfig.nextOperation:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Следующая операция',
              'ExecutiveTable-Th-NextOperation',
              false
            ),
          width: 162,
          dataTestId: 'ExecutiveTable-Th-NextOperation',
          render: (data: ExecutiveEquipmentRenderData) =>
            renderOperationCell(data, tablesEnumConfig.nextOperation)
        });
        break;

      case tablesEnumConfig.totalTimePerItem:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Дата исполнения',
              'ExecutiveTable-Th-DateExecuteMark',
              false
            ),
          width: 90,
          dataTestId: 'ExecutiveTable-Th-DateExecuteMark',
          render: renderMarksCell
        });
        break;

      case tablesEnumConfig.totalTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              props.hoursMinutesFormat ? 'Время, чч:мм' : 'Время чч:мм',
              'ExecutiveTable-Th-TimeExecuteMark',
              false
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-TimeExecuteMark',
          render: renderMarksCell
        });
        break;

      case tablesEnumConfig.totalRemainingTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderEquipmentHeader(
              data,
              'Кол-во, собрано',
              'ExecutiveTable-Th-CountComplitedMark',
              false
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-CountComplitedMark',
          render: renderMarksCell
        });
        break;

      default:
        break;
    }
  });

  return items;
});

const sortedColumnItems = computed<ExecutiveEquipmentColumn[]>(() =>
  props.sortArr && props.sortArr.length
    ? [...visibleItems.value].sort(
        (a, b) => props.sortArr.indexOf(a.key) - props.sortArr.indexOf(b.key)
      )
    : visibleItems.value
);

const markColumnItems = computed<ExecutiveEquipmentColumn[]>(() => {
  // Дочерние колонки отметок сортируются тем же порядком, что и вся таблица.
  return sortedColumnItems.value.filter(column => isMarkColumn(column.key));
});

const markGroupAnchorIndex = computed<number>(() => {
  // Группа отметок занимает позицию первой видимой колонки отметок.
  const dateIndex = sortedColumnItems.value.findIndex(
    column => column.key === tablesEnumConfig.totalTimePerItem
  );

  if (dateIndex !== -1) return dateIndex;

  return sortedColumnItems.value.findIndex(column => isMarkColumn(column.key));
});

const markBodyColumnItem = computed<ExecutiveEquipmentColumn | undefined>(
  () => {
    // Body рендерит отметки одной td, поэтому нужен только якорный элемент группы.
    const dateColumn = markColumnItems.value.find(
      column => column.key === tablesEnumConfig.totalTimePerItem
    );

    return dateColumn ?? markColumnItems.value[0];
  }
);

const sortedHeaderItems = computed<ExecutiveEquipmentHeaderItem[]>(() => {
  // Первая строка head содержит обычные th и один общий th для отметок.
  const items: ExecutiveEquipmentHeaderItem[] = [];

  // Флаг исключает повторную вставку группового th.
  let isMarkGroupInserted = false;

  sortedColumnItems.value.forEach((column, index) => {
    if (
      index === markGroupAnchorIndex.value &&
      markColumnItems.value.length > 0 &&
      !isMarkGroupInserted
    ) {
      items.push({ key: 'marks', type: 'marks' });
      isMarkGroupInserted = true;
    }

    if (!isMarkColumn(column.key)) {
      items.push({
        column,
        dataTestid: column.dataTestId,
        key: column.key,
        type: 'column'
      });
    }
  });

  if (markColumnItems.value.length > 0 && !isMarkGroupInserted) {
    items.push({ key: 'marks', type: 'marks' });
  }

  return items;
});

const sortedColgroupItems = computed<ExecutiveEquipmentColumn[]>(() => {
  // colgroup повторяет фактический порядок колонок с раскрытой группой отметок.
  const items: ExecutiveEquipmentColumn[] = [];

  // Флаг исключает повторное добавление колонок отметок.
  let isMarkGroupInserted = false;

  sortedColumnItems.value.forEach((column, index) => {
    if (
      index === markGroupAnchorIndex.value &&
      markColumnItems.value.length > 0 &&
      !isMarkGroupInserted
    ) {
      items.push(...markColumnItems.value);
      isMarkGroupInserted = true;
    }

    if (!isMarkColumn(column.key)) {
      items.push(column);
    }
  });

  if (markColumnItems.value.length > 0 && !isMarkGroupInserted) {
    items.push(...markColumnItems.value);
  }

  return items;
});

const sortedColumnItemsBody = computed<ExecutiveEquipmentColumn[]>(() => {
  // Body повторяет порядок head, но отметки рендерит одной td с colspan.
  const items: ExecutiveEquipmentColumn[] = [];

  // Флаг исключает повторную вставку общей td отметок.
  let isMarkGroupInserted = false;

  sortedColumnItems.value.forEach((column, index) => {
    if (
      index === markGroupAnchorIndex.value &&
      markBodyColumnItem.value &&
      !isMarkGroupInserted
    ) {
      items.push(markBodyColumnItem.value);
      isMarkGroupInserted = true;
    }

    if (!isMarkColumn(column.key)) {
      items.push(column);
    }
  });

  if (markBodyColumnItem.value && !isMarkGroupInserted) {
    items.push(markBodyColumnItem.value);
  }

  return items;
});

/**
 * Проверяет, относится ли колонка к группе отметок о выполнении.
 * @param key - Ключ колонки таблицы.
 * @returns true, если колонка является частью группы отметок.
 */
const isMarkColumn = (key: tablesEnumConfig): boolean => {
  // Только эти ключи рендерятся под общим заголовком "Отметки о выполнении".
  return markColumns.includes(key);
};

/**
 * Возвращает css-класс для ячейки отметки.
 * @param key - Ключ колонки отметки.
 * @returns Css-класс внутренней ячейки отметки.
 */
const getMarkCellClass = (key: tablesEnumConfig): string => {
  // Дата исполнения имеет собственную ширину.
  if (key === tablesEnumConfig.totalTimePerItem) {
    return 'executive-table__date-execution-mark';
  }

  // Время выполнения имеет собственную ширину.
  if (key === tablesEnumConfig.totalTime) return 'executive-table__time-mark';

  return 'executive-table__complited-mark';
};

/**
 * Возвращает значение для ячейки отметки.
 * @param key - Ключ колонки отметки.
 * @param mark - Отметка о выполнении.
 * @returns Текст ячейки или прочерк для пустого значения.
 */
const getMarkCellValue = (
  key: tablesEnumConfig,
  mark: IExecutiveMark
): number | string => {
  // Дата исполнения берется из отметки.
  if (key === tablesEnumConfig.totalTimePerItem) return mark.dateExecution;

  // Время выполнения берется из отметки.
  if (key === tablesEnumConfig.totalTime) {
    // Используем исходные минуты отметки, сохраняя прежний формат по умолчанию.
    return props.hoursMinutesFormat && mark.executionMinutes != null
      ? getDurationFromMinutes(mark.executionMinutes)
      : mark.timeExecution;
  }

  return mark.countComplited;
};

/**
 * Возвращает активные колонки сортировки с внутренним приоритетом.
 * @returns Активные колонки сортировки.
 */
const getActiveSortColumns =
  (): ITableSortThItemWithNumber<ExecutiveSortField>[] => {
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
  (): ITableSortThItem<ProductionTaskResourceSortField>[] => {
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
const handleChangeThSort = (sortType: ExecutiveSortField): void => {
  startManualSort(sortType);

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
 * Возвращает colspan для итоговой строки.
 * @param key - Ключ колонки таблицы или технической колонки.
 * @returns Количество столбцов, занимаемых итоговой ячейкой.
 */
const getResultColumnColspan = (key: string): number => {
  // Сгруппированная td отметок занимает все видимые колонки отметок.
  if (isMarkColumn(key as tablesEnumConfig)) return markCountColumn.value;

  return 1;
};

/**
 * Возвращает значение итоговой строки для расчетной колонки.
 * @param key - Ключ колонки таблицы.
 * @returns Значение итога или undefined для обычной колонки.
 */
const getResultColumnValue = (
  key: tablesEnumConfig
): number | string | undefined => {
  // Остаток по ПЗ сохраняет прежнее значение итоговой строки.
  if (key === tablesEnumConfig.remainingByProductionTask) {
    return props.totalInfo?.remainingForPt || 0;
  }

  // Заказанное количество сохраняет прежнее значение итоговой строки.
  if (key === tablesEnumConfig.orderedByProduction) {
    return props.totalInfo?.remaining || 0;
  }

  // Итог форматируется после суммирования исходных минут сервером.
  if (key === tablesEnumConfig.timeToProduction) {
    const minutes = props.totalInfo?.timeToPrepare || 0;

    return props.hoursMinutesFormat
      ? getDurationFromMinutes(minutes)
      : getTimeFromMinute(minutes);
  }

  return undefined;
};

const resultRowCells = computed<ExecutiveEquipmentResultCell[]>(() => {
  // Итоговая строка строится по тому же порядку, что и body таблицы.
  const cells: ExecutiveEquipmentResultCell[] = [];

  // Первые две технические колонки тоже должны входить в colspan.
  let pendingColspan = 2;

  // Первая накопленная ячейка содержит текст "Итого:", остальные остаются пустыми.
  let isResultLabelRendered = false;

  /**
   * Сбрасывает накопленный colspan в ячейку итоговой строки.
   * @returns void.
   */
  const flushPendingCell = (): void => {
    // Если накопленных колонок нет, добавлять ячейку не нужно.
    if (pendingColspan === 0) return;

    cells.push({
      classes: isResultLabelRendered ? [] : ['executive-table__td_bold'],
      colspan: pendingColspan,
      key: `spacer-${cells.length}`,
      value: isResultLabelRendered ? '' : 'Итого:'
    });

    isResultLabelRendered = true;
    pendingColspan = 0;
  };

  sortedColumnItemsBody.value.forEach(column => {
    const value = getResultColumnValue(column.key);

    if (value === undefined) {
      pendingColspan += getResultColumnColspan(column.key);
      return;
    }

    flushPendingCell();

    cells.push({
      classes: ['center'],
      colspan: getResultColumnColspan(column.key),
      key: column.key,
      value
    });
  });

  flushPendingCell();

  return cells;
});

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table');

const {
  productionQueueDragOptions,
  isPaginationSuspended,
  canMoveQueueDrag,
  canUseSortableMove,
  nearestDrop,
  startQueueDrag,
  stopQueueDrag
} = useProductionQueueDrag(
  () => tableRef.value?.scrollWrapperRef?.slotRef,
  () => props.resourceQueueEnabled,
  true,
  true,
  true,
  canDropEquipmentRow
);

watch(
  [
    () => tableRef.value?.tableRef,
    displayPositions,
    () => props.hasMorePositions,
    () => props.paginationPaused,
    isPaginationSuspended
  ],
  /** Подгружает строки при прокрутке таблицы или её внешнего контейнера. */
  ([table, , hasMore, paused, dragging], _previous, onCleanup): void => {
    if (!table || !hasMore || paused || dragging) return;

    // Итог закреплён внизу, поэтому следим за последней строкой данных.
    const rows = table.querySelectorAll(
      '.executive-table__body > [data-queue-row-key]'
    );
    const lastRow = rows.item(rows.length - 1);
    if (!lastRow) return;

    onCleanup(
      observeElementVisibility(lastRow, (): void => {
        if (!isPaginationSuspended.value && !props.paginationPaused)
          emit('unmount-paginate', true);
      })
    );
  },
  { flush: 'post' }
);

const dropEquipmentRowsByKey = computed(
  () =>
    new Map(displayPositions.value.map(row => [getEquipmentQueueKey(row), row]))
);

/** Проверяет доступность строки как цели вставки. */
function canDropEquipmentRow(sourceKey: string, targetKey: string): boolean {
  const source = dropEquipmentRowsByKey.value.get(sourceKey);
  const target = dropEquipmentRowsByKey.value.get(targetKey);

  return Boolean(
    source &&
      target &&
      canMoveEquipmentRow({
        draggedContext: { element: source },
        relatedContext: { element: target }
      })
  );
}

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.isShowMetalloworkingOperationModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowOrdersModal = false;
  state.isShowEquipmentModal = false;
  state.isShowUserModal = false;
  state.isShowMaterialModal = false;
  state.isShowMarkModal = false;
  state.isShowOperationByPtModal = false;
  state.isShowPTByParentModal = false;
  state.selectedMarkItem = null;
  state.selectedMarkId = null;
  state.selectedId = null;
  state.selectedType = null;
  state.selectedEntityId = null;
  state.selecteEntityType = null;
  state.selectProductionTaskId = null;
};

/**
 * Обрабатывает клик по заготовке.
 * @param item - Строка производственного задания.
 */
const handleClickOnMaterial = (item: IExecutiveTableItem): void => {
  // Без id материала модальное окно открыть нельзя.
  if (!item.material?.id) return;

  // Сохраняем id материала для модального окна.
  state.selectedId = item.material.id;

  // Открываем модальное окно материала.
  state.isShowMaterialModal = true;
};

const handleClickName = (item: IExecutiveTableItem): void => {
  if (!canViewCatalogEntity(item.type)) return;

  state.selectedId = item.entityId;
  state.selectedType = item.type;
  switch (item.type) {
    case IzdType.cbed:
      state.isShowCbedModal = true;
      break;

    case IzdType.product:
      state.isShowProductModal = true;
      break;

    case IzdType.detal:
      state.isShowDetalModal = true;
      break;
  }
};

const handleSearch = (value: string): void => {
  emit('unmount-search', value);
};

const init = (): void => {
  pendingEquipmentRows.value = null;
  state.positions = JSON.parse(JSON.stringify(props.items));

  state.oldPositions = JSON.parse(JSON.stringify(props.items));
};

watch(
  () => props.items,
  () => {
    init();
  },
  {
    immediate: true
  }
);

const handleClickOperation = (item: IExecutiveTableItem): void => {
  state.selectedId = item.id;
  // Сохраняем контекст задания при открытии из таблицы оборудования.
  state.selectProductionTaskId = item.productionTaskId;
  if (item.productionOperationType === ProductionOperationType.metalworking) {
    state.isShowMetalloworkingOperationModal = true;
  }

  if (item.productionOperationType === ProductionOperationType.assembly) {
    state.isShowAssembleOperationModal = true;
  }
};

const handleClickCreateMark = (item: IExecutiveTableItem): void => {
  state.selectedMarkItem = item;
  state.isShowMarkModal = true;
};

/** Сообщает странице, что отметка может закрыть работу в очереди станка. */
const handleSavedMark = (
  mark: Pick<ModelMarks, 'id' | 'kol' | 'brak'> | null,
  marksBeforeSave?: Pick<ModelMarks, 'id' | 'kol' | 'brak' | 'ban'>[]
): void => {
  const source = getQueueCompletionRef(
    state.selectedMarkItem,
    mark,
    marksBeforeSave
  );
  if (source) emit('queue-operation-completed', source);
};

/** Передаёт закрытие из окна операций в тот же сценарий обновления очереди. */
const handleChangedOperations = (
  operations: Parameters<typeof getQueueCompletionRefFromOperations>[1]
): void => {
  if (!props.resourceQueueEnabled) return;

  for (const item of state.positions) {
    if (
      item.id !==
        (state.isShowOperationByPtModal
          ? state.selectedEntityId
          : state.selectedId) ||
      item.productionTaskId !== state.selectProductionTaskId
    )
      continue;

    const source = getQueueCompletionRefFromOperations(item, operations);
    if (source) emit('queue-operation-completed', source);
  }
};

/** Передаёт выбранную долю вместе с новым оборудованием. */
const handleChangeExecuter = (
  operationPosId: number,
  executerId: string,
  assignmentId?: number | null
): void => {
  // Находим строку, чтобы проверить ограничения выбора оборудования.
  const item = state.positions.find(
    position =>
      position.operationPosId === operationPosId &&
      (position.assignmentId ?? null) === (assignmentId ?? null)
  );

  if (item && isEquipmentOptionDisabled(item, +executerId)) {
    // Не назначаем один станок одновременно двум долям одной операции.
    handleDisabledEquipmentOptionClick(executerId);

    return;
  }

  const executer = getEquipmentById(executerId);

  if (!executer) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }

  emit(
    'unmount-change-executer',
    operationPosId,
    +executerId,
    executer.name,
    assignmentId
  );
};

const handleClickOnOperation = (
  operationId: number,
  productionTaskId: number,
  entityId: number,
  entityType: StockOrderType,
  shipmentByProductionTask?: number
): void => {
  if (!shipmentByProductionTask || shipmentByProductionTask === 0) {
    showMessage('', 'Деталь не заказана в ПЗ', 'w');
    return;
  }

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
 * Обрабатывает особый клик на кнопку "Сбросить"
 *
 * Отправляет событие родителю на сброс исполнителя
 * @param idTask
 */
const handleResetExecuter = (operationPosId: number): void => {
  emit('unmount-reset-executer', operationPosId);
};

const handleClickMark = (
  item: IExecutiveTableItem,
  mark: IExecutiveMark
): void => {
  state.selectedMarkId = mark.id;
  handleClickCreateMark(item);
};

/** Передаёт перенос одной строки в локальную очередь выбранного оборудования. */
const handleChangeOrder = (
  val: IResourceQueueOrderChange<IExecutiveTableItem>
): void => {
  if (props.queueBusy || val.moved.oldIndex === val.moved.newIndex) {
    pendingEquipmentRows.value = null;
    return;
  }
  const drop = nearestDrop.value;
  const selectedDrop =
    drop?.sourceKey === getEquipmentQueueKey(val.moved.element) ? drop : null;
  const target = props.resourceQueueEnabled
    ? selectedDrop
      ? previousEquipmentRows.find(
          row => getEquipmentQueueKey(row) === selectedDrop.targetKey
        )
      : previousEquipmentRows[val.moved.newIndex]
    : props.items[val.moved.newIndex];

  if (props.resourceQueueEnabled) {
    const source = val.moved.element;
    if (
      !target ||
      !canMoveEquipmentRow({
        draggedContext: { element: source },
        relatedContext: { element: target }
      })
    ) {
      pendingEquipmentRows.value = null;
      return;
    }
    const externalTarget = isExternalQueueTarget(source, target);
    emit('resource-queue-move', {
      source: {
        operationPositionId: source.operationPosId,
        assignmentId: source.assignmentId ?? null
      },
      target: {
        operationPositionId: target.operationPosId,
        assignmentId: target.assignmentId ?? null
      },
      placement:
        selectedDrop?.placement ??
        (val.moved.oldIndex < val.moved.newIndex ? 'after' : 'before'),
      externalTarget,
      windowTarget: externalTarget
        ? undefined
        : getQueueWindowTarget(
            displayPositions.value,
            equipmentQueueRef(source),
            equipmentQueueRef,
            row => isExternalQueueTarget(source, row)
          ),
      relativeTarget:
        target.workStartCalcType !== WorkStartCalcType.automatic ||
        target.isManualStartTime,
      order: displayPositions.value.map(equipmentQueueRef)
    });

    return;
  }

  if (val.moved.element.productionTaskId !== target.productionTaskId) {
    emit('reorder-production-tasks', {
      sourceProductionTaskId: val.moved.element.productionTaskId,
      targetProductionTaskId: target.productionTaskId,
      placement: val.moved.oldIndex < val.moved.newIndex ? 'after' : 'before'
    });
    return;
  }

  emit(
    'unmount-change-idx',
    val.moved.element.operationPosId,
    target.idxByCurrentEquipment
  );
};

const handleLoadOptionsEquipment = (typeOperationId: number): void => {
  if (
    !stateEquipment.optionsByTypeOperationId?.[typeOperationId] ||
    stateEquipment.optionsByTypeOperationId?.[typeOperationId]?.length === 0
  ) {
    loadEquipmentForFilter(typeOperationId);
  }
};

/**
 * Открывает страницу заданий выбранного оборудования в новой вкладке.
 * @param position - Строка с назначенным оборудованием.
 */
const handleClickOnExecuter = (position: IExecutiveTableItem): void => {
  if (!position.executerEntity) return;

  // Используем общий список заданий оборудования без ограничения по одному ПЗ.
  if (position.executerType === ExecutiveTypeEnum.equipment) {
    const route = router.resolve({
      name: 'task-by-equipment',
      params: {
        taskId: 'null',
        equipmentId: position.executerEntity.id
      }
    });

    openInNewTab(route.fullPath);
  }
};

/** Открывает родительские ПЗ только при разрешённом просмотре заданий. */
const openModalPTByParents = (item: IExecutiveTableItem): void => {
  // Защищаем обработчик дополнительно к disabled пункту меню.
  if (!permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION))
    return;
  state.selectedEntityId = item.entityId;
  state.selectedType = item.type;
  state.isShowPTByParentModal = true;
};

const openShipmentsModal = (item: IExecutiveTableItem): void => {
  state.selectedId = item.entityId;
  state.isShowOrdersModal = true;
  state.selectedType = item.type;
};

/** Выбор Excel повторяет фактический colgroup после настройки видимости и группировки. */
const excelColumnDefinitions = computed(() =>
  getVisibleExcelColumnDefinitions(
    ProductionTaskEquipmentExcelExportColumnDefinitions,
    sortedColgroupItems.value.map(column => column.key)
  )
);

/** Для печати доступны все видимые поля, а не только поддерживаемые серверным Excel. */
const printColumnKeys = computed<string[]>(() =>
  sortedColgroupItems.value
    .filter(column => column.colClass !== 'no-print')
    .map(column => String(column.key))
);

defineExpose({
  excelColumnDefinitions,
  printColumnKeys,
  init,
  unmountCloseModal
});
</script>

<style scoped>
.executive-table {
  color: var(--text-primary);
}

.executive-table__head-row:nth-child(2) .executive-table__th:first-child {
  border-left: 0.5px solid var(--border-table);
}

th.executive-table__th {
  height: 30px;
  --th-horizontal-padding: 5px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.executive-table .executive-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.executive-table .executive-table__head-row:nth-child(2) .executive-table__th {
  height: 50px;
  color: var(--text-brand);
}

.executive-table__head-row:first-child .executive-table__th:last-child {
  border-bottom: 0.5px solid transparent;
}
.executive-table__th_number {
  width: 68px;
}

.executive-table__th_mark {
  width: 80px;
}

.executive-table__th_type {
  width: 60px;
}

.executive-table__th_pt {
  width: 90px;
}

.executive-table__th_drag {
  width: 32px;
}

.executive-table__th_image,
.executive-table__th_designation {
  width: 140px;
  min-width: 140px;
}

.executive-table__th_time-to-prepare {
  width: 100px;
}

.executive-table__th_name {
  width: 410px;
}

.executive-table__th_date-shipment,
.executive-table__th_remaining,
.executive-table__th_count-complited,
.executive-table__th_startTime {
  width: 100px;
}

.executive-table__th_count-by-production-task,
.executive-table__th_calculated-date {
  width: 100px;
}

.executive-table__th_prev-operation {
  width: 150px;
}

.executive-table__th_current-operation,
.executive-table__th_next-operation {
  width: 130px;
}

.executive-table__th_time-execution {
  width: 100px;
}

.executive-table__th_mark-of-completion {
  width: 300px;
}

.executive-table__th_date-execution,
.executive-table__th_required-time {
  width: 100px;
}

.executive-table__row_mark .executive-table__td:first-child {
  border-left: 0.5px solid var(--border-table);
}

.executive-table__row_mark:nth-child(2) .executive-table__td {
  border-top: 0.5px solid transparent;
}

.executive-table__td {
  position: relative;
  hyphens: auto;
  overflow-wrap: anywhere;
}

/* Привязка занимает ячейку, сохраняя её размеры, выделение текста и действия. */
.executive-table__planning-tooltip {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.executive-table__td_danger {
  color: var(--status-errorDark);
}

.executive-table__wrapper {
  display: flex;
  justify-content: center;
}

.executive-table__operation {
  text-align: center;
}

.executive-table__operation-count {
  font-weight: 700;
}

td.executive-table__td_name {
  overflow: hidden;
  position: relative;
}

.executive-table__table-image {
  --width: 85px;
  --height: 76px;
}

button.executive-table__button {
  min-height: auto;
  display: flex;
  padding: 7px 8px;

  color: var(--text-brand);
}

.executive-table__td .marks {
  display: grid;
  min-height: 126px;

  & > div {
    display: flex;
    height: 100%;
    &:last-child {
      & > div {
        border-bottom: none;
      }
    }

    & > div {
      border-right: 0.5px solid var(--border-table);
      border-bottom: 0.5px solid var(--border-table);

      &:last-child {
        border-right: 0.5px solid transparent;
      }
    }
  }
}

.executive-table__date-execution-mark {
  width: 90px;
}

.executive-table__time-mark {
  width: 80px;
}

.executive-table__date-execution-mark:last-child {
  width: 90px;
}

.executive-table__time-mark:last-child,
.executive-table__complited-mark {
  width: 79px;
}

.drag-handle {
  color: var(--border-table);
}

.drag-handle_active {
  color: var(--text-light-color);
}

.executive-table:has(.executive-table__row_result)
  .table-yui-kit__body
  .executive-table__row:last-child
  .executive-table__td {
  border-bottom: 0.5px solid transparent;
}

.executive-table__td_bold {
  font-weight: 700;
  font-size: 16px;
}

.executive-table__row_result {
  position: sticky;
  z-index: 1;
  bottom: 0;
  background-color: var(--surface-overlay);
}

.executive-table__executer-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 5px;
}

/* Исполнитель повторяет расположение имени и кнопки в ExecutiveContent. */
.executive-table__executer-wrapper_responsible {
  justify-content: flex-start;
  align-items: stretch;
  gap: 10px;
}

.executive-table__executer-empty {
  display: flex;
  justify-content: center;
}

.executive-table__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
}

.executive-table__start-time-tooltip {
  position: absolute;
  right: 4px;
  bottom: 4px;
  display: flex;
}

button.executive-table__start-time-button {
  min-width: 24px;
  min-height: 24px;
  padding: 3px;
  color: var(--text-brand);
}

.executive-table__search {
  position: sticky !important;
  left: 10px;
  max-width: 580px;
}

.executive-table__td_operation {
  position: relative;
}

.executive-table__executer-button {
  align-self: center;
}

@media print {
  .executive-table__th_image,
  .executive-equipment__col_image {
    width: 140px !important;
  }

  .executive-table__table-image {
    width: 85px !important;
  }
}
</style>
