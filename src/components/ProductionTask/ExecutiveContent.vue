<template>
  <div class="executive-content" :data-testid>
    <YTable
      ref="table"
      class="executive-table production-queue-drag-compact production-queue-drag-hide-controls"
      :class="{ 'production-queue-drag-enabled': props.resourceQueueEnabled }"
      :column-count="dynamicCountColumn"
      :data-testid="`${dataTestid}-Table`"
      @unmount-scroll="
        !isPaginationSuspended && $emit('unmount-scroll', $event)
      "
    >
      <template #colspan>
        <!-- drag -->
        <col
          style="width: 34px"
          :data-testid="`${dataTestid}-Table-ColumnDrag`"
        />

        <!-- popover -->
        <col
          style="width: 26px"
          :data-testid="`${dataTestid}-Table-ColumnPopover`"
        />

        <col
          v-for="column in sortedColgroupItems"
          :key="column.key"
          :data-testid="`${dataTestid}-Table-Column${column.key}`"
          :style="{ width: `${column.width}px` }"
        />
      </template>

      <template #head>
        <YHeadTableRow
          class="executive-table__head-row executive-table__head-row-1"
          :data-testid="`${dataTestid}-Table-HeadRow1`"
        >
          <YTableTh
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Drag"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThDrag`"
            :rowspan="markCountColumn > 0 ? 2 : 1"
          />

          <YTableTh
            class="executive-table__th"
            data-tour-id="ExecutiveTable-Th-Popup"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThPopover`"
            :rowspan="markCountColumn > 0 ? 2 : 1"
          />

          <template v-for="headItem in sortedHeaderItems" :key="headItem.key">
            <component
              :is="
                headItem.column.headerLabel({
                  key: headItem.column.key,
                  selected: selectedColumns.has(headItem.column.key)
                })
              "
              v-if="headItem.type === 'column'"
            />

            <YTableTh
              v-else
              class="executive-table__th"
              data-tour-id="ExecutiveTable-Th-MarkOfCompletion"
              :class="{
                'selected-th': markColumnItems.some(column =>
                  selectedColumns.has(column.key)
                )
              }"
              :colspan="markCountColumn"
              :data-testid="`${dataTestid}-Table-HeadRow1-ThMarks`"
            >
              Отметки о выполнении
            </YTableTh>
          </template>
        </YHeadTableRow>

        <YHeadTableRow
          v-if="markCountColumn > 0"
          class="executive-table__head-row executive-table__head-row-2"
          :data-testid="`${dataTestid}-Table-HeadRow2`"
        >
          <component
            :is="
              column.headerLabel({
                key: column.key,
                selected: selectedColumns.has(column.key)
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
          v-model="state.searchValue"
          class="executive-table__search"
          data-tour-id="ExecutiveTable-Search"
          placeholder="Поиск по обозначению и наименованию"
          show-history
          :data-testid="`${dataTestid}-Table-Search`"
          @choosed="handleSearch"
          @enter="handleSearch"
        />
      </template>

      <template #body-group>
        <Draggable
          v-model="displayRows"
          v-queue-start-boundary="queueStartSlot"
          v-bind="productionQueueDragOptions"
          class="table-yui-kit__body executive-table__body"
          handle=".drag-handle_active"
          tag="tbody"
          :data-testid="`${dataTestid}-Tbody`"
          :disabled="props.queueBusy"
          :group="productionQueueDragGroup"
          :item-key="getPositionKey"
          :move="event => canUseSortableMove() && canMoveDisplayRow(event)"
          @change="handleChangeOrder"
          @end="stopQueueDrag"
          @start="startQueueDrag"
          @unchoose="stopQueueDrag"
        >
          <template #item="{ element: displayRow, index: pIdx }">
            <YTableRow
              class="executive-table__row production-queue-drag-compact-row"
              :data-queue-row-key="displayRow.key"
              :data-row-key="displayRow.key"
              :data-testid="`${dataTestid}-Tbody-Row${pIdx}`"
            >
              <template #default>
                <slot
                  v-if="displayRow.kind === 'additional'"
                  :id="displayRow.row.id"
                  name="additional-row"
                  :columns="sortedColgroupItems.map(column => column.key)"
                  :index="pIdx"
                />
                <template
                  v-for="position in displayRow.kind === 'production'
                    ? [displayRow.position]
                    : []"
                  :key="position.assignmentId ?? position.operationPositionId"
                >
                  <!-- drag -->
                  <YTableTd
                    class="executive-table__td drag-handle"
                    :aria-disabled="
                      props.queueBusy ||
                      (props.resourceQueueEnabled &&
                        !canMoveQueuePosition(position)) ||
                      undefined
                    "
                    :class="{
                      'drag-handle_active':
                        !props.queueBusy &&
                        (props.resourceQueueEnabled
                          ? canMoveQueuePosition(position)
                          : position.type !== IzdType.detal &&
                            position?.currentOperation?.typeOperationId !== 26),
                      'drag-handle_disabled': props.queueBusy
                    }"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDrag`"
                    :title="
                      props.queueBusy
                        ? 'Сохраняется порядок позиций'
                        : undefined
                    "
                  >
                    <div
                      class="center_block"
                      style="height: 100%"
                      :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDrag-Div`"
                    >
                      <YIcon
                        color="var(--text-light-color)"
                        name="move"
                        :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDrag-Div-IconMove`"
                      />
                    </div>
                  </YTableTd>

                  <!-- Popopover -->
                  <YTableTd
                    class="executive-table__td center"
                    :data-testid="`${dataTestid}-Row${position.id}-Popover`"
                    @click.stop="togglePopover(getPopoverKey(position), $event)"
                  >
                    <div
                      class="executive-table__wrapper"
                      :data-testid="`${dataTestid}-Row${position.id}-Popover-Wrapper`"
                    >
                      <ActionPopover
                        class="executive-table__popover"
                        :data-testid="`${dataTestid}-Row${position.id}-Popover-Wrapper`"
                        :is-show="
                          statePopover.popoverOpen[getPopoverKey(position)]
                        "
                        :options="[
                          {
                            value: 'Список заказов',
                            permission: ORDERS_LIST_VIEW_POLICY,
                            function: () => {
                              openShipmentsModal(position);
                            }
                          },

                          {
                            value: 'ПЗ по родителям',
                            disabled: !permissionsStore.canRequirement(
                              PRODUCTION_TASKS_VIEW_PERMISSION
                            ),
                            disabledReason:
                              PRODUCTION_TASKS_VIEW_PERMISSION.reason,
                            function: () => {
                              openModalPTByParents(position);
                            }
                          },
                          ...getDecompositionOptions(position),
                          ...getManualStartTimeOptions(position)
                        ]"
                        @click.stop="
                          togglePopover(getPopoverKey(position), $event)
                        "
                        @close="closePopover(getPopoverKey(position))"
                      />
                    </div>
                  </YTableTd>

                  <template
                    v-for="column in sortedColumnItemsBody"
                    :key="column.key"
                  >
                    <component :is="column.render({ position, pIdx })" />
                  </template>
                </template>
              </template>
            </YTableRow>
          </template>
        </Draggable>

        <!-- Дополнительные строки используют фактический порядок колонок общей таблицы. -->
        <slot
          name="additional-rows"
          :columns="sortedColgroupItems.map(column => column.key)"
        />

        <tbody>
          <YTableRow
            v-if="
              positions.length || hasAdditionalRows || additionalRows.length
            "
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
        </tbody>
      </template>
    </YTable>
  </div>

  <!-- Modals -->
  <Teleport to="body">
    <ModalInformation
      :id="state.selectedId"
      :open="state.isShowEquipmentModal"
      @unmount-close="unmountCloseModal"
    />

    <ModalCbed
      :id="state.selectedId"
      :data-testid="`${dataTestid}-ModalCbed`"
      :open="state.isShowCbedModal"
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
      :data-testid="`${dataTestid}-ModalOperationPathAssemble`"
      :open="state.isShowAssembleOperationModal"
      :production-task-id="state.selectProductionTaskId"
      @unmount-change-options="handleChangedOperations"
      @unmount-close="unmountCloseModal"
    />

    <ModalShipmentsToIzed
      :id="state.selectedId"
      :open="state.isShowOrdersModal"
      :type="state.selectedType"
      @unmount-close="unmountCloseModal"
    />

    <ModalMark
      :id="state?.selectedMarkItem?.id"
      :data-testid="`${dataTestid}-ModalMark`"
      :mark-id="state?.selectedMarkId"
      :open="state?.isShowMarkModal"
      :operation-id="state?.selectedMarkItem?.currentOperation?.id"
      :production-taks-id="state?.selectedMarkItem?.productionTaskId"
      :t-operation-id="
        state?.selectedMarkItem?.currentOperation?.typeOperationId
      "
      :type-izd="state?.selectedMarkItem?.productionOperationType"
      :update="!!state?.selectedMarkId"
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

    <ModalUserInfo
      :id="state.selectedId"
      :open="state.isShowUserModal"
      @unmount-close="unmountCloseModal"
    />
  </Teleport>
</template>

<script setup lang="ts">
import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';
import type { ModelMarks } from '@pksep/zod-shared';

import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import type {
  ExecutiveHeaderItem,
  ExecutiveResultRowCell
} from './interface/executive-content-render';
import {
  isProductionTaskCompletionColumn,
  productionTaskCompletionColumns as markColumns
} from '@/utils/production-task-completion-columns';
import {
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
  ProductionTaskUserExcelExportColumnDefinitions
} from '@pksep/zod-shared';
import {
  IExecutiveContentEmit,
  IExecutiveContentItem,
  IExecutiveContentProps,
  IExecutiveMark
} from '@/components/ProductionTask/interface';
import {
  computed,
  h,
  reactive,
  shallowRef,
  useTemplateRef,
  type VNodeChild,
  withDirectives,
  watch
} from 'vue';
import vNumberColored from '@/utils/directives/v-number-colored';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import TableImage from '@/UI/TableImage.vue';
import {
  IzdType,
  ProductionPlanSortField,
  ProductionTaskResourceSortField,
  ProductionOperationType,
  StockOrderType,
  tablesEnumConfig,
  WorkStartCalcType
} from '@pksep/zod-shared';
import Draggable from 'vuedraggable';
import { useProductionQueueDrag } from './composables/use-production-queue-drag';
import {
  getQueueStartBoundary,
  vQueueStartBoundary
} from './utils/queue-start-boundary';
import type { IProductionQueueDragGroup } from './interface/production-queue-drag';
import type { IResourceQueueOrderChange } from './interface/resource-production-queue';
import { getExecutiveDisplayRows } from './utils/executive-display-rows';
import {
  applyResourceQueueOrder,
  getQueueWindowTarget,
  getQueueCompletionRef,
  getQueueCompletionRefFromOperations,
  getResourceQueueRefKey,
  isSameResourceQueueRef
} from './utils/resource-queue-order';
import type {
  IExecutiveDisplayMoveEvent,
  IExecutiveDisplayRow
} from './interface/executive-display-rows';
import { getTimeFromMinute } from '@/utils/time';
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
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import usePopover from '@/extensions/popover/use-popover';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import ModalOperationByPt from '@/components/ProductionTask/ModalOperationByPt.vue';
import getAlertIsNotExistMainTime from '@/utils/operation/getAlertIsNotExistMainTime';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import ModalProductionTaskByParents from '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue';
import ModalUserInfo from '@/components/Users/ModalUserInfo.vue';
import ModalInformation from '@/components/Equipment/ModalInformation.vue';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import { EMPLOYEES_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { getOperationStartAlert } from '@/utils/date/get-operation-date-alert';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { DateAlertMessage } from '@/utils/enums';
import useUsersFilter from '@/extensions/users/use-users-filter';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import {
  ITableHeaderRenderData,
  ITableItemPopoverOption,
  ITableSortItem,
  ITableSortThItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';
import TableThSort from '@/UI/Table/TableThSort.vue';
import { useExecutiveSorting } from './composables/use-executive-sorting';
import type { ExecutiveSortField } from './interface/executive-sorting';
import { isSortDescActive } from '@/utils/guards/sorting/is-sort-desc-active';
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

const permissionsStore = usePermissionsStore();
const router = useRouter();

defineOptions({ name: 'ExecutiveContent' });
const emit = defineEmits<IExecutiveContentEmit>();

const { closePopover, togglePopover, state: statePopover } = usePopover();

const tableStore = useTablesStore();
const { configTables } = storeToRefs(tableStore);

const { loadUsersForFilter, state: stateUsers, getUserById } = useUsersFilter();

const {
  loadEquipmentForFilter,
  state: stateEquipment,
  getEquipmentById,
  paginate
} = useEquipemntesFilter(undefined, { includeAllEquipment: true });

const props = withDefaults(defineProps<IExecutiveContentProps>(), {
  dataTestid: 'ExecutiveContent',
  manageManualStartTime: false,
  additionalRows: () => [],
  sortByStartTime: false,
  hasMorePositions: false,
  searchValue: '',
  sortArr: () => [
    tablesEnumConfig.number,
    tablesEnumConfig.productionTaskId,
    tablesEnumConfig.responsibleEquipment,
    tablesEnumConfig.responsibleUserName,
    tablesEnumConfig.productionTaskDueDate,
    tablesEnumConfig.description,
    tablesEnumConfig.createMarkLabel,
    tablesEnumConfig.entityType,
    tablesEnumConfig.image,
    tablesEnumConfig.designation,
    tablesEnumConfig.name,
    tablesEnumConfig.deficitChildCreateTime,
    tablesEnumConfig.startTime,
    tablesEnumConfig.calculatedCreateTime,
    tablesEnumConfig.calculateNeedsTime,
    tablesEnumConfig.createMarkLabel,
    tablesEnumConfig.orderedByProduction,
    tablesEnumConfig.remainingByProductionTask,
    tablesEnumConfig.timeToProduction,
    tablesEnumConfig.prevOperation,
    tablesEnumConfig.currentOperation,
    tablesEnumConfig.nextOperation,
    tablesEnumConfig.totalTimePerItem,
    tablesEnumConfig.totalTime,
    tablesEnumConfig.totalRemainingTime
  ]
});

// Новая ссылка group во время переноса заставляет Sortable отвергнуть собственную таблицу.
const productionQueueDragGroup = computed<IProductionQueueDragGroup | string>(
  () =>
    props.resourceQueueEnabled
      ? { name: 'local-user-queue', pull: false, put: false }
      : 'positions'
);

/** Возвращает отдельный ключ для каждой доли операции в таблице исполнителя. */
const getPositionKey = (row: IExecutiveDisplayRow): string => row.key;

/** Изолирует меню каждой операции и её доли независимо от совпадения изделия и ПЗ. */
const getPopoverKey = (position: IExecutiveContentItem): string =>
  getResourceQueueRefKey({
    operationPositionId: position.operationPositionId,
    assignmentId: position.assignmentId ?? null
  });

/** Локальная очередь включает задачу при переносе; общий перенос ПЗ сохраняет свои ограничения. */
const canMoveDisplayRow = (event: IExecutiveDisplayMoveEvent): boolean =>
  canMoveQueueDrag() &&
  !props.queueBusy &&
  (props.resourceQueueEnabled
    ? canMoveQueueRow(event.draggedContext.element) &&
      Boolean(
        event.relatedContext.element &&
          (event.draggedContext.element.kind !== 'production' ||
            event.draggedContext.element.key !==
              event.relatedContext.element.key) &&
          (canMoveQueueRow(event.relatedContext.element) ||
            (event.relatedContext.element.kind === 'production' &&
              event.relatedContext.element.position.isCnc))
      )
    : event.draggedContext.element.kind === 'production' &&
      event.relatedContext.element?.kind !== 'additional');

/** Персональная задача переносится той же командой, сохраняя самостоятельную идентичность. */
const canMoveQueueRow = (row: IExecutiveDisplayRow): boolean =>
  row.kind === 'production'
    ? canMoveQueuePosition(row.position)
    : Boolean(
        row.row.canEditStartDate &&
          row.row.canReadTask !== false &&
          permissionsStore.canRequirement(PROJECTS_PERMISSIONS.update)
      );

/** Строит ссылку без подстановки ID задачи вместо ID производственной операции. */
const queueRowRef = (row: IExecutiveDisplayRow): ResourceQueueRef =>
  row.kind === 'production'
    ? {
        operationPositionId: row.position.operationPositionId,
        assignmentId: row.position.assignmentId ?? null
      }
    : { taskId: row.row.id, assignmentId: null };

/** Работу с любым способом расчёта можно перенести в очередь её исполнителя. */
const canMoveQueuePosition = (position: IExecutiveContentItem): boolean =>
  !position.isCnc &&
  Boolean(position.operationPositionId) &&
  permissionsStore.canRequirement(PRODUCTION_TASK_START_TIME_UPDATE_POLICY);

/**
 * Проверяет, доступно ли ручное начало для строки текущей страницы.
 * @param position - Строка производственного задания.
 * @returns true для существующей позиции на целевой странице независимо от типа расчёта.
 */
const canManageManualStartTime = (position: IExecutiveContentItem): boolean => {
  // Общие потребители таблицы не получают новый управляющий элемент.
  if (!props.manageManualStartTime) return false;

  // Ручная дата адресуется операции или её доле, а не типу сущности.
  return Boolean(position.operationPositionId);
};

/**
 * Передаёт выбранную строку в модальное окно страницы.
 * @param position - Строка производственного задания.
 */
const openManualStartTimeEditor = (position: IExecutiveContentItem): void => {
  // Не отправляем событие для строки без существующей позиции операции.
  if (!canManageManualStartTime(position)) return;
  if (position.isCnc) {
    showMessage('', 'Начало этой операции задаётся в ПЗ по оборудованию.', 'i');
    return;
  }

  // Порядок на экране может отличаться от исходного массива после перетаскивания.
  const positionIndex = state.positions.findIndex(
    item =>
      item.operationPositionId === position.operationPositionId &&
      (item.assignmentId ?? null) === (position.assignmentId ?? null)
  );
  const startTime = props.resourceQueueEnabled
    ? position.startTimeValue
    : getManualStartTimeEditorValue(
        position.startTimeValue,
        Boolean(position.isManualStartTime),
        state.positions[positionIndex - 1]?.requiredTime
      );

  emit(
    'unmount-edit-start-time',
    position.operationPositionId,
    startTime,
    Boolean(position.isManualStartTime),
    position.assignmentId ?? null,
    position.initialAdditionalHours,
    (props.resourceQueueEnabled || position.type !== IzdType.detal) &&
      position.workStartCalcType === WorkStartCalcType.automatic
  );
};

/**
 * Рендерит подсказку типа расчёта и доступный календарь редактирования начала.
 * @param position - Строка производственного задания.
 * @returns Индикатор начала и, при доступности редактирования, календарь.
 */
const renderStartTimeControl = (
  position: IExecutiveContentItem
): VNodeChild => {
  // Индикатор учитывает ручную дату независимо от доступности редактирования.
  const indicator = h(WorkStartCalcTypeIcon, {
    startTime: position.startTimeValue,
    calculatedStartTime: position.calculatedStartTimeValue,
    equipmentStart: position.isCnc,
    workStartCalcType: position.workStartCalcType,
    isManualStartTime: position.isManualStartTime,
    isManualQueuePosition: position.isManualQueuePosition,
    dataTestid: `${props.dataTestid}-Row${position.id}-WorkStartCalcType`
  });

  // Сохраняем прежние права и доступность календаря для автоматических операций.
  if (!canManageManualStartTime(position)) return indicator;

  const canUpdate = permissionsStore.canRequirement(
    PRODUCTION_TASK_START_TIME_UPDATE_POLICY
  );
  const actionLabel = position.isManualStartTime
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
        dataTestid: `${props.dataTestid}-Row${position.id}-EditStartTimeTooltip`,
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
              dataTestid: `${props.dataTestid}-Row${position.id}-EditStartTime`,
              disabled: !canUpdate,
              size: SizesEnum.little,
              type: ButtonTypeEnum.ghost,
              'aria-label': actionLabel,
              onClick: (event: MouseEvent | KeyboardEvent): void => {
                // Клик по календарю не должен запускать обработчики строки таблицы.
                event.stopPropagation();
                openManualStartTimeEditor(position);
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
 * Возвращает действие ручного начала для существующих операций страницы ПЗ.
 * @param position - Строка производственного задания.
 * @returns Дополнительные действия меню строки.
 */
const getManualStartTimeOptions = (
  position: IExecutiveContentItem
): ITableItemPopoverOption[] => {
  // Скрываем действие по тем же правилам, что и видимую кнопку календаря.
  if (!canManageManualStartTime(position)) return [];

  return [
    {
      value: position.isManualStartTime
        ? 'Изменить или сбросить начало работ'
        : 'Изменить начало работ',
      permission: PRODUCTION_TASK_START_TIME_UPDATE_POLICY,
      function: (): void => {
        // Оба входа используют один сценарий открытия модального окна.
        openManualStartTimeEditor(position);
      }
    }
  ];
};

/** Возвращает разделение ПЗ в меню страниц пользователя и оборудования. */
const getDecompositionOptions = (
  position: IExecutiveContentItem
): ITableItemPopoverOption[] => {
  // Остальные страницы сохраняют прежнюю точку входа через плюс.
  if (!props.allowOperationSplit) return [];

  return [
    {
      value: 'Разделить ПЗ',
      permission: PRODUCTION_TASKS_VIEW_PERMISSION,
      disabled: position.transferableQuantity <= 0,
      disabledReason: 'Нет доступного количества для разделения',
      function: (): void => {
        // Сохраняем проверку остатка при программном вызове пункта меню.
        if (position.transferableQuantity <= 0) return;

        closePopover(getPopoverKey(position));
        emit('unmount-decompose', position.productionTaskId, position.id);
      }
    }
  ];
};

/** Настраивает плюс для штатной формы разделения на текущей странице. */
const getExecuterSplitBindings = (
  position: IExecutiveContentItem
): IProductionTaskExecuterCellBindings => {
  // Деление операции не зависит от количества, переносимого в другое ПЗ.
  const splitDisabledReason = props.allowOperationSplit
    ? !PARALLEL_ASSIGNMENTS_ENABLED
      ? 'Разделение операции ещё не доступно'
      : !permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION)
        ? PRODUCTION_TASKS_VIEW_PERMISSION.reason
        : ''
    : position.transferableQuantity <= 0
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
          position.productionTaskId,
          position.id,
          position.operationPositionId
        );
      } else {
        emit('unmount-decompose', position.productionTaskId, position.id);
      }
    }
  };
};

const { sortThColumns, startManualSort } = useExecutiveSorting();

const state = reactive({
  positions: JSON.parse(JSON.stringify(props.positions)),
  oldPositions: JSON.parse(JSON.stringify(props.positions)),
  selectedId: null,
  selectedType: null,
  selectedEntityId: null,
  selecteEntityType: null,
  selectProductionTaskId: null,
  selectedMarkItem: null,
  selectedMarkId: null,
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowDetalModal: false,
  isShowMetalloworkingOperationModal: false,
  isShowAssembleOperationModal: false,
  isShowPTByParentModal: false,
  isShowUserModal: false,
  isShowEquipmentModal: false,
  isShowOrdersModal: false,
  isShowMarkModal: false,
  isShowOperationByPtModal: false,
  searchValue: props.searchValue,
  sortThColumns
});

let previousDisplayRows: IExecutiveDisplayRow[] = [];
const pendingDisplayRows = shallowRef<IExecutiveDisplayRow[] | null>(null);

/** Модель отображения объединяет строки, а модель переноса содержит только настоящие ПЗ. */
const displayRows = computed<IExecutiveDisplayRow[]>({
  get: () =>
    pendingDisplayRows.value ??
    applyResourceQueueOrder(
      getExecutiveDisplayRows<IExecutiveContentItem>(
        state.positions,
        props.additionalRows,
        props.sortByStartTime,
        props.hasMorePositions,
        props.queueOrder
      ),
      props.queueOrder,
      queueRowRef
    ),
  set: rows => {
    if (props.queueBusy) return;
    // Индексы события Draggable относятся к общей таблице до перестановки.
    previousDisplayRows = displayRows.value;
    if (props.resourceQueueEnabled) {
      // Удерживаем результат drop ещё до передачи события в родителя.
      pendingDisplayRows.value = rows;
      return;
    }
    state.positions = rows.flatMap(row =>
      row.kind === 'production' ? [row.position] : []
    );
  }
});

/** Даты строк в том же порядке, в котором их видит пользователь. */
const queueRowStarts = computed(() =>
  displayRows.value.map(row =>
    row.kind === 'production'
      ? row.position.isCnc
        ? null
        : row.position.startTimeValue
      : row.row.startTimeValue
  )
);

/** Сохраняет выбранный промежуток даже между работами с одинаковым началом. */
const handleQueueStartChange = (start: Date, index: number): void => {
  const row = displayRows.value[index];
  if (row) emit('queue-start-change', start, queueRowRef(row));
};

/** Сопоставляет начало очереди с датами строк в фактическом порядке таблицы. */
const queueStartBoundary = computed(() => {
  if (!props.queueStart) return null;

  const sort = state.sortThColumns[ProductionTaskResourceSortField.startTime];

  return getQueueStartBoundary(
    props.queueStart,
    queueRowStarts.value,
    sort.number === 1 && sort.sortDesc === true,
    props.hasMorePositions,
    props.queueStartBefore
      ? displayRows.value.findIndex(row =>
          isSameResourceQueueRef(queueRowRef(row), props.queueStartBefore)
        )
      : undefined,
    props.queueStartBefore?.fixedPosition
  );
});
const queueStartSlot = computed(() => queueStartBoundary.value?.slot ?? null);
const displayedQueueStart = computed(
  () => queueStartBoundary.value?.start ?? null
);

watch([() => props.queueOrder, () => props.additionalRows], (): void => {
  // Подтверждение или откат применяются к свежим данным, без старых копий ячеек.
  pendingDisplayRows.value = null;
});

/**
 * Проверяет, относится ли колонка к группе отметок о выполнении.
 * @param key - Ключ колонки таблицы.
 * @returns true, если колонка входит в группу отметок.
 */
const isMarkColumn = (key: tablesEnumConfig): boolean => {
  // Группа отметок состоит из даты, времени и количества.
  return markColumns.includes(key);
};

/**
 * Возвращает tour-id для заголовка колонки отметок.
 * @param key - Ключ колонки отметок.
 * @returns Идентификатор тура.
 */
const getMarkHeaderTourId = (key: tablesEnumConfig): string => {
  // Для даты исполнения оставляем прежний идентификатор.
  if (key === tablesEnumConfig.totalTimePerItem) {
    return 'ExecutiveTable-Th-DateExecuteMark';
  }

  // Для времени оставляем прежний идентификатор.
  if (key === tablesEnumConfig.totalTime) {
    return 'ExecutiveTable-Th-TimeExecuteMark';
  }

  // Для количества оставляем прежний идентификатор.
  return 'ExecutiveTable-Th-CountComplitedMark';
};

/**
 * Возвращает test-id для заголовка колонки отметок.
 * @param key - Ключ колонки отметок.
 * @returns Суффикс test-id.
 */
const getMarkHeaderTestId = (key: tablesEnumConfig): string => {
  // Для даты исполнения оставляем прежний суффикс.
  if (key === tablesEnumConfig.totalTimePerItem) {
    return 'Table-HeadRow2-ThDateExecute';
  }

  // Для времени оставляем прежний суффикс.
  if (key === tablesEnumConfig.totalTime) {
    return 'Table-HeadRow2-ThTimeExecute';
  }

  // Для количества оставляем прежний суффикс.
  return 'Table-HeadRow2-ThQuantity';
};

/**
 * Возвращает inline-стили для заголовка колонки отметок.
 * @param key - Ключ колонки отметок.
 * @returns Стили заголовка или undefined.
 */
const getMarkHeaderStyle = (
  key: tablesEnumConfig
): Record<string, string> | undefined => {
  // Для колонки времени оставляем компактный отступ под ширину 100px.
  if (key === tablesEnumConfig.totalTime) return { paddingInline: '8px' };

  return undefined;
};

/**
 * Рендерит текст заголовка с подсказкой полного названия колонки.
 * @param label - Полное название колонки.
 * @param dataTestId - Идентификатор заголовка для тестов.
 * @param withTooltip - Нужно ли оборачивать текст в tooltip.
 * @returns VNode текста заголовка или обычный текст.
 */
const renderExecutiveContentHeaderLabel = (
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
      class: 'executive-table__tooltip',
      hint: label,
      position: 'top-right',
      'data-testid': `${dataTestId}-Tooltip`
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
 * Рендерит th заголовка для конкретной колонки.
 * @param data - Данные состояния заголовка.
 * @param label - Текст заголовка.
 * @param dataTestId - Идентификатор для тестов и тура.
 * @param withTooltip - Нужно ли показывать tooltip для текста заголовка.
 * @returns VNode th заголовка.
 */
const renderExecutiveContentHeader = (
  data: ITableHeaderRenderData<tablesEnumConfig>,
  label: string,
  dataTestId: string,
  withTooltip = true
): VNodeChild => {
  const isMarkHeader = isMarkColumn(data.key);

  // Дочерние th отметок находятся во второй строке заголовка.
  return h(
    TableTh,
    {
      'data-excel-column': data.key,
      class: ['executive-table__th', { 'selected-th': data.selected }],
      'data-testid': isMarkHeader
        ? `${props.dataTestid}-${getMarkHeaderTestId(data.key)}`
        : dataTestId,
      'data-tour-id': isMarkHeader ? getMarkHeaderTourId(data.key) : dataTestId,
      rowspan: isMarkHeader ? undefined : markCountColumn.value > 0 ? 2 : 1,
      style: isMarkHeader ? getMarkHeaderStyle(data.key) : undefined
    },
    {
      default: () =>
        renderExecutiveContentHeaderLabel(label, dataTestId, withTooltip)
    }
  );
};

/**
 * Рендерит сортируемый th заголовка для конкретной колонки.
 * @param data - Данные состояния заголовка.
 * @param label - Текст заголовка.
 * @param dataTestId - Идентификатор для тестов и тура.
 * @param sortType - Поле сортировки API.
 * @param withTooltip - Нужно ли показывать tooltip для текста заголовка.
 * @returns VNode сортируемого th заголовка.
 */
const renderSortableExecutiveContentHeader = (
  data: ITableHeaderRenderData<tablesEnumConfig>,
  label: string,
  dataTestId: string,
  sortType: ExecutiveSortField,
  withTooltip = true
): VNodeChild => {
  return h(
    TableThSort,
    {
      'data-excel-column': data.key,
      class: ['executive-table__th', { 'selected-th': data.selected }],
      disabled: false,
      modelValue: state.sortThColumns[sortType].sortDesc,
      'data-testid': dataTestId,
      'data-tour-id': dataTestId,
      rowspan: markCountColumn.value > 0 ? 2 : 1,
      'onUpdate:modelValue': (value: boolean | undefined) => {
        // Синхронизируем направление сортировки с v-model TableThSort.
        state.sortThColumns[sortType].sortDesc = value;
      },
      onUnmountChange: () => handleChangeThSort(sortType)
    },
    {
      default: () =>
        renderExecutiveContentHeaderLabel(label, dataTestId, withTooltip)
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
  const savedColumns = configTables.value?.production_task_by_user;
  const defaultColumns = props.sortArr as tablesEnumConfig[];

  if (!savedColumns?.length) {
    // Без сохраненных настроек используем актуальный порядок родителя или дефолт props.
    return defaultColumns.filter(
      column => !isProductionTaskCompletionColumn(column)
    );
  }

  // Поля сохраненного конфига нужны, чтобы найти новые дефолтные колонки.
  const savedColumnFields = new Set(savedColumns.map(item => item.columnName));

  // Новые колонки из props.sortArr показываем до пересохранения configTable.
  const missedDefaultColumns = defaultColumns.filter(
    column => !savedColumnFields.has(column)
  );

  // Сохраненная видимость пользователя остается основной.
  const visibleSavedColumns = savedColumns
    .filter(item => item.isShow)
    .map(item => item.columnName as tablesEnumConfig);

  // Старый пользовательский порядок не трогаем, новые поля добавляем в конец.
  // Исключаем историю отметок также из сохранённых настроек.
  return [...visibleSavedColumns, ...missedDefaultColumns].filter(
    column => !isProductionTaskCompletionColumn(column)
  );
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
  canDropDisplayRow
);
const dropDisplayRowsByKey = computed(
  () => new Map(displayRows.value.map(row => [row.key, row]))
);

/** Ближайшая вставка использует те же проверки строк и прав, что и обычный перенос. */
function canDropDisplayRow(sourceKey: string, targetKey: string): boolean {
  const source = dropDisplayRowsByKey.value.get(sourceKey);
  const target = dropDisplayRowsByKey.value.get(targetKey);

  return Boolean(
    source &&
      target &&
      canMoveDisplayRow({
        draggedContext: { element: source },
        relatedContext: { element: target }
      })
  );
}

/**
 * Рендерит ячейку с наименованием через функциональные слоты Vue.
 *
 * @param data - Данные строки таблицы для построения ячейки.
 */
function renderNameCell(data: {
  position: IExecutiveContentItem;
  pIdx: number;
}) {
  // Останавливаем всплытие клика, чтобы открывалась только карточка позиции.
  const handleClick = (event: Event): void => {
    // Блокируем обработчики родительской строки таблицы.
    event.stopPropagation();

    // Открываем модальное окно сущности по наименованию.
    handleClickName(data.position);
  };

  return h(
    TableTd,
    {
      class: 'executive-table__td executive-table__td_name link',
      onClick: handleClick
    },
    {
      default: () =>
        h(
          TableNameCell,
          {
            attention: data.position.attention,
            dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdName-TableNameCell`,
            description: data.position.description,
            discontinued: data.position.discontinued,
            footerDataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdName-Footer`,
            isShowReadness: false,
            isOrderedByStockOrder: data.position.isOrderedByStockOrder,
            operations: data.position.operation,
            onUnmountClickOperation: () => handleClickOperation(data.position),
            readness: 0
          },
          {
            default: () => data.position.name
          }
        )
    }
  );
}

/**
 * Рендерит ячейку просрочки с цветовой индикацией числа.
 * @param position - Строка таблицы.
 * @param field - Поле просрочки.
 * @returns VNode ячейки просрочки.
 */
function renderDelayCell(
  position: IExecutiveContentItem,
  field:
    | 'workStartReadinessDelay'
    | 'calculatedStartTimeDelay'
    | 'productionDelay'
) {
  // Маппер заранее форматирует минуты в строку чч:мм или прочерк.
  const value = position[field] ?? '-';

  // Цветовая индикация совпадает с существующими колонками просрочки.
  return withDirectives(
    h(TableTd, { class: 'executive-table__td center' }, () => value),
    [[vNumberColored, value, undefined, { isPositive: true }]]
  );
}

const getMarkCellClass = (key: tablesEnumConfig): string => {
  // Дата исполнения имеет собственную фиксированную ширину.
  if (key === tablesEnumConfig.totalTimePerItem) {
    return 'executive-content__date-execution-mark';
  }

  // Время выполнения имеет собственную фиксированную ширину.
  if (key === tablesEnumConfig.totalTime) {
    return 'executive-content__time-mark';
  }

  // Количество собрано имеет собственную фиксированную ширину.
  return 'executive-content__complited-mark';
};

/**
 * Возвращает суффикс test-id для ячейки отметки.
 * @param key - Ключ колонки отметки.
 * @returns Суффикс test-id.
 */
const getMarkCellTestSuffix = (key: tablesEnumConfig): string => {
  // Для даты исполнения оставляем прежний суффикс.
  if (key === tablesEnumConfig.totalTimePerItem) return 'DateExecute';

  // Для времени выполнения оставляем прежний суффикс.
  if (key === tablesEnumConfig.totalTime) return 'TimeExecute';

  // Для количества оставляем прежний суффикс.
  return 'CountComplited';
};

/**
 * Возвращает значение для ячейки отметки.
 * @param key - Ключ колонки отметки.
 * @param mark - Отметка о выполнении.
 * @returns Текст ячейки.
 */
const getMarkCellValue = (
  key: tablesEnumConfig,
  mark?: IExecutiveMark
): string | number => {
  // Для пустой строки показываем прочерк.
  if (!mark) return '-';

  // Дата исполнения берется из отметки.
  if (key === tablesEnumConfig.totalTimePerItem) return mark.dateExecution;

  // Время выполнения берется из отметки.
  if (key === tablesEnumConfig.totalTime) return mark.timeExecution;

  // Количество собрано берется из отметки.
  return mark.countComplited;
};

/**
 * Рендерит одну ячейку внутри блока отметок.
 * @param key - Ключ колонки отметки.
 * @param data - Данные строки таблицы.
 * @param mark - Отметка о выполнении.
 * @returns VNode ячейки отметки.
 */
const renderMarkCell = (
  key: tablesEnumConfig,
  data: { position: IExecutiveContentItem; pIdx: number },
  mark?: IExecutiveMark
): VNodeChild => {
  // Для заполненной отметки test-id содержит id отметки.
  const markTestId = mark
    ? `Mark${mark.id}-${getMarkCellTestSuffix(key)}`
    : `Empty-${getMarkCellTestSuffix(key)}`;

  return h(
    'div',
    {
      dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div-${markTestId}`,
      class: `center_block ${getMarkCellClass(key)}`
    },
    getMarkCellValue(key, mark)
  );
};

/** Рендерит независимый выбор оборудования текущей операции или её доли. */
const renderEquipmentCell = (data: {
  position: IExecutiveContentItem;
}): VNodeChild => {
  const typeOperationId = data.position.currentOperation?.typeOperationId ?? 0;

  return h(
    ProductionTaskExecuterCell,
    getExecuterSplitBindings(data.position),
    {
      default: () =>
        h(
          BaseFilter,
          {
            class: 'executive-table__equipment-filter',
            isSearch: true,
            isUseAnchor: true,
            title: '',
            dataTestid: `${props.dataTestid}-Row${data.position.id}-Equipment-Filter`,
            options:
              stateEquipment.optionsByTypeOperationId[typeOperationId] || [],
            onUnmountOpenOnce: (): void => {
              if (
                !stateEquipment.optionsByTypeOperationId[typeOperationId]
                  ?.length
              ) {
                void loadEquipmentForFilter(typeOperationId);
              }
            },
            onUnmountPagination: (): void => {
              void paginate(typeOperationId);
            },
            onChange: (id: string): void => {
              const equipment = getEquipmentById(id);

              if (!equipment) return;

              // Сохраняем ресурс той же доли, которую показывает строка.
              emit(
                'unmount-change-equipment',
                data.position.operationPositionId,
                equipment.id,
                data.position.assignmentId
              );
            }
          },
          {
            body: slotProps =>
              h('div', { class: 'executive-table__executer-wrapper' }, [
                data.position.responsibleEquipment
                  ? h(
                      'div',
                      {
                        class: 'executive-table__executer link',
                        onClick: (): void => {
                          // Открываем задания оборудования в новой вкладке.
                          const route = router.resolve({
                            name: 'task-by-equipment',
                            params: {
                              taskId: 'null',
                              equipmentId: data.position.responsibleEquipment.id
                            }
                          });

                          openInNewTab(route.fullPath);
                        }
                      },
                      data.position.responsibleEquipment.name
                    )
                  : null,
                h(
                  Button,
                  {
                    class: 'executive-table__executer-button',
                    size: SizesEnum.little,
                    type: ButtonTypeEnum.secondary,
                    onClick: slotProps.closeOpenList
                  },
                  () =>
                    data.position.responsibleEquipment
                      ? h(Icon, {
                          name: IconNameEnum.reset,
                          width: 16,
                          height: 16
                        })
                      : 'Выбрать'
                )
              ])
          }
        )
    }
  );
};

const visibleItems = computed<ITableSortItem<tablesEnumConfig>[]>(() => {
  const visibleItems: ITableSortItem<tablesEnumConfig>[] = [];

  const marksRender = (data: {
    position: IExecutiveContentItem;
    pIdx: number;
  }): VNodeChild =>
    h(
      TableTd,
      {
        colspan: markCountColumn.value,
        class: 'executive-table__td center p-0',
        dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks`
      },

      {
        default: () =>
          data.position.marks.length
            ? h(
                'div',
                {
                  class: 'marks',
                  dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div`
                },
                data.position.marks.map((mark, idx) => {
                  // Ячейки отметки идут в том же порядке, что и th во второй строке.
                  const marksCell = markColumnItems.value.map(column =>
                    renderMarkCell(column.key, data, mark)
                  );

                  return h(
                    'div',
                    {
                      dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div-Mark${mark.id}`,
                      key: idx,
                      onClick: () => handleClickMark(data.position, mark)
                    },
                    marksCell
                  );
                })
              )
            : h(
                'div',
                {
                  class: 'marks',
                  dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div`
                },
                h(
                  'div',
                  {
                    dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdMarks-Div-MarkEmpty`,
                    key: data.pIdx
                  },
                  (() => {
                    // Пустая отметка повторяет порядок заголовков отметки.
                    const marksCell = markColumnItems.value.map(column =>
                      renderMarkCell(column.key, data)
                    );

                    return marksCell;
                  })()
                )
              )
      }
    );

  for (const item of visibleColumns.value) {
    switch (item) {
      case tablesEnumConfig.responsibleEquipment:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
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
        {
          visibleItems.push({
            key: item,
            headerLabel: data =>
              renderExecutiveContentHeader(
                data,
                'Исполнитель',
                'ExecutiveTable-Th-ResponsibleUser',
                false
              ),
            width: 140,
            dataTestId: 'ExecutiveTable-Th-ResponsibleUser',
            render: (data: { position: IExecutiveContentItem }) =>
              h(
                ProductionTaskExecuterCell,
                getExecuterSplitBindings(data.position),
                {
                  default: () =>
                    h(
                      BaseFilter,
                      {
                        class: 'executive-table__equipment-filter',
                        isSearch: true,
                        isUseAnchor: true,
                        dataTestid: `${props.dataTestid}-Main-Info-Executer-Filter`,
                        title: '',
                        options:
                          stateUsers.optionsByTypeOperationId[
                            data.position.currentOperation.typeOperationId
                          ] || [],
                        onChange: (id: string) =>
                          unmountChangeUser(
                            id,
                            data.position.operationPositionId,
                            data.position.assignmentId
                          ),
                        onUnmountOpenOnce: () =>
                          handleLoadOptionsUsers(
                            data.position.currentOperation.typeOperationId
                          )
                      },
                      {
                        body: slotBodyProps =>
                          data.position?.responsibleUser?.login
                            ? h(
                                'div',
                                {
                                  class: 'executive-table__executer-wrapper',
                                  'data-testid': `${props.dataTestid}-Main-Info-Executer-Filter-Wrapper`
                                },
                                [
                                  withDirectives(
                                    h(
                                      'div',
                                      {
                                        class: 'executive-table__executer link',
                                        'data-testid': `${props.dataTestid}-Main-Info-Executer-Filter-Executer`,
                                        onClick: () =>
                                          handleClickOnUser(
                                            data.position.responsibleUser?.id
                                          )
                                      },
                                      data.position.responsibleUser?.login
                                    ),
                                    [
                                      [
                                        vPermissionDisabled,
                                        EMPLOYEES_VIEW_PERMISSION
                                      ]
                                    ]
                                  ),
                                  h(
                                    Button,
                                    {
                                      class: 'executive-table__executer-button',
                                      size: SizesEnum.little,
                                      type: ButtonTypeEnum.secondary,
                                      'data-testid': `${props.dataTestid}-Main-Info-Executer-Filter-Reset`,
                                      onClick: () => {
                                        slotBodyProps.closeOpenList();
                                      }
                                    },
                                    () =>
                                      h(Icon, {
                                        class: 'executive-table__executer-icon',
                                        height: 16,
                                        name: IconNameEnum.reset,
                                        width: 16,
                                        'data-testid': `${props.dataTestid}-Main-Info-Executer-Filter-Reset-Icon`
                                      })
                                  )
                                ]
                              )
                            : h(
                                'div',
                                {
                                  class: 'executive-table__executer-empty',
                                  'data-testid': `${props.dataTestid}-Main-Info-Executer-Filter-Empty`
                                },
                                h(Button, {
                                  class: 'executive-table__executer-button',
                                  size: SizesEnum.little,
                                  type: ButtonTypeEnum.secondary,
                                  'data-testid': `${props.dataTestid}-Main-Info-Executer-Filter-Empty-Button`,
                                  onClick: () => {
                                    slotBodyProps.closeOpenList();
                                  }
                                })
                              )
                      }
                    )
                }
              )
          });
        }
        break;

      case tablesEnumConfig.image:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Изображение',
              'ExecutiveTable-Th-Image',
              false
            ),
          width: 95,
          dataTestId: 'ExecutiveTable-Th-Image',
          render: (data: { position: IExecutiveContentItem; pIdx: number }) =>
            h(TableTd, null, {
              default: () =>
                h(TableImage, {
                  class: 'executive-table__table-image',
                  avaAlt: data.position.name,
                  avaPath: data.position.image,
                  dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-TdImage-TableImage`,
                  scrolledElement: tableRef?.value?.scrollWrapperRef?.slotRef
                })
            })
        });
        break;

      case tablesEnumConfig.name:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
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

      case tablesEnumConfig.deficitChildCreateTime:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Время изг. дефицитных Д/СБ',
              'ExecutiveTable-Th-Time'
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-Time',
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              {
                default: () => getTimeFromMinute(+data.position.fabricationTime)
              }
            )
        });
        break;

      case tablesEnumConfig.entityCalculatedCreateTimeColumn:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderSortableExecutiveContentHeader(
              data,
              'Требуемое время готовности',
              'ExecutiveTable-Th-EntityCalculatedCreateTime',
              ProductionTaskResourceSortField.entityCalculatedCreateTime,
              false
            ),
          width: 95,
          dataTestId: 'ExecutiveTable-Th-EntityCalculatedCreateTime',
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'executive-table__td center'
              },
              {
                default: () =>
                  data.position.entityCalculatedCreateTime
                    ? getLocalDateAndTime(
                        data.position.entityCalculatedCreateTime,
                        true
                      )
                    : '-'
              }
            )
        });
        break;

      case tablesEnumConfig.startTime:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderSortableExecutiveContentHeader(
              data,
              'Начало работ по операции',
              'ExecutiveTable-Th-StartTime',
              ProductionTaskResourceSortField.startTime,
              false
            ),
          width: 100,
          dataTestId: 'ExecutiveTable-Th-StartTime',
          render: (data: { position: IExecutiveContentItem }): VNodeChild => {
            // Проверяем исходную дату и окончание предыдущей операции этого ПЗ.
            const alert = getOperationStartAlert(
              data.position.startTimeValue,
              data.position.prevOperation?.dateExecute
            );

            return h(
              TableTd,
              {
                class: [
                  'executive-table__td center',
                  alert.className,
                  {
                    'operation-path-work-start--employee': data.position.isCnc
                  },
                  'operation-path-work-start',
                  getOperationPathWorkStartBorderClass(
                    data.position.workStartCalcType,
                    data.position.isManualStartTime,
                    data.position.isManualQueuePosition
                  )
                ]
              },
              () => [
                data.position.startTime,
                alert.tooltip
                  ? h(TableTimeAttentionIcon, {
                      class: 'executive-table__icon_time',
                      tooltip: alert.tooltip
                    })
                  : '',
                renderStartTimeControl(data.position)
              ]
            );
          }
        });
        break;

      case tablesEnumConfig.calculatedCreateTime:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Дата требуемой готовности на операцию',
              'ExecutiveTable-Th-RequiredTime'
            ),
          width: 90,
          dataTestId: 'ExecutiveTable-Th-RequiredTime',
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'executive-table__td center'
              },
              {
                default: () =>
                  getLocalDateAndTime(data.position.calculatedTime, true)
              }
            )
        });
        break;

      case tablesEnumConfig.calculateNeedsTime:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Расчётная дата изготовления на операцию',
              'ExecutiveTable-Th-CalculatedDate'
            ),
          width: 90,
          dataTestId: 'ExecutiveTable-Th-CalculatedDate',
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: [
                  'executive-table__td center',
                  {
                    color_red:
                      getAlertIsNotExistMainTime(data.position.operationArr) ||
                      getAlertDateClass(
                        data.position.requiredTime,
                        data.position.calculatedTime
                      )
                  }
                ]
              },
              {
                default: () => [
                  getLocalDateAndTime(data.position.requiredTime, true),
                  getAlertDateClass(
                    data.position.requiredTime,
                    data.position.calculatedTime
                  )
                    ? h(TableTimeAttentionIcon, {
                        class: 'executive-table__icon_time',
                        tooltip: getDateTooltip([
                          [
                            getAlertDateClass(
                              data.position.requiredTime,
                              data.position.calculatedTime
                            ),
                            DateAlertMessage.latePlaned
                          ]
                        ])
                      })
                    : '',
                  getAlertIsNotExistMainTime(data.position.operationArr)
                    ? h(TableIsNotExistTimeIcon, {
                        class:
                          'executive-table__icon executive-table__icon_not-exist'
                      })
                    : ''
                ]
              }
            )
        });
        break;

      case tablesEnumConfig.workStartReadinessDelay:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Просрочка готовности начала работ, чч:мм',
              'ExecutiveTable-Th-WorkStartReadinessDelay',
              false
            ),
          width: 110,
          dataTestId: 'ExecutiveTable-Th-WorkStartReadinessDelay',
          render: (data: { position: IExecutiveContentItem }) =>
            renderDelayCell(data.position, 'workStartReadinessDelay')
        });
        break;

      case tablesEnumConfig.calculatedStartTimeDelay:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderSortableExecutiveContentHeader(
              data,
              'Просрочка расчетного начала работ, чч:мм',
              'ExecutiveTable-Th-CalculatedStartTimeDelay',
              ProductionPlanSortField.calculatedStartTimeDelay
            ),
          width: 110,
          dataTestId: 'ExecutiveTable-Th-CalculatedStartTimeDelay',
          render: (data: { position: IExecutiveContentItem }) =>
            renderDelayCell(data.position, 'calculatedStartTimeDelay')
        });
        break;

      case tablesEnumConfig.productionDelay:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderSortableExecutiveContentHeader(
              data,
              'Просрочка изготовления, чч:мм',
              'ExecutiveTable-Th-ProductionDelay',
              ProductionPlanSortField.productionDelay,
              false
            ),
          width: 100,
          dataTestId: 'ExecutiveTable-Th-ProductionDelay',
          render: (data: { position: IExecutiveContentItem }) =>
            renderDelayCell(data.position, 'productionDelay')
        });
        break;

      case tablesEnumConfig.deltaTime:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Дельта по времени',
              'ExecutiveTable-Th-DeltaTime',
              false
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-DeltaTime',
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              {
                default: () =>
                  getTimeHoursFromMinutes(+data.position?.deltaTime)
              }
            )
        });
        break;

      case tablesEnumConfig.orderedByProduction:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Кол-во заказанное по ПЗ',
              'ExecutiveTable-Th-CountByProductionTask',
              false
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-CountByProductionTask',
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              { default: () => data.position?.countByProductionTask || '-' }
            )
        });
        break;

      case tablesEnumConfig.remainingByProductionTask:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Осталось сделать',
              'ExecutiveTable-Th-Remaining',
              false
            ),
          width: 100,
          dataTestId: 'ExecutiveTable-Th-Remaining',
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              { default: () => data.position.remaining }
            )
        });
        break;

      case tablesEnumConfig.timeToProduction:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Время на изготовление чч:мм',
              'ExecutiveTable-Th-TimeToPrepare'
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-TimeToPrepare',
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              { default: () => getTimeFromMinute(data.position.createTimeMax) }
            )
        });
        break;

      case tablesEnumConfig.number:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              '№',
              'ExecutiveTable-Th-Number',
              false
            ),
          width: 40,
          dataTestId: 'ExecutiveTable-Th-Number',
          render: (data: { pIdx: number }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              { default: () => data.pIdx + 1 }
            )
        });
        break;

      case tablesEnumConfig.productionTaskId:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              '№ ПЗ',
              'ExecutiveTable-Th-NumberPT',
              false
            ),
          width: 50,
          dataTestId: 'ExecutiveTable-Th-NumberPT',
          render: (data: { position: IExecutiveContentItem }) =>
            h(TableTd, null, {
              default: () => [
                '№ ',
                h(ProductionTaskNumber, {
                  productionTaskId: data.position.productionTaskId
                }),
                ` ${data.position.numberTask}`
              ]
            })
        });
        break;

      case tablesEnumConfig.productionTaskDueDate:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Дата выполнения',
              'ExecutiveTable-Th-DateExecute',
              false
            ),
          width: 90,
          dataTestId: 'ExecutiveTable-Th-DateExecute',
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: 'center'
              },
              { default: () => data.position.dateExecution }
            )
        });
        break;

      case tablesEnumConfig.description:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Описание',
              'ExecutiveTable-Th-Description',
              false
            ),
          width: 120,
          dataTestId: 'ExecutiveTable-Th-Description',
          render: (data: { position: IExecutiveContentItem }) =>
            h(TableTd, null, {
              default: () =>
                h(
                  'div',
                  {
                    class: 'executive-table__description',
                    title: data.position.productionTaskDescription
                  },
                  data.position.productionTaskDescription
                )
            })
        });
        break;

      case tablesEnumConfig.designation:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Обозначение',
              'ExecutiveTable-Th-Designation',
              false
            ),
          width: 140,
          dataTestId: 'ExecutiveTable-Th-Designation',
          render: (data: { position: IExecutiveContentItem }) =>
            h(
              TableTd,
              {
                class: {
                  // Красим только строки, где источник данных передал mainShipment.
                  color_red:
                    data.position.mainShipment !== undefined &&
                    !data.position.mainShipment
                }
              },
              { default: () => data.position.designation }
            )
        });
        break;

      case tablesEnumConfig.entityType:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Тип',
              'ExecutiveTable-Th-Type',
              false
            ),
          width: 55,
          dataTestId: 'ExecutiveTable-Th-Type',
          render: (data: { position: IExecutiveContentItem }) =>
            h(TableTd, null, {
              default: () =>
                h(
                  'div',
                  {
                    class: 'executive-table__wrapper'
                  },
                  h(Badges, {
                    class: 'executive-table__badges',
                    type: BadgesTypeEnum.contrastBlue,
                    disabled: true,
                    text: data.position.typeLabel
                  })
                )
            })
        });
        break;

      case tablesEnumConfig.createMarkLabel:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Создать отметку',
              'ExecutiveTable-Th-Mark',
              false
            ),
          width: 71,
          dataTestId: 'ExecutiveTable-Th-Mark',
          render: (data: { position: IExecutiveContentItem }) =>
            h(TableTd, null, {
              default: () =>
                h(
                  'div',
                  {
                    class: 'executive-table__wrapper'
                  },
                  h(
                    Button,
                    {
                      class: 'executive-table__button',
                      type: ButtonTypeEnum.secondary,
                      onClick: () => handleClickCreateMark(data.position)
                    },
                    {
                      default: () =>
                        h(Icon, {
                          class: 'executive-table__icon',
                          height: 16,
                          name: IconNameEnum.openDocument,
                          width: 16
                        })
                    }
                  )
                )
            })
        });
        break;

      case tablesEnumConfig.prevOperation:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Предыдущая операция',
              'ExecutiveTable-Th-PrevOperation',
              false
            ),
          width: 162,
          dataTestId: 'ExecutiveTable-Th-PrevOperation',
          render: (data: { position: IExecutiveContentItem; pIdx: number }) =>
            h(
              TableTdOperationExtension,
              {
                id: data.position?.prevOperation?.id,
                'data-tour-id': data.position?.prevOperation?.id
                  ? 'ExecutiveTable-PrevOperationCell'
                  : undefined,
                operationDelays: data.position.prevOperation?.operationDelays,
                class: 'executive-table__td executive-table__td-operation',
                count: data.position.prevOperation?.total,
                dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-PrevOperation`,
                dateExecute: data.position.prevOperation?.dateExecute,
                startTime: data.position.prevOperation?.startTime,
                nextStartTime: data.position.currentOperation?.startTime,
                executionTime: data?.position?.prevOperation?.executionTime,
                finishedCount: data.position.prevOperation?.complited,
                isCorrectDate: data?.position?.prevOperation?.isCorrectDate,
                mainTime: data?.position?.prevOperation?.mainTime,
                onUnmountClick: operationId =>
                  handleClickOnOperationCell(
                    operationId,
                    data.position.productionTaskId,
                    data.position.id,
                    StockOrderType.ass,
                    data.position.countByProductionTask
                  )
              },
              { default: () => data.position.prevOperation?.name }
            )
        });
        break;

      case tablesEnumConfig.currentOperation:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Текущая операция',
              'ExecutiveTable-Th-CurrentOperation',
              false
            ),
          width: 162,
          dataTestId: 'ExecutiveTable-Th-CurrentOperation',
          render: (data: { position: IExecutiveContentItem; pIdx: number }) =>
            h(
              TableTdOperationExtension,
              {
                id: data.position?.currentOperation?.id,
                'data-tour-id': data.position?.currentOperation?.id
                  ? 'ExecutiveTable-CurrentOperationCell'
                  : undefined,
                operationDelays:
                  data.position.currentOperation?.operationDelays,
                class: 'executive-table__td executive-table__td-operation',
                count: data.position.currentOperation?.total,
                dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-CurrentOperation`,
                dateExecute: data.position.currentOperation?.dateExecute,
                startTime: data.position.currentOperation?.startTime,
                prevDateExecute: data.position.prevOperation?.dateExecute,
                nextStartTime: data.position.nextOperation?.startTime,
                executionTime: data?.position?.currentOperation?.executionTime,
                finishedCount: data.position.currentOperation?.complited,
                isCorrectDate: data?.position?.currentOperation?.isCorrectDate,
                mainTime: data?.position?.currentOperation?.mainTime,
                onUnmountClick: operationId =>
                  handleClickOnOperationCell(
                    operationId,
                    data.position.productionTaskId,
                    data.position.id,
                    StockOrderType.ass,
                    data.position.countByProductionTask
                  )
              },
              { default: () => data.position.currentOperation?.name }
            )
        });
        break;

      case tablesEnumConfig.nextOperation:
        visibleItems.push({
          key: item,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Следующая операция',
              'ExecutiveTable-Th-NextOperation',
              false
            ),
          width: 162,
          dataTestId: 'ExecutiveTable-Th-NextOperation',
          render: (data: { position: IExecutiveContentItem; pIdx: number }) =>
            h(
              TableTdOperationExtension,
              {
                id: data.position?.nextOperation?.id,
                'data-tour-id': data.position?.nextOperation?.id
                  ? 'ExecutiveTable-NextOperationCell'
                  : undefined,
                operationDelays: data.position.nextOperation?.operationDelays,
                class: 'executive-table__td executive-table__td-operation',
                count: data.position.nextOperation?.total,
                dataTestid: `${props.dataTestid}-Tbody-Row${data.pIdx}-NextOperation`,
                dateExecute: data.position.nextOperation?.dateExecute,
                startTime: data.position.nextOperation?.startTime,
                prevDateExecute: data.position.currentOperation?.dateExecute,
                executionTime: data?.position?.nextOperation?.executionTime,
                finishedCount: data.position.nextOperation?.complited,
                isCorrectDate: data?.position?.nextOperation?.isCorrectDate,
                mainTime: data?.position?.nextOperation?.mainTime,
                onUnmountClick: operationId =>
                  handleClickOnOperationCell(
                    operationId,
                    data.position.productionTaskId,
                    data.position.id,
                    StockOrderType.ass,
                    data.position.countByProductionTask
                  )
              },
              { default: () => data.position.nextOperation?.name }
            )
        });
        break;

      case tablesEnumConfig.totalTimePerItem:
        visibleItems.push({
          key: item,
          width: 90,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Дата исполнения',
              'ExecutiveTable-Th-DateExecuteMark',
              false
            ),
          dataTestId: 'ExecutiveTable-Th-DateExecuteMark',
          render: marksRender
        });
        break;

      case tablesEnumConfig.totalTime:
        visibleItems.push({
          key: item,
          width: 80,
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Время чч:мм',
              'ExecutiveTable-Th-TimeExecuteMark',
              false
            ),
          dataTestId: 'ExecutiveTable-Th-TimeExecuteMark',
          render: marksRender
        });
        break;

      case tablesEnumConfig.totalRemainingTime:
        visibleItems.push({
          key: item,
          width: 80,
          dataTestId: 'ExecutiveTable-Th-CountComplitedMark',
          headerLabel: data =>
            renderExecutiveContentHeader(
              data,
              'Кол-во, собрано',
              'ExecutiveTable-Th-CountComplitedMark',
              false
            ),
          render: marksRender
        });
        break;
      default:
        break;
    }
  }

  return visibleItems;
});

const sortedColumnItems = computed(() =>
  props.sortArr && props.sortArr.length
    ? [...visibleItems.value].sort(
        (a, b) => props.sortArr.indexOf(a.key) - props.sortArr.indexOf(b.key)
      )
    : visibleItems.value
);

const markColumnItems = computed<ITableSortItem<tablesEnumConfig>[]>(() => {
  // Дочерние th отметки сортируются общим порядком колонок.
  return sortedColumnItems.value.filter(column => isMarkColumn(column.key));
});

const markGroupAnchorIndex = computed<number>(() => {
  // Групповой th должен стоять на позиции "Дата исполнения".
  const dateIndex = sortedColumnItems.value.findIndex(
    column => column.key === tablesEnumConfig.totalTimePerItem
  );

  if (dateIndex !== -1) return dateIndex;

  // Если дата скрыта, используем первую видимую колонку отметки как fallback.
  return sortedColumnItems.value.findIndex(column => isMarkColumn(column.key));
});

const markBodyColumnItem = computed<
  ITableSortItem<tablesEnumConfig> | undefined
>(() => {
  // Для тела берем колонку даты, чтобы позиция группы зависела от нее.
  const dateColumn = markColumnItems.value.find(
    column => column.key === tablesEnumConfig.totalTimePerItem
  );

  // Если дата скрыта, используем первую видимую колонку отметки.
  return dateColumn ?? markColumnItems.value[0];
});

const sortedHeaderItems = computed<ExecutiveHeaderItem[]>(() => {
  // Итоговый список первой строки заголовка содержит обычные th и один group-th.
  const items: ExecutiveHeaderItem[] = [];

  // Флаг не дает вставить group-th больше одного раза.
  let isMarkGroupInserted = false;

  sortedColumnItems.value.forEach((column, index) => {
    if (
      index === markGroupAnchorIndex.value &&
      markColumnItems.value.length > 0 &&
      !isMarkGroupInserted
    ) {
      // Вставляем "Отметки о выполнении" на позиции "Дата исполнения".
      items.push({ key: 'marks', type: 'marks' });
      isMarkGroupInserted = true;
    }

    if (!isMarkColumn(column.key)) {
      // Обычные колонки остаются самостоятельными th.
      items.push({
        column,
        key: column.key,
        type: 'column',
        dataTestid: column.dataTestId
      });
    }
  });

  if (markColumnItems.value.length > 0 && !isMarkGroupInserted) {
    // Fallback на случай некорректного anchor-индекса.
    items.push({ key: 'marks', type: 'marks' });
  }

  return items;
});

const sortedColgroupItems = computed<ITableSortItem<tablesEnumConfig>[]>(() => {
  // colgroup должен повторять фактический порядок th/td после группировки.
  const items: ITableSortItem<tablesEnumConfig>[] = [];

  // Флаг не дает вставить колонки отметок больше одного раза.
  let isMarkGroupInserted = false;

  sortedColumnItems.value.forEach((column, index) => {
    if (
      index === markGroupAnchorIndex.value &&
      markColumnItems.value.length > 0 &&
      !isMarkGroupInserted
    ) {
      // Все дочерние колонки отметок становятся рядом с anchor-колонкой даты.
      items.push(...markColumnItems.value);
      isMarkGroupInserted = true;
    }

    if (!isMarkColumn(column.key)) {
      // Обычные колонки сохраняют свой порядок.
      items.push(column);
    }
  });

  if (markColumnItems.value.length > 0 && !isMarkGroupInserted) {
    // Fallback на случай некорректного anchor-индекса.
    items.push(...markColumnItems.value);
  }

  return items;
});

const sortedColumnItemsBody = computed(() => {
  // Тело таблицы должно повторять позицию group-th отметок.
  const items: ITableSortItem<tablesEnumConfig>[] = [];

  // Флаг не дает вставить общую td отметок больше одного раза.
  let isMarkGroupInserted = false;

  sortedColumnItems.value.forEach((element, index) => {
    if (
      index === markGroupAnchorIndex.value &&
      markBodyColumnItem.value &&
      !isMarkGroupInserted
    ) {
      // Вставляем одну td, которая рендерит все видимые отметки.
      items.push(markBodyColumnItem.value);
      isMarkGroupInserted = true;
    }

    if (!isMarkColumn(element.key)) {
      // Обычные колонки рендерятся без группировки.
      items.push(element);
    }
  });

  if (markBodyColumnItem.value && !isMarkGroupInserted) {
    // Fallback на случай некорректного anchor-индекса.
    items.push(markBodyColumnItem.value);
  }

  return items;
});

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
 * Возвращает colspan для ячейки итоговой строки по колонке.
 * @param key - Ключ колонки таблицы.
 * @returns Количество колонок, которое занимает итоговая ячейка.
 */
const getResultColumnColspan = (key: tablesEnumConfig): number => {
  // Группа отметок в body занимает все видимые mark-колонки.
  if (isMarkColumn(key)) return markCountColumn.value;

  // Обычная колонка занимает одну ячейку.
  return 1;
};

/**
 * Возвращает итоговое значение для колонки.
 * @param key - Ключ колонки таблицы.
 * @returns Значение итога или null для пустой колонки.
 */
const getResultColumnValue = (
  key: tablesEnumConfig
): number | string | null => {
  // Итог по дефицитному времени отображается в своей колонке.
  if (key === tablesEnumConfig.deficitChildCreateTime) {
    return getTimeFromMinute(props.totalInfo?.deficitTime || 0);
  }

  // Итог заказанного количества отображается в своей колонке.
  if (key === tablesEnumConfig.orderedByProduction) {
    return props.totalInfo?.remainingForPt || 0;
  }

  // Итог оставшегося количества отображается в своей колонке.
  if (key === tablesEnumConfig.remainingByProductionTask) {
    return props.totalInfo?.remaining || 0;
  }

  // Итог времени на изготовление отображается в своей колонке.
  if (key === tablesEnumConfig.timeToProduction) {
    return getTimeFromMinute(props.totalInfo?.timeToPrepare || 0);
  }

  return null;
};

/**
 * Создает ячейку итоговой строки.
 * @param key - Ключ ячейки.
 * @param colspan - Количество объединенных колонок.
 * @param value - Отображаемое значение.
 * @param classes - Дополнительные классы ячейки.
 * @returns Описание ячейки итоговой строки.
 */
const createResultRowCell = (
  key: string,
  colspan: number,
  value: number | string = '',
  classes: string[] = []
): ExecutiveResultRowCell => {
  // Template рендерит только готовое описание ячейки.
  return {
    classes,
    colspan,
    key,
    value
  };
};

const resultRowCells = computed<ExecutiveResultRowCell[]>(() => {
  // Первые две технические колонки: drag и popover.
  const fixedColumnsCount = 2;

  // Итоговые ячейки строятся в том же порядке, что и body-колонки.
  const cells: ExecutiveResultRowCell[] = [];

  // Накапливаем пустые колонки, чтобы объединять их в один colspan.
  let pendingEmptyColspan = fixedColumnsCount;

  // Метка "Итого" должна появиться в первом пустом блоке до значения.
  let isLabelRendered = false;

  sortedColumnItemsBody.value.forEach(column => {
    // Значение есть только у колонок с итогами.
    const value = getResultColumnValue(column.key);

    // Colspan учитывает сгруппированные mark-колонки.
    const colspan = getResultColumnColspan(column.key);

    if (value === null) {
      // Пустые колонки объединяются до ближайшего итогового значения.
      pendingEmptyColspan += colspan;

      return;
    }

    if (pendingEmptyColspan > 0) {
      // Перед первым значением выводим подпись "Итого".
      cells.push(
        createResultRowCell(
          `summary-${cells.length}`,
          pendingEmptyColspan,
          isLabelRendered ? '' : 'Итого:',
          isLabelRendered ? [] : ['executive-table__td_bold']
        )
      );

      // После вывода пустого блока начинаем новый накопитель.
      pendingEmptyColspan = 0;
      isLabelRendered = true;
    }

    // Значение итога ставится под свою отсортированную колонку.
    cells.push(
      createResultRowCell(`value-${column.key}`, colspan, value, ['center'])
    );
  });

  if (pendingEmptyColspan > 0) {
    // Хвостовые пустые колонки закрывают строку до полного числа столбцов.
    cells.push(
      createResultRowCell(
        `tail-${cells.length}`,
        pendingEmptyColspan,
        isLabelRendered ? '' : 'Итого:',
        isLabelRendered ? [] : ['executive-table__td_bold']
      )
    );
  }

  return cells;
});

/** Передаёт перенос одной строки в локальную очередь выбранного исполнителя. */
const handleChangeOrder = (val: IResourceQueueOrderChange): void => {
  if (props.queueBusy || val.moved.oldIndex === val.moved.newIndex) {
    pendingDisplayRows.value = null;
    return;
  }
  const drop = nearestDrop.value;
  const targetRow =
    drop?.sourceKey === val.moved.element.key
      ? previousDisplayRows.find(row => row.key === drop.targetKey)
      : previousDisplayRows[val.moved.newIndex];

  if (props.resourceQueueEnabled) {
    if (
      !targetRow ||
      !canMoveQueueRow(val.moved.element) ||
      (!canMoveQueueRow(targetRow) &&
        !(targetRow.kind === 'production' && targetRow.position.isCnc))
    ) {
      pendingDisplayRows.value = null;
      return;
    }
    const externalTarget =
      targetRow.kind === 'production' && targetRow.position.isCnc;
    emit('resource-queue-move', {
      source: queueRowRef(val.moved.element),
      target: queueRowRef(targetRow),
      externalTarget,
      windowTarget: externalTarget
        ? undefined
        : getQueueWindowTarget(
            displayRows.value,
            queueRowRef(val.moved.element),
            queueRowRef,
            row =>
              row.kind === 'production' &&
              Boolean(row.position.isCnc && row.position.startTimeValue)
          ),
      relativeTarget:
        targetRow.kind === 'production'
          ? targetRow.position.workStartCalcType !==
              WorkStartCalcType.automatic ||
            targetRow.position.isManualStartTime
          : !targetRow.row.isAutomaticStartTime ||
            targetRow.row.isManualStartTime,
      placement:
        drop?.sourceKey === val.moved.element.key
          ? drop.placement
          : val.moved.oldIndex < val.moved.newIndex
            ? 'after'
            : 'before',
      order: displayRows.value.map(queueRowRef)
    });
    return;
  }

  // Внешняя задача не может стать источником или целью производственной очереди.
  if (
    val.moved.element.kind !== 'production' ||
    targetRow?.kind !== 'production'
  )
    return;

  const target = targetRow.position;
  const source = val.moved.element.position;

  if (source.productionTaskId !== target.productionTaskId) {
    emit('reorder-production-tasks', {
      sourceProductionTaskId: source.productionTaskId,
      targetProductionTaskId: target.productionTaskId,
      placement: val.moved.oldIndex < val.moved.newIndex ? 'after' : 'before'
    });
    return;
  }

  emit(
    'unmount-changed-idx',
    source.operationPositionId,
    target.idxByCurrentUser
  );
};

/** Передаёт выбранную долю вместе с новым сотрудником. */
const unmountChangeUser = (
  userId: string,
  operationPositionId: number,
  assignmentId?: number | null
): void => {
  const user = getUserById(userId);

  if (!user) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }

  emit(
    'unmount-change-executer',
    operationPositionId,
    +user.id,
    user.login,
    assignmentId
  );
};

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.isShowMetalloworkingOperationModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowOperationByPtModal = false;
  state.isShowMarkModal = false;
  state.isShowOrdersModal = false;
  state.isShowUserModal = false;
  state.isShowEquipmentModal = false;
  state.isShowPTByParentModal = false;
  state.selectedMarkItem = null;
  state.selectedMarkId = null;
  state.selectedId = null;
  state.selectedType = null;
};

const init = (): void => {
  pendingDisplayRows.value = null;
  loadUsersForFilter();
  state.positions = JSON.parse(JSON.stringify(props.positions));

  state.oldPositions = JSON.parse(JSON.stringify(props.positions));
};

watch(
  () => props.positions,
  () => {
    init();
  }
);

const handleClickName = (item: IExecutiveContentItem): void => {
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

const handleClickOperation = (item: IExecutiveContentItem): void => {
  state.selectedId = item.id;
  // Сохраняем контекст задания при открытии из таблицы пользователя.
  state.selectProductionTaskId = item.productionTaskId;
  if (item.productionOperationType === ProductionOperationType.metalworking) {
    state.isShowMetalloworkingOperationModal = true;
  }
  if (item.productionOperationType === ProductionOperationType.assembly) {
    state.isShowAssembleOperationModal = true;
  }
};

const handleClickOnOperationCell = (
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

const handleSearch = (value: string): void => {
  emit('unmount-search', value);
};

const handleClickCreateMark = (item: IExecutiveContentItem): void => {
  if (item.type !== IzdType.detal && item.currentOperation?.idx === 1) {
    showMessage('', 'Невозможно создать отметку для данной операции', 'w');
    return;
  }

  state.selectedMarkItem = item;
  state.isShowMarkModal = true;
};

/** Сообщает странице, что отметка может закрыть работу в очереди сотрудника. */
const handleSavedMark = (
  mark: Pick<ModelMarks, 'id' | 'kol' | 'brak'> | null,
  marksBeforeSave?: Pick<ModelMarks, 'id' | 'kol' | 'brak' | 'ban'>[]
): void => {
  const source = getQueueCompletionRef(
    state.selectedMarkItem,
    mark,
    marksBeforeSave
  );
  if (props.resourceQueueEnabled && source)
    emit('queue-operation-completed', source);
};

/** Передаёт закрытие из окна операций в общую очередь сотрудника. */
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

const handleClickMark = (
  item: IExecutiveContentItem,
  mark: IExecutiveMark
): void => {
  state.selectedMarkId = mark.id;
  handleClickCreateMark(item);
};

const handleLoadOptionsUsers = (typeOperationId: number): void => {
  if (
    !stateUsers.optionsByTypeOperationId?.[typeOperationId] ||
    stateUsers.optionsByTypeOperationId?.[typeOperationId]?.length === 0
  ) {
    loadUsersForFilter(typeOperationId);
  }
};

/**
 * Открывает страницу заданий выбранного исполнителя в новой вкладке.
 * @param id - Идентификатор назначенного сотрудника.
 */
const handleClickOnUser = (id: number): void => {
  // Используем общий список заданий сотрудника без ограничения по одному ПЗ.
  const route = router.resolve({
    name: 'task-by-user',
    params: { taskId: 'null', userId: id }
  });

  openInNewTab(route.fullPath);
};

/** Открывает родительские ПЗ только при разрешённом просмотре заданий. */
const openModalPTByParents = (item: IExecutiveContentItem): void => {
  // Защищаем обработчик дополнительно к disabled пункту меню.
  if (!permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION))
    return;
  state.selectedEntityId = item.entityId;
  state.selectedType = item.type;
  state.isShowPTByParentModal = true;
};

const openShipmentsModal = (item: IExecutiveContentItem): void => {
  state.selectedId = item.entityId;
  state.isShowOrdersModal = true;
  state.selectedType = item.type;
};

/** Выбор Excel повторяет фактический colgroup после настройки видимости и группировки. */
const excelColumnDefinitions = computed(() =>
  getVisibleExcelColumnDefinitions(
    ProductionTaskUserExcelExportColumnDefinitions,
    sortedColgroupItems.value.map(column => column.key)
  )
);

defineExpose({
  displayedQueueStart,
  excelColumnDefinitions,
  init,
  unmountCloseModal
});
</script>

<style scoped>
.executive-content {
  display: flex;
  flex-direction: column;
  gap: 15px;
  background-color: var(--surface-overlay);
  border-radius: 10px;
}

/* Inline-style заставляет VueDraggable повторно применить group во время переноса. */
.executive-table__body {
  display: contents;
}

.task-by-user__button {
  align-self: flex-end;
}

.executive-table__td-operation_complited {
  background-color: #e5ffe5;
}
.executive-table__td-operation_in-work {
  background-color: #fffbe6;
}

.executive-table__td-operation {
  min-height: 126px;
}

.center_block {
  gap: 6px;
  padding: 0;
}
.select-button,
.reset-button {
  display: inline-flex;
  align-items: center;
  min-height: 30px !important;
  padding: 6.5px 13px !important;
}

.reset-button {
  padding: 7px 8px !important;
}

.executive-table__head-row:nth-child(2) .executive-table__th:first-child {
  border-left: 0.5px solid var(--border-table);
}

th.executive-table__th {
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

button.executive-table__button {
  min-height: auto;
  display: flex;
  padding: 7px 8px;

  color: var(--text-brand);
}

.executive-table__td {
  position: relative;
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

.executive-content__date-execution-mark {
  width: 90px;
}

.executive-content__time-mark {
  width: 80px;
}

.executive-content__date-execution-mark:last-child {
  width: 89px;
}

.executive-content__time-mark:last-child,
.executive-content__complited-mark {
  width: 79px;
}

.executive-table:has(.executive-table__row_result)
  .table-yui-kit__body
  .executive-table__row:last-child
  .executive-table__td {
  /* border-bottom: 0.5px solid transparent; */
}

.executive-table__td_bold {
  font-weight: 700;
  font-size: 16px;
}

.executive-table__td_danger {
  color: var(--status-errorDark);
}

.executive-table__head-row-1 {
  height: 30px;
}

.executive-table__head-row-2 {
  height: 50px;
}

.executive-table__row_result {
  position: sticky;
  z-index: 1;
  bottom: 0;
  background-color: var(--surface-overlay);
}

.operation {
  padding: 17px 8px;
  text-align: center;

  & .executive-table__operation-count {
    font-weight: 700;
  }
}

.executive-table__td-operation.center {
  background-color: var(--button-neutral-color);
}

.executive-table__table-image {
  --width: 85px;
  --height: 76px;
}

.drag-handle {
  color: var(--border-table);
}

.drag-handle_active {
  color: var(--text-light-color);
}

.executive-table__wrapper {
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

.executive-table__executer-wrapper {
  display: flex;
  gap: 10px;
}

td.executive-table__td_name {
  overflow: hidden;
  position: relative;
}

td.executive-table__td_name :deep(.table-name-cell) {
  min-height: 100%;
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

.executive-table__row td.executive-table__td {
  /* border-bottom: 0.5px solid transparent; */
}
</style>
