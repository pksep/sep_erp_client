<template>
  <YTable
    ref="table"
    class="executive-table production-queue-drag-enabled production-queue-drag-compact"
    :column-count="dynamicCountColumn"
    @unmount-scroll="!isPaginationSuspended && $emit('unmount-scroll', $event)"
  >
    <template #colspan>
      <col class="no-print" style="width: 34px" />
      <!-- popover -->
      <col class="executive-table__col executive-table__col_popover" />

      <col
        v-for="column in sortedColgroupItems"
        :key="column.key"
        class="executive-table__col"
        :style="{ width: `${column.width}px` }"
      />
    </template>

    <template #head>
      <YHeadTableRow class="executive-table__head-row">
        <YTableTh
          class="no-print"
          data-tour-id="ExecutiveTable-Th-Drag"
          :rowspan="markCountColumn > 0 ? 2 : 1"
        />
        <YTableTh
          class="executive-table__th"
          data-tour-id="ExecutiveTable-Th-Popup"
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
            class="executive-table__th"
            rowspan="1"
            :class="{
              'selected-th': markColumnItems.some(column =>
                selectedColumns?.has(column.key)
              )
            }"
            :colspan="markCountColumn"
          >
            Отметки о выполнении
          </YTableTh>
        </template>
      </YHeadTableRow>

      <YHeadTableRow
        v-if="markCountColumn > 0"
        class="executive-table__head-row"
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
      <YSearch
        v-model="state.searchString"
        class="executive-table__search"
        data-tour-id="ExecutiveTable-Search"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body-group>
      <template v-if="isLoading">
        <YTableRow v-for="row in 20" :key="row" class="executive-table__row">
          <YTableTd class="no-print" />
          <!-- popover -->
          <YTableTd class="executive-table__td no-print">
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <YTableTd
            v-for="column in sortedColgroupItems"
            :key="column.key"
            class="executive-table__td no-print"
            :class="{
              'executive-table__td_operation': isOperationColumn(column.key)
            }"
          >
            <YSkeleton
              class="executive-table__skeleton"
              :class="{
                'executive-table__skeleton_image':
                  column.key === tablesEnumConfig.image,
                'executive-table__skeleton_operation': isOperationColumn(
                  column.key
                )
              }"
            />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <Draggable
          v-bind="productionQueueDragOptions"
          class="executive-table__body"
          handle=".drag-handle_active"
          tag="tbody"
          :disabled="operationQueue.busy.value"
          :item-key="operationRowKey"
          :model-value="queueRows"
          :move="
            event => canUseSortableMove() && canMoveBetweenOperations(event)
          "
          @change="moveOperationRow"
          @end="stopQueueDrag"
          @start="startQueueDrag"
          @unchoose="stopQueueDrag"
        >
          <template #item="{ element: position, index: pIdx }">
            <YTableRow
              class="executive-table__row production-queue-drag-compact-row"
              is-observed
              :data-assignment-id="position.assignmentId ?? 'primary'"
              :data-operation-position-id="position.operationPosId"
              :data-queue-row-key="operationRowKey(position)"
              :scrolled-element="tableRef?.scrollWrapperRef?.slotRef"
            >
              <template #default>
                <YTableTd
                  class="drag-handle no-print"
                  :class="{
                    'drag-handle_active':
                      canDragOperation(position) && !operationQueue.busy.value
                  }"
                >
                  <YIcon
                    v-if="canDragOperation(position)"
                    color="var(--text-light-color)"
                    name="move"
                  />
                </YTableTd>
                <!-- Popopover -->
                <YTableTd
                  class="executive-table__td center"
                  :data-testid="`${dataTestid}-Row${position.id}-Popover`"
                  @click.stop="togglePopover(position.operationPosId, $event)"
                >
                  <div
                    class="executive-table__wrapper"
                    :data-testid="`${dataTestid}-Row${position.id}-Popover-Wrapper`"
                  >
                    <ActionPopover
                      class="executive-table__popover"
                      :data-testid="`${dataTestid}-Row${position.id}-Popover-Wrapper`"
                      :is-show="
                        statePopover.popoverOpen[position.operationPosId]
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
                        togglePopover(position.operationPosId, $event)
                      "
                      @close="closePopover(position.operationPosId)"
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

              <template #skeleton>
                <YTableTd class="no-print" />
                <!-- popover -->
                <YTableTd class="executive-table__td no-print">
                  <YSkeleton class="executive-table__skeleton" />
                </YTableTd>

                <YTableTd
                  v-for="column in sortedColgroupItems"
                  :key="column.key"
                  class="executive-table__td no-print"
                  :class="{
                    'executive-table__td_operation': isOperationColumn(
                      column.key
                    )
                  }"
                >
                  <YSkeleton
                    class="executive-table__skeleton"
                    :class="{
                      'executive-table__skeleton_image':
                        column.key === tablesEnumConfig.image,
                      'executive-table__skeleton_operation': isOperationColumn(
                        column.key
                      )
                    }"
                  />
                </YTableTd>
              </template>
            </YTableRow>
          </template>
        </Draggable>
        <YTableRow v-if="isPaginating" class="executive-table__row">
          <YTableTd class="no-print" />
          <!-- popover -->
          <YTableTd class="executive-table__td no-print">
            <YSkeleton class="executive-table__skeleton" />
          </YTableTd>

          <YTableTd
            v-for="column in sortedColgroupItems"
            :key="column.key"
            class="executive-table__td no-print"
            :class="{
              'executive-table__td_operation': isOperationColumn(column.key)
            }"
          >
            <YSkeleton
              class="executive-table__skeleton"
              :class="{
                'executive-table__skeleton_image':
                  column.key === tablesEnumConfig.image,
                'executive-table__skeleton_operation': isOperationColumn(
                  column.key
                )
              }"
            />
          </YTableTd>
        </YTableRow>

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
      </template>

      <Teleport to="body">
        <ManualStartTimeModal
          use-work-calendar
          :initial-additional-hours="
            manualStartTimeModal.initialAdditionalHours
          "
          :is-manual-start-time="manualStartTimeModal.isManualStartTime"
          :open="manualStartTimeModal.isOpen"
          :start-time="manualStartTimeModal.startTime"
          @unmount-close="closeManualStartTimeModal"
          @unmount-submit="submitManualStartTime"
        />

        <ModalOneProductionTaskNew
          :id="decompositionModal.productionTaskId"
          :decomposition-only="!decompositionModal.operationSplitOnly"
          :initial-split-entity-id="decompositionModal.entityId"
          :initial-split-operation-position-id="
            decompositionModal.operationPositionId
          "
          :open="decompositionModal.isOpen"
          :operation-split-only="decompositionModal.operationSplitOnly"
          @unmount-close="closeDecompositionModal"
          @unmount-updated="handleSplitCompleted"
        />

        <ModalProduct
          :id="state.selectedId"
          :open="state.isShowProductModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedId"
          :open="state.isShowCbedModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.selectedId"
          :open="state.isShowOrdersModal"
          :type="state.selectedType"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedId"
          :open="state.isShowDetalModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPath
          :assemble-id="state.selectedId"
          :open="state.isShowOperationPathModal"
          :production-task-id="state.selectProductionTaskId"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :metaloworking-id="state.selectedId"
          :open="state.isShowOperationMetalloworkingModal"
          :production-task-id="state.selectProductionTaskId"
          @unmount-close="unmountCloseModal"
        />

        <ModalInformation
          :id="state.selectedId"
          :open="state.isShowEquipmentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalUserInfo
          :id="state.selectedId"
          :open="state.isShowUserModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMaterialInformation
          :id="state.selectedId"
          :open="state.isShowMaterialModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMark
          :id="
            state.selectedMarkItem?.metalloworkinId ||
            state?.selectedMarkItem?.assembleId
          "
          :open="state.isShowMarkModal"
          :operation-id="state.selectedMarkItem?.currentOperation?.id"
          :production-taks-id="state.selectedMarkItem?.id"
          :t-operation-id="
            state.selectedMarkItem?.currentOperation?.typeOperationId
          "
          :type-izd="
            state.selectedMarkItem?.type === IzdType.detal
              ? ProductionOperationType.metalworking
              : ProductionOperationType.assembly
          "
          @close="unmountCloseModal"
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
import type {
  ExecutiveTableSortItem,
  ExecutiveHeaderItem,
  ExecutiveResultRowCell,
  IExecutiveTableNewState
} from './interface/executive-table-new-render';
import {
  isProductionTaskCompletionColumn,
  productionTaskCompletionColumns as markColumns
} from '@/utils/production-task-completion-columns';
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import ManualStartTimeModal from './ManualStartTimeModal.vue';
import Draggable from 'vuedraggable';
import { useProductionQueueDrag } from './composables/use-production-queue-drag';
import { useResourceProductionQueue } from './composables/use-resource-production-queue';
import {
  applyResourceQueueOrder,
  getResourceQueueRefKey
} from './utils/resource-queue-order';
import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';
import type { ResourceQueueScope } from '@pksep/zod-shared';
import type { IProductionQueueDragMoveEvent } from './interface/production-queue-drag';
import type { IResourceQueueOrderChange } from './interface/resource-production-queue';
import ManualStartTimeCalendarIcon from './ManualStartTimeCalendarIcon.vue';
import WorkStartCalcTypeIcon from './WorkStartCalcTypeIcon.vue';
import { getOperationPathWorkStartBorderClass } from '@/utils/work-start-calc-filter';
import './operation-path-work-start.css';
import type { IManualStartTimeEditorState } from './interface/manual-start-time-modal';
import { getManualStartTimeEditorValue } from '@/utils/date/get-manual-start-time-editor-value';
import useProductionTask from '@/api/production-task';
import { isClientError } from '@pksep/reqi';
import { PRODUCTION_TASK_START_TIME_UPDATE_POLICY } from '@/utils/permissions/permission-policies';
import { usePermissionsStore } from '@/stores/permissions';
import { useRouter } from 'vue-router';
import { PRODUCTION_TASKS_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import {
  getVisibleExcelColumnDefinitions,
  openInNewTab,
  ProductionTaskAssemblyOperationExcelExportColumnDefinitions,
  ProductionTaskMetalOperationExcelExportColumnDefinitions
} from '@pksep/zod-shared';
import type { IOption } from '@/components/interface';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import {
  IExecutiveTableEmit,
  IExecutiveMark,
  IExecutiveTableItemNew,
  IExecutiveTableItemAbstact,
  IExecutiveTableNewProps
} from '@/components/ProductionTask/interface';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import useUsersFilter from '@/extensions/users/use-users-filter';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import ProductionTaskExecuterCell from './ProductionTaskExecuterCell.vue';
import type { IProductionTaskExecuterCellBindings } from './interface/executer-cell';
import { PARALLEL_ASSIGNMENTS_ENABLED } from '@/utils/production-task-parallel-assignments';
import TableImage from '@/UI/TableImage.vue';
import { getTimeFromMinute } from '@/utils/time';
import { showMessage } from '@/utils';
import {
  IzdType,
  ProductionPlanSortField,
  ProductionTaskResourceSortField,
  ProductionOperationType,
  productionTaskByOperationTableConfig,
  StockOrderType,
  WorkStartCalcType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  h,
  onMounted,
  nextTick,
  ref,
  reactive,
  useTemplateRef,
  type VNodeChild,
  withDirectives,
  watch
} from 'vue';
import vNumberColored from '@/utils/directives/v-number-colored';
import { useRoute } from 'vue-router';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { EMPLOYEES_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { getOperationStartAlert } from '@/utils/date/get-operation-date-alert';
import usePopover from '@/extensions/popover/use-popover';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import getAlertIsNotExistMainTime from '@/utils/operation/getAlertIsNotExistMainTime';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { DateAlertMessage } from '@/utils/enums';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import {
  ITableHeaderRenderData,
  ITableItemPopoverOption,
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
import TableZag from '@/components/Metalloworking/TableZag.vue';

const ModalMark = defineAsyncComponent(
  () => import('@/components/Sclad/ModalMark.vue')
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

const ModalMaterialInformation = defineAsyncComponent(
  () => import('@/components/Materials/ModalMaterialInformation.vue')
);

const ModalOperationPathMetaloworking = defineAsyncComponent(
  () =>
    import('@/components/Metalloworking/ModalOperationPathMetaloworking.vue')
);

const ModalOperationPath = defineAsyncComponent(
  () => import('@/components/Assembly/ModalOperationPath.vue')
);

const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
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

const ModalUserInfo = defineAsyncComponent(
  () => import('@/components/Users/ModalUserInfo.vue')
);

const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);

const permissionsStore = usePermissionsStore();
const router = useRouter();

defineOptions({
  name: 'ExecutiveTable'
});

const props = withDefaults(defineProps<IExecutiveTableNewProps>(), {
  dataTestid: 'ExecutiveTable',
  manageManualStartTime: false,
  searchValue: '',
  sortArr: () => productionTaskByOperationTableConfig
});
const emit = defineEmits<IExecutiveTableEmit>();

/** Выбирает оформление заглушек трёх колонок технологических операций. */
const isOperationColumn = (key: tablesEnumConfig): boolean => {
  // Те же колонки используют ячейки операций после появления строки на экране.
  return (
    key === tablesEnumConfig.prevOperation ||
    key === tablesEnumConfig.currentOperation ||
    key === tablesEnumConfig.nextOperation
  );
};

const { fetchSetOperationPositionStartTime } = useProductionTask();
const manualStartTimeModal = reactive<IManualStartTimeEditorState>({
  isOpen: false,
  operationPositionId: null,
  assignmentId: null,
  startTime: null,
  isManualStartTime: false
});

/** Разрешает ручное начало существующих позиций любого типа на целевой странице. */
const canManageManualStartTime = (
  position: IExecutiveTableItemNew
): boolean => {
  // Явное включение редактора защищает других потребителей общей таблицы.
  return Boolean(
    props.manageManualStartTime && !position.isCnc && position.operationPosId
  );
};

/** Открывает существующий редактор с датой предыдущей строки для ручного начала. */
const openManualStartTimeEditor = (position: IExecutiveTableItemNew): void => {
  // Календарь и пункт меню используют одинаковые ограничения доступа.
  if (
    !canManageManualStartTime(position) ||
    !permissionsStore.canRequirement(PRODUCTION_TASK_START_TIME_UPDATE_POLICY)
  )
    return;

  // Ищем долю в отображаемом порядке, а не по индексу техпроцесса.
  const positionIndex = state.positons.findIndex(
    item =>
      item.operationPosId === position.operationPosId &&
      (item.assignmentId ?? null) === (position.assignmentId ?? null)
  );
  manualStartTimeModal.startTime = getManualStartTimeEditorValue(
    position.startTimeValue,
    Boolean(position.isManualStartTime),
    state.positons[positionIndex - 1]?.calculatedCreateTime
  );
  manualStartTimeModal.operationPositionId = position.operationPosId;
  manualStartTimeModal.assignmentId = position.assignmentId ?? null;
  manualStartTimeModal.isManualStartTime = Boolean(position.isManualStartTime);
  manualStartTimeModal.initialAdditionalHours = position.initialAdditionalHours;
  manualStartTimeModal.isOpen = true;
};

/** Закрывает редактор без сохранения и очищает выбранную операцию. */
const closeManualStartTimeModal = (): void => {
  // Повторное открытие не должно использовать контекст предыдущей строки.
  manualStartTimeModal.isOpen = false;
  manualStartTimeModal.operationPositionId = null;
  manualStartTimeModal.assignmentId = null;
  manualStartTimeModal.startTime = null;
  manualStartTimeModal.isManualStartTime = false;
  manualStartTimeModal.initialAdditionalHours = undefined;
};

/** Сохраняет или сбрасывает ручное начало через общий endpoint с пересчётом очереди. */
const submitManualStartTime = async (
  time: Date | null,
  additionalMinutes?: number
): Promise<void> => {
  // Без выбранной позиции запрос нельзя связать с операцией.
  if (!manualStartTimeModal.operationPositionId) return;

  try {
    await fetchSetOperationPositionStartTime({
      operationPositionId: manualStartTimeModal.operationPositionId,
      ...(manualStartTimeModal.assignmentId
        ? { assignmentId: manualStartTimeModal.assignmentId }
        : {}),
      time,
      ...(additionalMinutes ? { additionalMinutes } : {})
    });

    // Страница перечитывает строки и загрузку ресурса своим штатным обработчиком.
    closeManualStartTimeModal();
    emit('unmount-updated');
  } catch (error) {
    // Ошибка сохранения оставляет форму открытой с выбранной пользователем датой.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

/** Возвращает пункт меню ручного начала с прежней политикой прав. */
const getManualStartTimeOptions = (
  position: IExecutiveTableItemNew
): ITableItemPopoverOption[] => {
  // Права и сохранение общие для всех типов расчёта.
  if (!canManageManualStartTime(position)) return [];

  return [
    {
      value: position.isManualStartTime
        ? 'Изменить или сбросить начало работ'
        : 'Изменить начало работ',
      permission: PRODUCTION_TASK_START_TIME_UPDATE_POLICY,
      function: (): void => {
        // Пункт меню и календарь открывают одну и ту же форму.
        openManualStartTimeEditor(position);
      }
    }
  ];
};

/** Рендерит существующие индикатор расчёта и кнопку календаря начала работ. */
const renderStartTimeControl = (
  position: IExecutiveTableItemNew
): VNodeChild => {
  const indicator = h(WorkStartCalcTypeIcon, {
    startTime: position.startTimeValue,
    calculatedStartTime: position.calculatedStartTimeValue,
    workStartCalcType: position.workStartCalcType,
    isManualStartTime: position.isManualStartTime,
    dataTestid: `${props.dataTestid}-Row${position.operationPosId}-WorkStartCalcType`
  });

  // Редактор доступен только для поддерживаемых сервером операций.
  if (!canManageManualStartTime(position)) return indicator;

  const canUpdate = permissionsStore.canRequirement(
    PRODUCTION_TASK_START_TIME_UPDATE_POLICY
  );
  const actionLabel = position.isManualStartTime
    ? 'Изменить или сбросить начало работ'
    : 'Изменить начало работ';

  return [
    indicator,
    h(
      YTooltip,
      {
        class: 'executive-table__start-time-tooltip',
        dataTestid: `${props.dataTestid}-Row${position.operationPosId}-EditStartTimeTooltip`,
        hint: canUpdate
          ? actionLabel
          : PRODUCTION_TASK_START_TIME_UPDATE_POLICY.reason,
        position: 'top-center',
        size: 'small'
      },
      {
        default: (): VNodeChild =>
          h(
            Button,
            {
              class: 'executive-table__start-time-button',
              dataTestid: `${props.dataTestid}-Row${position.operationPosId}-EditStartTime`,
              disabled: !canUpdate,
              size: SizesEnum.little,
              type: ButtonTypeEnum.ghost,
              'aria-label': actionLabel,
              onClick: (event: MouseEvent | KeyboardEvent): void => {
                // Календарь не должен запускать обработчики строки таблицы.
                event.stopPropagation();
                openManualStartTimeEditor(position);
              }
            },
            { default: (): VNodeChild => h(ManualStartTimeCalendarIcon) }
          )
      }
    )
  ];
};

const decompositionModal = reactive({
  operationPositionId: null as number | null,
  productionTaskId: null as number | null,
  entityId: null as number | null,
  isOpen: false,
  operationSplitOnly: false
});

/** Открывает штатный мастер, который проверяет остаток исходного ПЗ. */
const openDecompositionModal = (position: IExecutiveTableItemNew): void => {
  // Сохраняем ограничения и при программном открытии мастера.
  if (position.transferableQuantity <= 0) return;

  // Мастеру нужен id ass/metall, а не id операции или изделия справочника.
  const entityId = getOperationEntityId(position);
  if (!entityId) return;

  // Сохраняем выбранное ПЗ и сущность до асинхронной загрузки мастера.
  decompositionModal.operationSplitOnly = false;
  // Разделение ПЗ не использует контекст отдельной операции.
  decompositionModal.operationPositionId = null;
  decompositionModal.productionTaskId = position.id;
  decompositionModal.entityId = entityId;
  decompositionModal.isOpen = true;
};

/** Очищает выбранную сущность после отмены или завершения разделения. */
const closeDecompositionModal = (): void => {
  // Убираем предвыбор операции перед следующим открытием.
  decompositionModal.operationPositionId = null;
  // Закрываем сценарий перед сбросом идентификаторов.
  decompositionModal.isOpen = false;
  decompositionModal.productionTaskId = null;
  decompositionModal.entityId = null;
  decompositionModal.operationSplitOnly = false;
};

/** Открывает готовую форму разделения операции выбранной производственной сущности. */
const openOperationSplitModal = (position: IExecutiveTableItemNew): void => {
  // Сохраняем доступность и права прежнего сценария разделения операции.
  if (
    !PARALLEL_ASSIGNMENTS_ENABLED ||
    !permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION)
  )
    return;

  // Передаём id ass/metall; полные назначения загружает существующая карточка ПЗ.
  const entityId = getOperationEntityId(position);
  if (!entityId) return;

  decompositionModal.operationSplitOnly = true;
  // Выбираем операцию строки, а не первую операцию техпроцесса.
  decompositionModal.operationPositionId = position.operationPosId;
  decompositionModal.productionTaskId = position.id;
  decompositionModal.entityId = entityId;
  decompositionModal.isOpen = true;
};

/** Закрывает самостоятельную форму и запускает штатное обновление страницы. */
const handleSplitCompleted = (): void => {
  // Очищаем контекст, чтобы повторное открытие загрузило актуальное ПЗ.
  closeDecompositionModal();
  emit('unmount-updated');
};

/** Возвращает деление ПЗ в меню с прежним ограничением по доступному количеству. */
const getDecompositionOptions = (
  position: IExecutiveTableItemNew
): ITableItemPopoverOption[] => {
  // Права меню применяются штатным ActionPopover.
  return [
    {
      value: 'Разделить ПЗ',
      permission: PRODUCTION_TASKS_VIEW_PERMISSION,
      disabled: position.transferableQuantity <= 0,
      disabledReason: 'Нет доступного количества для разделения',
      function: (): void => {
        // Сохраняем проверку остатка также при программном вызове.
        if (position.transferableQuantity <= 0) return;

        closePopover(position.operationPosId);
        openDecompositionModal(position);
      }
    }
  ];
};

/** Настраивает плюс для деления операции независимо от переносимого в другое ПЗ количества. */
const getExecuterSplitBindings = (
  position: IExecutiveTableItemNew
): IProductionTaskExecuterCellBindings => {
  // Проверки активных операций и количеств выполняет готовая форма по актуальному ПЗ.
  const splitDisabledReason = !PARALLEL_ASSIGNMENTS_ENABLED
    ? 'Разделение операции ещё не доступно'
    : !permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION)
      ? PRODUCTION_TASKS_VIEW_PERMISSION.reason
      : '';

  return {
    splitLabel: 'Разделить операцию',
    splitDisabledReason,
    /** Открывает штатную форму только для доступного действия. */
    onSplit: (): void => {
      // Защищаем обработчик при программном вызове.
      if (splitDisabledReason) return;

      openOperationSplitModal(position);
    }
  };
};

const route = useRoute();

const tableStore = useTablesStore();
const { configTables } = storeToRefs(tableStore);

const { closePopover, togglePopover, state: statePopover } = usePopover();

// получаем текущий тип операции
const typeOperationId = route.query?.tOperationId;

// Инициализируем данные для фильтра по оборудованию
const {
  loadEquipmentForFilter,
  paginate,
  state: stateEquipment,
  getEquipmentById
} = useEquipemntesFilter(+typeOperationId, { includeAllEquipment: true });

const { loadUsersForFilter, state: stateUsers, getUserById } = useUsersFilter();

const { sortThColumns, startManualSort } = useExecutiveSorting();

const state = reactive<IExecutiveTableNewState>({
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowDetalModal: false,
  isShowMaterialModal: false,
  isShowOperationPathModal: false,
  isShowOperationMetalloworkingModal: false,
  isShowOrdersModal: false,
  isShowEquipmentModal: false,
  isShowOperationByPtModal: false,
  isShowUserModal: false,
  isShowPTByParentModal: false,
  selectedId: null,
  selectedType: null,
  positons: JSON.parse(JSON.stringify(props.items)),
  isShowMarkModal: false,
  selectedMarkItem: null,
  selectedEntityId: null,
  selecteEntityType: null,
  selectProductionTaskId: null,
  searchString: props.searchValue,
  sortThColumns
});

const markCountColumn = computed(() => {
  // Количество колонок отметок зависит только от видимых настроек таблицы.
  return markColumns.filter(item => visibleColumns.value.includes(item)).length;
});

const dynamicCountColumn = computed<number>(() => {
  // Учитываем колонки переноса и меню действий.
  let count = visibleColumns.value.length;

  count += 2;

  return count;
});

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table');

/** Назначенный сотрудник ведёт свою очередь, свободная деталь относится к станку. */
const scopeForOperation = (
  row: IExecutiveTableItemNew
): ResourceQueueScope => ({
  entityType: row.responsibleUser?.id
    ? StockOrderType.ass
    : StockOrderType.metall,
  resourceId:
    row.responsibleUser?.id ??
    (row.metalloworkinId && !row.assembleId
      ? row.responsibleEquipment?.id
      : 0) ??
    0
});

const operationScope = ref<ResourceQueueScope>({
  entityType: StockOrderType.ass,
  resourceId: 0
});
const operationQueue = useResourceProductionQueue(
  () => operationScope.value,
  async (): Promise<void> => {
    emit('unmount-updated');
  }
);
const {
  productionQueueDragOptions,
  isPaginationSuspended,
  canUseSortableMove,
  nearestDrop,
  startQueueDrag,
  stopQueueDrag
} = useProductionQueueDrag(
  () => tableRef.value?.scrollWrapperRef?.slotRef,
  () => props.manageManualStartTime,
  false,
  false,
  true,
  canDropOperationRow
);

/** Ближайшие места принадлежат только той же очереди ресурса, что и переносимая работа. */
function canDropOperationRow(sourceKey: string, targetKey: string): boolean {
  const source = dropOperationRowsByKey.value.get(sourceKey);
  const target = dropOperationRowsByKey.value.get(targetKey);

  return Boolean(
    !operationQueue.busy.value &&
      source &&
      target &&
      sameOperationQueue(source, target)
  );
}

/** Адресует конкретную долю операции. */
const operationRef = (row: IExecutiveTableItemNew): ResourceQueueRef => ({
  operationPositionId: row.operationPosId,
  assignmentId: row.assignmentId ?? null
});

/** Стабильный ключ сохраняет связь строки и задания после сортировки. */
const operationRowKey = (row: IExecutiveTableItemNew): string =>
  getResourceQueueRefKey(operationRef(row));

const queueRows = computed(() =>
  applyResourceQueueOrder(
    state.positons,
    operationQueue.order.value,
    operationRef
  )
);
const dropOperationRowsByKey = computed(
  () => new Map(queueRows.value.map(row => [operationRowKey(row), row]))
);

/** Перенос использует право изменения начала работ. */
const canDragOperation = (row: IExecutiveTableItemNew): boolean =>
  canManageManualStartTime(row) &&
  Boolean(scopeForOperation(row).resourceId) &&
  permissionsStore.canRequirement(PRODUCTION_TASK_START_TIME_UPDATE_POLICY);

/** Перестановка сохраняет назначение исполнителя и оборудования. */
const sameOperationQueue = (
  source: IExecutiveTableItemNew,
  target: IExecutiveTableItemNew
): boolean => {
  const from = scopeForOperation(source);
  const to = scopeForOperation(target);
  return (
    canDragOperation(source) &&
    canDragOperation(target) &&
    from.entityType === to.entityType &&
    from.resourceId === to.resourceId
  );
};

/** Разрешает вставку внутри одной очереди. */
const canMoveBetweenOperations = (
  event: IProductionQueueDragMoveEvent<IExecutiveTableItemNew>
): boolean =>
  Boolean(
    event.relatedContext.element &&
      sameOperationQueue(
        event.draggedContext.element,
        event.relatedContext.element
      )
  );

/** Передаёт подтверждённый перенос в штатную очередь ресурса. */
const moveOperationRow = async ({
  moved
}: IResourceQueueOrderChange<IExecutiveTableItemNew>): Promise<void> => {
  if (operationQueue.busy.value || moved.oldIndex === moved.newIndex) return;
  const source = moved.element;
  const rows = queueRows.value.slice();
  const drop = nearestDrop.value;
  const selectedDrop =
    drop?.sourceKey === operationRowKey(source) ? drop : null;
  const target = selectedDrop
    ? rows.find(row => operationRowKey(row) === selectedDrop.targetKey)
    : rows[moved.newIndex];
  if (!target || !sameOperationQueue(source, target)) return;
  rows.splice(moved.oldIndex, 1);
  rows.splice(moved.newIndex, 0, source);
  operationScope.value = scopeForOperation(source);
  await nextTick();
  try {
    await operationQueue.drag({
      source: operationRef(source),
      target: operationRef(target),
      placement:
        selectedDrop?.placement ??
        (moved.oldIndex < moved.newIndex ? 'after' : 'before'),
      relativeTarget:
        target.workStartCalcType !== WorkStartCalcType.automatic ||
        target.isManualStartTime,
      order: rows.map(operationRef)
    });
  } catch (error) {
    showMessage(
      '',
      error instanceof Error ? error.message : 'Не удалось переместить работу',
      'e'
    );
  }
};

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.isShowOperationMetalloworkingModal = false;
  state.isShowOperationPathModal = false;
  state.isShowEquipmentModal = false;
  state.isShowOperationByPtModal = false;
  state.isShowPTByParentModal = false;
  state.isShowUserModal = false;
  state.isShowMarkModal = false;
  state.isShowOrdersModal = false;
  state.isShowMaterialModal = false;
  state.selectedId = null;
  state.selectedType = null;
};

const visibleColumns = computed<tablesEnumConfig[]>(() => {
  const savedColumns = configTables.value?.production_task_by_operation;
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

  // Сохранённые настройки не возвращают колонки, исключённые текущей страницей.
  const visibleSavedColumns = savedColumns
    .filter(item => item.isShow && defaultColumns.includes(item.columnName))
    .map(item => item.columnName as tablesEnumConfig);

  // Старый пользовательский порядок не трогаем, новые поля добавляем в конец.
  // Исключаем историю отметок также из сохранённых настроек.
  return [...visibleSavedColumns, ...missedDefaultColumns].filter(
    column => !isProductionTaskCompletionColumn(column)
  );
});

const handleClickOnMaterial = (item: IExecutiveTableItemNew): void => {
  if (item.material && item.material.id) {
    state.selectedId = item.material.id;
    state.isShowMaterialModal = true;
  }
};

/**
 * Рендерит ячейку просрочки с цветовой индикацией числа.
 * @param position - Строка таблицы.
 * @param field - Поле просрочки.
 * @returns VNode ячейки просрочки.
 */
const renderDelayCell = (
  position: IExecutiveTableItemNew,
  field:
    | 'workStartReadinessDelay'
    | 'calculatedStartTimeDelay'
    | 'productionDelay'
): VNodeChild => {
  // Маппер заранее форматирует минуты в строку чч:мм или прочерк.
  const value = position[field] ?? '-';

  // Цветовая индикация совпадает с существующими колонками просрочки.
  return withDirectives(
    h(TableTd, { class: 'executive-table__td center' }, () => value),
    [[vNumberColored, value, undefined, { isPositive: true }]]
  );
};

/**
 * Проверяет, относится ли колонка к группе отметок о выполнении.
 * @param key - Ключ колонки таблицы.
 * @returns true, если колонка является частью группы отметок.
 */
const isMarkColumn = (key: tablesEnumConfig): boolean => {
  // Группа отметок рендерится одной td в body и несколькими th во второй строке head.
  return markColumns.includes(key);
};

/**
 * Рендерит текст заголовка с подсказкой полного названия колонки.
 * @param label - Полное название колонки.
 * @param dataTestId - Идентификатор заголовка для тестов.
 * @param withTooltip - Нужно ли оборачивать текст в tooltip.
 * @returns VNode текста заголовка или обычный текст.
 */
const renderExecutiveHeaderLabel = (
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
const renderExecutiveHeader = (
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
      class: [
        'executive-table__th',
        {
          'no-print': data.key === tablesEnumConfig.createMarkLabel,
          'selected-th': data.selected
        }
      ],
      'data-testid': dataTestId,
      'data-tour-id': dataTestId,
      rowspan: isMarkHeader ? undefined : markCountColumn.value > 0 ? 2 : 1
    },
    {
      default: () => renderExecutiveHeaderLabel(label, dataTestId, withTooltip)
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
const renderSortableExecutiveHeader = (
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
      class: [
        'executive-table__th',
        {
          'no-print': data.key === tablesEnumConfig.createMarkLabel,
          'selected-th': data.selected
        }
      ],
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
      default: () => renderExecutiveHeaderLabel(label, dataTestId, withTooltip)
    }
  );
};

/**
 * Возвращает css-класс для ячейки отметки.
 * @param key - Ключ колонки отметки.
 * @returns Css-класс внутренней ячейки отметки.
 */
const getMarkCellClass = (key: tablesEnumConfig): string => {
  // Дата исполнения имеет собственную ширину.
  if (key === tablesEnumConfig.totalTimePerItem) {
    return 'executive-table__cell_date-finished';
  }

  // Время выполнения имеет собственную ширину.
  if (key === tablesEnumConfig.totalTime) return 'executive-table__cell_time';

  return 'executive-table__cell_count-finished';
};

/**
 * Возвращает значение для ячейки отметки.
 * @param key - Ключ колонки отметки.
 * @param mark - Отметка о выполнении.
 * @returns Текст ячейки или прочерк для пустой отметки.
 */
const getMarkCellValue = (
  key: tablesEnumConfig,
  mark?: IExecutiveMark
): string | number => {
  // Если отметки нет, показываем пустое значение как в старой разметке.
  if (!mark) return '-';

  // Дата исполнения берется из отметки.
  if (key === tablesEnumConfig.totalTimePerItem) return mark.dateExecution;

  // Время выполнения берется из отметки.
  if (key === tablesEnumConfig.totalTime) return mark.timeExecution;

  return mark.countComplited;
};

/**
 * Рендерит одну внутреннюю ячейку отметки.
 * @param key - Ключ колонки отметки.
 * @param mark - Отметка о выполнении.
 * @returns VNode внутренней ячейки отметки.
 */
const renderMarkCell = (
  key: tablesEnumConfig,
  mark?: IExecutiveMark
): VNodeChild => {
  return h(
    'div',
    {
      // Класс executive-table__cell отвечает за сетку внутри общей td отметок.
      class: ['executive-table__cell', getMarkCellClass(key)]
    },
    getMarkCellValue(key, mark)
  );
};

/**
 * Возвращает id сущности для модального окна операции.
 * @param position - Строка производственного задания.
 * @returns Id сборки или металлообработки.
 */
const getOperationEntityId = (position: IExecutiveTableItemNew): number => {
  // Для сборки используем assembleId, иначе metalloworkinId.
  return position.assembleId || position.metalloworkinId || 0;
};

/**
 * Возвращает тип сущности для модального окна операции.
 * @param position - Строка производственного задания.
 * @returns Тип складского заказа.
 */
const getOperationEntityType = (
  position: IExecutiveTableItemNew
): StockOrderType => {
  // Наличие assembleId означает сборочную операцию.
  return position.assembleId ? StockOrderType.ass : StockOrderType.metall;
};

/**
 * Проверяет, что таблица работает в режиме выбора пользователя.
 * @returns true, если исполнителем строки является пользователь.
 */
const isUserExecuterType = (): boolean => {
  // Тип исполнителя приходит из родителя и определяет источник данных фильтра.
  return props.type === ExecutiveTypeEnum.user;
};

/**
 * Возвращает тип операции для загрузки исполнителей строки.
 * @param position - Строка производственного задания.
 * @returns Id типа операции или 0, если операция отсутствует.
 */
const getPositionTypeOperationId = (
  position: IExecutiveTableItemNew
): number => {
  // Пользовательские и оборудование-фильтры привязаны к текущей операции.
  return position.currentOperation?.typeOperationId || 0;
};

/**
 * Загружает пользователей для фильтра строки при первом открытии списка.
 * @param position - Строка производственного задания.
 */
const handleLoadOptionsUsers = (position: IExecutiveTableItemNew): void => {
  // Берем тип операции из строки, чтобы поднять подходящих исполнителей выше.
  const currentTypeOperationId = getPositionTypeOperationId(position);

  // Без типа операции список нельзя связать с текущей операцией.
  if (!currentTypeOperationId) return;

  if (
    !stateUsers.optionsByTypeOperationId?.[currentTypeOperationId] ||
    stateUsers.optionsByTypeOperationId?.[currentTypeOperationId]?.length === 0
  ) {
    // Загружаем пользователей только если для операции еще нет кеша.
    loadUsersForFilter(currentTypeOperationId);
  }
};

/** Загружает полный список станков с отметками для типа операции строки. */
const handleLoadOptionsEquipment = (position: IExecutiveTableItemNew): void => {
  const currentTypeOperationId = getPositionTypeOperationId(position);

  // Фильтр страницы может содержать только прикреплённые станки и не ограничивает назначение.
  if (
    !stateEquipment.optionsByTypeOperationId[currentTypeOperationId]?.length
  ) {
    void loadEquipmentForFilter(currentTypeOperationId);
  }
};

/**
 * Возвращает список опций для фильтра исполнителя строки.
 * @param position - Строка производственного задания.
 * @returns Опции пользователей или оборудования.
 */
const getExecuterFilterOptions = (
  position: IExecutiveTableItemNew,
  executerType: ExecutiveTypeEnum = props.type
): IOption<string>[] => {
  if (executerType === ExecutiveTypeEnum.user) {
    // Для пользователя опции всегда берем из user-фильтра по типу операции.
    return (
      stateUsers.optionsByTypeOperationId[
        getPositionTypeOperationId(position)
      ] || []
    );
  }

  // Для оборудования добавляем состояние disabled поверх прежнего источника опций.
  return getEquipmentFilterOptions(position);
};

/**
 * Проверяет, нужно ли заблокировать оборудование для строки.
 * @param position - Строка производственного задания.
 * @param equipmentId - Id оборудования из option.
 * @returns true, если оборудование выбрано другой долей этой операции.
 */
const isEquipmentOptionDisabled = (
  position: IExecutiveTableItemNew,
  equipmentId: number
): boolean => {
  // Для пользователей, сборок и изделий правило блокировки оборудования не применяется.
  if (position.type !== IzdType.detal) return false;

  // Сохраняем доступность уже выбранного станка и строк без операции.
  if (
    !position.operationPosId ||
    position.responsibleEquipment?.id === equipmentId ||
    (position.executerType === ExecutiveTypeEnum.equipment &&
      position.executerEntity?.id === equipmentId)
  )
    return false;

  // Только параллельные доли одной операции конфликтуют за станок.
  return state.positons.some(
    row =>
      row.operationPosId === position.operationPosId &&
      (row.assignmentId ?? null) !== (position.assignmentId ?? null) &&
      (row.responsibleEquipment?.id === equipmentId ||
        (row.executerType === ExecutiveTypeEnum.equipment &&
          row.executerEntity?.id === equipmentId))
  );
};

/**
 * Возвращает список оборудования с disabled-статусом для строки.
 * @param position - Строка производственного задания.
 * @returns Опции оборудования с учётом назначений внутри одной операции.
 */
const getEquipmentFilterOptions = (
  position: IExecutiveTableItemNew
): IOption<string>[] => {
  // Список фильтра страницы не ограничивает назначение станка текущей операции.
  const equipmentOptions =
    stateEquipment.optionsByTypeOperationId[
      getPositionTypeOperationId(position)
    ] || (getPositionTypeOperationId(position) ? [] : stateEquipment.options);

  // Создаем новый массив, чтобы disabled пересчитывался отдельно для каждой строки.
  return equipmentOptions.map(option => ({
    ...option,
    // Сохраняем внешний disabled и добавляем запрет по долям одной операции.
    disabled:
      option.disabled || isEquipmentOptionDisabled(position, +option.key)
  }));
};

/**
 * Обрабатывает клик по заблокированной option оборудования.
 * @param equipmentId - Id оборудования, по которому кликнул пользователь.
 */
const handleDisabledEquipmentOptionClick = (equipmentId: string): void => {
  // Находим подпись станка в доступных источниках данных.
  const equipmentLabel =
    props.executerOptions?.find(item => +item.key === +equipmentId)?.value ||
    getEquipmentById(equipmentId)?.name ||
    'Оборудование';

  // Сообщаем пользователю причину блокировки выбора.
  showMessage(
    '',
    `${equipmentLabel} уже назначено на другую часть этой операции`,
    'w'
  );
};

/** Возвращает ресурс выбранной колонки, сохраняя совместимость прежних строк. */
const getExecuterEntity = (
  position: IExecutiveTableItemNew,
  executerType: ExecutiveTypeEnum
): IExecutiveTableItemAbstact | null => {
  // Явные поля различают пользователя и оборудование одной операции.
  if (
    executerType === ExecutiveTypeEnum.equipment &&
    position.responsibleEquipment
  ) {
    return {
      id: position.responsibleEquipment.id,
      label: position.responsibleEquipment.name
    };
  }

  if (executerType === ExecutiveTypeEnum.user && position.responsibleUser) {
    return {
      id: position.responsibleUser.id,
      label: position.responsibleUser.login
    };
  }

  // Старые потребители передают только основной ресурс.
  return position.executerType === executerType
    ? position.executerEntity ?? null
    : null;
};

/**
 * Рендерит ячейку выбора исполнителя.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки исполнителя.
 */
const renderExecuterCell = (
  data: { position: IExecutiveTableItemNew },
  executerType: ExecutiveTypeEnum = props.type
): VNodeChild => {
  const executerEntity = getExecuterEntity(data.position, executerType);
  const isUser = executerType === ExecutiveTypeEnum.user;
  return h(
    ProductionTaskExecuterCell,
    getExecuterSplitBindings(data.position),
    {
      default: () =>
        h(
          BaseFilter,
          {
            class: 'executive-table__equipment-filter',
            'data-tour-id': 'ExecutiveTable-ExecuterFilter',
            isSearch: true,
            isUseAnchor: true,
            title: '',
            options: getExecuterFilterOptions(data.position, executerType),
            onChange: (id: string) =>
              handleChangeExecuter(
                data.position.operationPosId,
                id,
                data.position.assignmentId,
                executerType
              ),
            onUnmountOpenOnce: isUser
              ? () => handleLoadOptionsUsers(data.position)
              : () => handleLoadOptionsEquipment(data.position),
            onUnmountPagination: isUser ? undefined : paginate,
            onDisabledClick: isUser
              ? undefined
              : handleDisabledEquipmentOptionClick
          },
          {
            body: (slotBodyProps: { closeOpenList: () => void }) =>
              executerEntity
                ? h('div', { class: 'executive-table__executer-wrapper' }, [
                    withDirectives(
                      h(
                        'div',
                        {
                          class: 'executive-table__executer link',
                          onClick: () =>
                            handleClickOnExecuter(data.position, executerType)
                        },
                        executerEntity.label
                      ),
                      isUser
                        ? [[vPermissionDisabled, EMPLOYEES_VIEW_PERMISSION]]
                        : []
                    ),
                    h(
                      Button,
                      {
                        class: 'executive-table__executer-button',
                        size: SizesEnum.little,
                        type: ButtonTypeEnum.secondary,
                        onClick: () => {
                          // Пользовательский reset только закрывает фильтр.
                          if (!isUser && executerType === props.type) {
                            handleResetExecuter(data.position.operationPosId);
                          }

                          // После клика закрываем выпадающий список фильтра.
                          slotBodyProps.closeOpenList();
                        }
                      },
                      {
                        default: () =>
                          h(Icon, {
                            class: 'executive-table__executer-icon',
                            height: 16,
                            name: IconNameEnum.reset,
                            width: 16
                          })
                      }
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
                        onClick: slotBodyProps.closeOpenList
                      },
                      { default: () => 'Выбрать' }
                    )
                  )
          }
        )
    }
  );
};

/**
 * Рендерит ячейку наименования.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки наименования.
 */
const renderNameCell = (data: {
  position: IExecutiveTableItemNew;
}): VNodeChild => {
  return h(
    TableTd,
    {
      class: 'executive-table__td executive-table__td_name link',
      onClick: () => handleClickOnName(data.position)
    },
    {
      default: () =>
        h(
          TableNameCell,
          {
            attention: data.position.attention,
            description: data.position.description,
            discontinued: data.position.discontinued,
            footerDataTestid: `${props.dataTestid}-Row${data.position.id}-Name-Footer`,
            isOrderedByStockOrder: data.position.isOrderedByStockOrder,
            isShowReadness: false,
            operations: data.position.operations,
            onUnmountClickOperation: () =>
              handleClickOnOperation(data.position),
            readness: 0
          },
          {
            default: () => data.position.nameEntity
          }
        )
    }
  );
};

/**
 * Рендерит ячейку начала работ по операции.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки начала работ.
 */
const renderStartTimeCell = (data: {
  position: IExecutiveTableItemNew;
}): VNodeChild => {
  // Для сравнений используем дату API, для вывода — прежнюю локализованную строку.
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
        getOperationPathWorkStartBorderClass(
          data.position.workStartCalcType,
          data.position.isManualStartTime
        )
      ]
    },
    () => [
      data.position.startTime || '-',
      alert.tooltip
        ? h(TableTimeAttentionIcon, {
            class: 'executive-table__icon_time',
            tooltip: alert.tooltip
          })
        : '',
      renderStartTimeControl(data.position)
    ]
  );
};

/**
 * Рендерит ячейку параметров заготовки.
 */
const renderWorkpieceParametersCell = (
  data: IExecutiveTableItemNew
): VNodeChild => {
  // У МО берем параметры детали; для остальных строк сохраняем прежний источник.
  const characteristics =
    data.workpieceCharacteristics === undefined
      ? data.material?.characteristics
      : data.workpieceCharacteristics;

  return h(
    TableTd,
    {
      class: 'metalloworking-table__td center',
      'data-testid': `${props.dataTestid}-Row${data.idx}-WorkpieceParameters`
    },
    {
      default: () =>
        characteristics
          ? h(TableZag, {
              characteristics
            })
          : h('div', '-')
    }
  );
};

/**
 * Рендерит ячейку планируемой готовности.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки планируемой готовности.
 */
const renderCalculatedNeedsTimeCell = (data: {
  position: IExecutiveTableItemNew;
}): VNodeChild => {
  const isLate = getAlertDateClass(
    data.position.calculatedCreateTime,
    data.position.planReadyTime
  );

  const isNotExistMainTime = getAlertIsNotExistMainTime(
    data.position.operationsArr
  );

  return h(
    TableTd,
    {
      class: [
        'executive-table__td center',
        {
          'executive-table__td_danger': isLate,
          color_red: isNotExistMainTime
        }
      ]
    },
    {
      default: () => [
        getLocalDateAndTime(data.position.calculatedCreateTime, true),
        isLate
          ? h(TableTimeAttentionIcon, {
              class: 'executive-table__icon_time',
              tooltip: getDateTooltip([[isLate, DateAlertMessage.latePlaned]])
            })
          : '',
        isNotExistMainTime
          ? h(TableIsNotExistTimeIcon, {
              class: 'executive-table__icon executive-table__icon_not-exist'
            })
          : ''
      ]
    }
  );
};

/**
 * Рендерит ячейку операции.
 * @param key - Ключ колонки операции.
 * @param data - Данные строки таблицы.
 * @returns VNode ячейки операции.
 */
const renderOperationCell = (
  key: tablesEnumConfig,
  data: { position: IExecutiveTableItemNew }
): VNodeChild => {
  const operationByKey = {
    [tablesEnumConfig.prevOperation]: data.position.prevOperation,
    [tablesEnumConfig.currentOperation]: data.position.currentOperation,
    [tablesEnumConfig.nextOperation]: data.position.nextOperation
  };

  const operation = operationByKey[key];

  return h(
    TableTdOperationExtension,
    {
      operationDelays: operation?.operationDelays,
      id: operation?.id,
      'data-tour-id': operation?.id
        ? {
            [tablesEnumConfig.prevOperation]:
              'ExecutiveTable-PrevOperationCell',
            [tablesEnumConfig.currentOperation]:
              'ExecutiveTable-CurrentOperationCell',
            [tablesEnumConfig.nextOperation]: 'ExecutiveTable-NextOperationCell'
          }[key]
        : undefined,
      class: 'executive-table__td',
      count: operation?.total,
      dateExecute: operation?.dateExecute,
      startTime: operation?.startTime,
      prevDateExecute:
        key === tablesEnumConfig.currentOperation
          ? data.position.prevOperation?.dateExecute
          : key === tablesEnumConfig.nextOperation
            ? data.position.currentOperation?.dateExecute
            : undefined,
      nextStartTime:
        key === tablesEnumConfig.prevOperation
          ? data.position.currentOperation?.startTime
          : key === tablesEnumConfig.currentOperation
            ? data.position.nextOperation?.startTime
            : undefined,
      executionTime: operation?.executionTime,
      finishedCount: operation?.complited,
      isCorrectDate: operation?.isCorrectDate,
      isHasMaterial: operation?.isHasMaterial,
      isShowMaterialInfo:
        key !== tablesEnumConfig.nextOperation &&
        data.position.type === IzdType.detal &&
        operation?.id === data.position.operationsArr[0]?.id,
      mainTime: operation?.mainTime,
      onUnmountClick: operationId =>
        handleClickOnOperationCell(
          operationId,
          data.position.id,
          getOperationEntityId(data.position),
          getOperationEntityType(data.position),
          data.position.quantityByPt
        )
    },
    { default: () => operation?.name }
  );
};

/**
 * Рендерит общую ячейку отметок.
 * @param data - Данные строки таблицы.
 * @returns VNode сгруппированной ячейки отметок.
 */
const renderMarksCell = (data: {
  position: IExecutiveTableItemNew;
}): VNodeChild => {
  return h(
    TableTd,
    {
      class: 'executive-table__td executive-table__td_mark center',
      colspan: markCountColumn.value
    },
    {
      default: () =>
        data.position.marks.length
          ? h(
              'div',
              { class: 'executive-table__marks' },
              data.position.marks.map((mark, idx) =>
                h(
                  'div',
                  {
                    // Каждая отметка выводит дочерние значения в порядке заголовков.
                    key: idx,
                    class: 'executive-table__mark'
                  },
                  markColumnItems.value.map(column =>
                    renderMarkCell(column.key, mark)
                  )
                )
              )
            )
          : h(
              'div',
              { class: 'executive-table__mark' },
              markColumnItems.value.map(column => renderMarkCell(column.key))
            )
    }
  );
};

const visibleItems = computed<ExecutiveTableSortItem[]>(() => {
  // Описания колонок строятся только для видимых ключей из настроек таблицы.
  const items: ExecutiveTableSortItem[] = [];

  visibleColumns.value.forEach(item => {
    switch (item) {
      case tablesEnumConfig.number:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(data, '№', 'ExecutiveTable-Th-Number', false),
          width: 40,
          dataTestId: 'ExecutiveTable-Th-Number',
          render: (data: { pIdx: number }) =>
            h(
              TableTd,
              { class: 'executive-table__td center' },
              () => data.pIdx + 1
            )
        });
        break;

      case tablesEnumConfig.productionTaskId:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              '№ ПЗ',
              'ExecutiveTable-Th-NumberPT',
              false
            ),
          width: 50,
          dataTestId: 'ExecutiveTable-Th-NumberPT',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(TableTd, { class: 'executive-table__td center' }, () =>
              h(ProductionTaskNumber, {
                productionTaskId: data.position.id
              })
            )
        });
        break;

      case tablesEnumConfig.responsibleEquipment:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Оборудование',
              'ExecutiveTable-Th-Equipment',
              false
            ),
          width: 140,
          dataTestId: 'ExecutiveTable-Th-Equipment',
          render: data => renderExecuterCell(data, ExecutiveTypeEnum.equipment)
        });
        break;

      case tablesEnumConfig.responsibleUserName:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Исполнитель',
              'ExecutiveTable-Th-ResponsibleUser',
              false
            ),
          width: 140,
          dataTestId: 'ExecutiveTable-Th-ResponsibleUser',
          render: data => renderExecuterCell(data, ExecutiveTypeEnum.user)
        });
        break;

      case tablesEnumConfig.productionTaskDueDate:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Дата выполнения',
              'ExecutiveTable-Th-DateExecute',
              false
            ),
          width: 90,
          dataTestId: 'ExecutiveTable-Th-DateExecute',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(
              TableTd,
              { class: 'executive-table__td center' },
              () => data.position.dateExecution
            )
        });
        break;

      case tablesEnumConfig.description:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Описание',
              'ExecutiveTable-Th-Description',
              false
            ),
          width: 120,
          dataTestId: 'ExecutiveTable-Th-Description',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(
              TableTd,
              { class: 'executive-table__td' },
              () => data.position.positionDescription
            )
        });
        break;

      case tablesEnumConfig.createMarkLabel:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Создать отметку',
              'ExecutiveTable-Th-Mark',
              false
            ),
          width: 71,
          dataTestId: 'ExecutiveTable-Th-Mark',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(TableTd, { class: 'executive-table__td no-print' }, () =>
              h('div', { class: 'executive-table__wrapper' }, [
                h(
                  Button,
                  {
                    class: 'executive-table__button',
                    type: ButtonTypeEnum.secondary,
                    onClick: () => handleClickCreateMark(data.position)
                  },
                  () =>
                    h(Icon, {
                      class: 'executive-table__icon',
                      height: 16,
                      name: IconNameEnum.openDocument,
                      width: 16
                    })
                )
              ])
            )
        });
        break;

      case tablesEnumConfig.entityType:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(data, 'Тип', 'ExecutiveTable-Th-Type', false),
          width: 55,
          dataTestId: 'ExecutiveTable-Th-Type',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(TableTd, { class: 'executive-table__td' }, () =>
              h('div', { class: 'executive-table__wrapper' }, [
                h(Badges, {
                  class: 'executive-table__badges',
                  disabled: true,
                  text: data.position.typeLabel,
                  type: BadgesTypeEnum.contrastBlue
                })
              ])
            )
        });
        break;

      case tablesEnumConfig.image:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Изображение',
              'ExecutiveTable-Th-Image',
              false
            ),
          width: 95,
          dataTestId: 'ExecutiveTable-Th-Image',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(TableTd, { class: 'executive-table__td' }, () =>
              h(TableImage, {
                class: 'executive-table__image',
                avaAlt: data.position.imageName,
                avaPath: data.position.imageUrl,
                scrolledElement: tableRef.value?.scrollWrapperRef?.slotRef
              })
            )
        });
        break;

      case tablesEnumConfig.designation:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Обозначение',
              'ExecutiveTable-Th-Designation',
              false
            ),
          width: 140,
          dataTestId: 'ExecutiveTable-Th-Designation',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(
              TableTd,
              {
                class: [
                  'executive-table__td',
                  {
                    // Подсвечиваем обозначение только у строк, которые передали entity из API.
                    color_red:
                      data.position.entity !== undefined &&
                      !data.position.entity?.actual_shipment_id
                  }
                ]
              },
              () => data.position.designation
            )
        });
        break;

      case tablesEnumConfig.name:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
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
            renderExecutiveHeader(
              data,
              'Заготовка',
              'ExecutiveTable-Th-Material',
              false
            ),
          width: 120,
          dataTestId: 'ExecutiveTable-Th-Material',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(
              TableTd,
              {
                class: [
                  'executive-table__td center',
                  data.position.material ? 'link' : ''
                ],
                onClick: () => handleClickOnMaterial(data.position)
              },
              () => data.position?.material?.name || '-'
            )
        });
        break;

      case tablesEnumConfig.entityCalculatedCreateTimeColumn:
        items.push({
          key: item,
          headerLabel: data =>
            renderSortableExecutiveHeader(
              data,
              'Требуемое время готовности',
              'ExecutiveTable-Th-EntityCalculatedCreateTime',
              ProductionTaskResourceSortField.entityCalculatedCreateTime,
              false
            ),
          width: 95,
          dataTestId: 'ExecutiveTable-Th-EntityCalculatedCreateTime',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(TableTd, { class: 'executive-table__td center' }, () =>
              data.position.entityCalculatedCreateTime
                ? getLocalDateAndTime(
                    data.position.entityCalculatedCreateTime,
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
            renderExecutiveHeader(
              data,
              'Параметры заготовки',
              'ExecutiveTable-Th-WorkpieceParameters',
              false
            ),
          width: 130,
          dataTestId: 'ExecutiveTable-Th-WorkpieceParameters',
          render: (data: { position: IExecutiveTableItemNew }) =>
            renderWorkpieceParametersCell(data.position)
        });
        break;

      case tablesEnumConfig.startTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderSortableExecutiveHeader(
              data,
              'Начало работ по операции',
              'ExecutiveTable-Th-StartTime',
              ProductionTaskResourceSortField.startTime,
              false
            ),
          width: 90,
          dataTestId: 'ExecutiveTable-Th-StartTime',
          render: renderStartTimeCell
        });
        break;

      case tablesEnumConfig.calculatedCreateTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Дата требуемой готовности на операцию',
              'ExecutiveTable-Th-RequiredTime'
            ),
          width: 90,
          dataTestId: 'ExecutiveTable-Th-RequiredTime',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(TableTd, { class: 'executive-table__td center' }, () =>
              data.position.planReadyTime
                ? getLocalDateAndTime(data.position.planReadyTime, true)
                : '-'
            )
        });
        break;

      case tablesEnumConfig.calculateNeedsTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Расчётная дата изготовления на операцию',
              'ExecutiveTable-Th-CalculatedDate'
            ),
          width: 90,
          dataTestId: 'ExecutiveTable-Th-CalculatedDate',
          render: renderCalculatedNeedsTimeCell
        });
        break;

      case tablesEnumConfig.calculateAssembleTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Расчётное время выполнения чч:мм',
              'ExecutiveTable-Th-CalculateAssembleTime'
            ),
          width: 100,
          dataTestId: 'ExecutiveTable-Th-CalculateAssembleTime',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(
              TableTd,
              { class: 'executive-table__td center' },
              () => data.position.timeToPrepareDeficit
            )
        });
        break;

      case tablesEnumConfig.workStartReadinessDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Просрочка готовности начала работ, чч:мм',
              'ExecutiveTable-Th-WorkStartReadinessDelay',
              false
            ),
          width: 110,
          dataTestId: 'ExecutiveTable-Th-WorkStartReadinessDelay',
          render: (data: { position: IExecutiveTableItemNew }) =>
            renderDelayCell(data.position, 'workStartReadinessDelay')
        });
        break;

      case tablesEnumConfig.calculatedStartTimeDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderSortableExecutiveHeader(
              data,
              'Просрочка расчетного начала работ, чч:мм',
              'ExecutiveTable-Th-CalculatedStartTimeDelay',
              ProductionPlanSortField.calculatedStartTimeDelay
            ),
          width: 110,
          dataTestId: 'ExecutiveTable-Th-CalculatedStartTimeDelay',
          render: (data: { position: IExecutiveTableItemNew }) =>
            renderDelayCell(data.position, 'calculatedStartTimeDelay')
        });
        break;

      case tablesEnumConfig.productionDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderSortableExecutiveHeader(
              data,
              'Просрочка изготовления, чч:мм',
              'ExecutiveTable-Th-ProductionDelay',
              ProductionPlanSortField.productionDelay,
              false
            ),
          width: 100,
          dataTestId: 'ExecutiveTable-Th-ProductionDelay',
          render: (data: { position: IExecutiveTableItemNew }) =>
            renderDelayCell(data.position, 'productionDelay')
        });
        break;

      case tablesEnumConfig.deltaTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Дельта по времени',
              'ExecutiveTable-Th-DeltaTime',
              false
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-DeltaTime',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(
              TableTd,
              {
                class: [
                  'executive-table__td center',
                  { color_red: +data.position.deltaTime < 0 }
                ]
              },
              () => data.position.deltaTime
            )
        });
        break;

      case tablesEnumConfig.orderedByProduction:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Кол-во заказанное по ПЗ',
              'ExecutiveTable-Th-CountByProductionTask',
              false
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-CountByProductionTask',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(
              TableTd,
              { class: 'executive-table__td center' },
              () => data.position.quantityByPt
            )
        });
        break;

      case tablesEnumConfig.remainingByProductionTask:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Осталось сделать',
              'ExecutiveTable-Th-Remaining',
              false
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-Remaining',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(
              TableTd,
              { class: 'executive-table__td center' },
              () => data.position.remaining
            )
        });
        break;

      case tablesEnumConfig.timeToProduction:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              'Время на изготовление чч:мм',
              'ExecutiveTable-Th-TimeToPrepare'
            ),
          width: 80,
          dataTestId: 'ExecutiveTable-Th-TimeToPrepare',
          render: (data: { position: IExecutiveTableItemNew }) =>
            h(TableTd, { class: 'executive-table__td center' }, () =>
              getTimeFromMinute(+data.position.timeToPrepare)
            )
        });
        break;

      case tablesEnumConfig.prevOperation:
      case tablesEnumConfig.currentOperation:
      case tablesEnumConfig.nextOperation:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
              data,
              item === tablesEnumConfig.prevOperation
                ? 'Предыдущая операция'
                : item === tablesEnumConfig.currentOperation
                  ? 'Текущая операция'
                  : 'Следующая операция',
              item === tablesEnumConfig.prevOperation
                ? 'ExecutiveTable-Th-PrevOperation'
                : item === tablesEnumConfig.currentOperation
                  ? 'ExecutiveTable-Th-CurrentOperation'
                  : 'ExecutiveTable-Th-NextOperation',
              false
            ),
          width: 162,
          dataTestId:
            item === tablesEnumConfig.prevOperation
              ? 'ExecutiveTable-Th-PrevOperation'
              : item === tablesEnumConfig.currentOperation
                ? 'ExecutiveTable-Th-CurrentOperation'
                : 'ExecutiveTable-Th-NextOperation',
          render: (data: { position: IExecutiveTableItemNew }) =>
            renderOperationCell(item, data)
        });
        break;

      case tablesEnumConfig.totalTimePerItem:
        items.push({
          key: item,
          headerLabel: data =>
            renderExecutiveHeader(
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
            renderExecutiveHeader(
              data,
              'Время чч:мм',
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
            renderExecutiveHeader(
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

const sortedColumnItems = computed(() =>
  props.sortArr && props.sortArr.length
    ? [...visibleItems.value].sort(
        (a, b) => props.sortArr.indexOf(a.key) - props.sortArr.indexOf(b.key)
      )
    : visibleItems.value
);

const markColumnItems = computed<ExecutiveTableSortItem[]>(() => {
  // Дочерние колонки отметок сортируются общим порядком колонок.
  return sortedColumnItems.value.filter(column => isMarkColumn(column.key));
});

const markGroupAnchorIndex = computed<number>(() => {
  // Группа отметок должна занять место колонки "Дата исполнения".
  const dateIndex = sortedColumnItems.value.findIndex(
    column => column.key === tablesEnumConfig.totalTimePerItem
  );

  if (dateIndex !== -1) return dateIndex;

  // Если дата скрыта, используем первую видимую колонку отметок.
  return sortedColumnItems.value.findIndex(column => isMarkColumn(column.key));
});

const markBodyColumnItem = computed<ExecutiveTableSortItem | undefined>(() => {
  // Для body берем колонку даты, чтобы позиция группы была стабильной.
  const dateColumn = markColumnItems.value.find(
    column => column.key === tablesEnumConfig.totalTimePerItem
  );

  return dateColumn ?? markColumnItems.value[0];
});

const sortedHeaderItems = computed<ExecutiveHeaderItem[]>(() => {
  // Первая строка head содержит обычные th и один общий th для отметок.
  const items: ExecutiveHeaderItem[] = [];

  // Флаг исключает повторную вставку группового th.
  let isMarkGroupInserted = false;

  sortedColumnItems.value.forEach((column, index) => {
    if (
      index === markGroupAnchorIndex.value &&
      markColumnItems.value.length > 0 &&
      !isMarkGroupInserted
    ) {
      // Вставляем "Отметки о выполнении" на позиции группы отметок.
      items.push({ key: 'marks', type: 'marks' });
      isMarkGroupInserted = true;
    }

    if (!isMarkColumn(column.key)) {
      // Обычные колонки остаются самостоятельными заголовками.
      items.push({
        column,
        dataTestid: column.dataTestId,
        key: column.key,
        type: 'column'
      });
    }
  });

  if (markColumnItems.value.length > 0 && !isMarkGroupInserted) {
    // Fallback на случай некорректного anchor-индекса.
    items.push({ key: 'marks', type: 'marks' });
  }

  return items;
});

const sortedColgroupItems = computed<ExecutiveTableSortItem[]>(() => {
  // colgroup должен повторять фактический порядок ячеек после группировки отметок.
  const items: ExecutiveTableSortItem[] = [];

  // Флаг исключает повторную вставку дочерних колонок отметок.
  let isMarkGroupInserted = false;

  sortedColumnItems.value.forEach((column, index) => {
    if (
      index === markGroupAnchorIndex.value &&
      markColumnItems.value.length > 0 &&
      !isMarkGroupInserted
    ) {
      // Все видимые колонки отметок идут рядом на позиции группы.
      items.push(...markColumnItems.value);
      isMarkGroupInserted = true;
    }

    if (!isMarkColumn(column.key)) {
      // Обычные колонки сохраняют отсортированный порядок.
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
  // Body повторяет порядок head, но отметки рендерит одной td с colspan.
  const items: ExecutiveTableSortItem[] = [];

  // Флаг исключает повторную вставку общей td отметок.
  let isMarkGroupInserted = false;

  sortedColumnItems.value.forEach((column, index) => {
    if (
      index === markGroupAnchorIndex.value &&
      markBodyColumnItem.value &&
      !isMarkGroupInserted
    ) {
      // Одна td отвечает за все видимые колонки отметок.
      items.push(markBodyColumnItem.value);
      isMarkGroupInserted = true;
    }

    if (!isMarkColumn(column.key)) {
      // Остальные колонки рендерятся как отдельные td.
      items.push(column);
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
 * Возвращает colspan для итоговой строки.
 * @param key - Ключ колонки таблицы.
 * @returns Количество столбцов, занимаемых итоговой ячейкой.
 */
const getResultColumnColspan = (key: tablesEnumConfig): number => {
  // Сгруппированная td отметок занимает все видимые колонки отметок.
  if (isMarkColumn(key)) return markCountColumn.value;

  return 1;
};

/**
 * Возвращает итоговое значение для колонки.
 * @param key - Ключ колонки таблицы.
 * @returns Значение итога или null, если колонка не итоговая.
 */
const getResultColumnValue = (
  key: tablesEnumConfig
): number | string | null => {
  // Итог расчетного времени выполнения отображается под своей колонкой.
  if (key === tablesEnumConfig.calculateAssembleTime) {
    return getTimeFromMinute(props.totalInfo?.deficitTime || 0);
  }

  // Итог заказанного количества отображается под своей колонкой.
  if (key === tablesEnumConfig.orderedByProduction) {
    return props.totalInfo?.remainingForPt || 0;
  }

  // Итог оставшегося количества отображается под своей колонкой.
  if (key === tablesEnumConfig.remainingByProductionTask) {
    return props.totalInfo?.remaining || 0;
  }

  // Итог времени на изготовление отображается под своей колонкой.
  if (key === tablesEnumConfig.timeToProduction) {
    return getTimeFromMinute(props.totalInfo?.timeToPrepare || 0);
  }

  return null;
};

/**
 * Создает описание ячейки итоговой строки.
 * @param key - Уникальный ключ ячейки.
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
  // Template получает уже готовые параметры для YTableTd.
  return {
    classes,
    colspan,
    key,
    value
  };
};

const resultRowCells = computed<ExecutiveResultRowCell[]>(() => {
  // Первая техническая колонка popover тоже участвует в colspan итоговой строки.
  const fixedColumnsCount = 2;

  // Ячейки итоговой строки строятся в том же порядке, что и body-колонки.
  const cells: ExecutiveResultRowCell[] = [];

  // Пустые колонки копим, чтобы объединять их перед ближайшим итогом.
  let pendingEmptyColspan = fixedColumnsCount;

  // Подпись "Итого" должна появиться один раз.
  let isLabelRendered = false;

  sortedColumnItemsBody.value.forEach(column => {
    // Значение есть только у итоговых колонок.
    const value = getResultColumnValue(column.key);

    // Colspan учитывает сгруппированные отметки.
    const colspan = getResultColumnColspan(column.key);

    if (value === null) {
      // Пустая колонка объединяется с соседними пустыми колонками.
      pendingEmptyColspan += colspan;

      return;
    }

    if (pendingEmptyColspan > 0) {
      // Перед первым итоговым значением выводим подпись.
      cells.push(
        createResultRowCell(
          `summary-${cells.length}`,
          pendingEmptyColspan,
          isLabelRendered ? '' : 'Итого:',
          isLabelRendered ? [] : ['executive-table__td_bold']
        )
      );

      pendingEmptyColspan = 0;
      isLabelRendered = true;
    }

    // Итоговое значение ставится под свою отсортированную колонку.
    cells.push(
      createResultRowCell(`value-${column.key}`, colspan, value, ['center'])
    );
  });

  if (pendingEmptyColspan > 0) {
    // Закрываем хвостовые пустые колонки до полного количества столбцов.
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

watch(
  () => props.items,
  () => {
    refreshPositions();
  },
  {
    deep: true
  }
);

const handleSearch = (value: string): void => {
  emit('unmount-search', value);
};

/**
 * Обрабатывает клик по наименованию
 *
 * Открывает модальное окноп элемента
 * @param position
 */
const handleClickOnName = (position: IExecutiveTableItemNew): void => {
  state.selectedId = position.entityId;

  switch (position.type) {
    case IzdType.cbed:
      state.isShowCbedModal = true;
      break;

    case IzdType.detal:
      state.isShowDetalModal = true;
      break;

    case IzdType.product:
      state.isShowProductModal = true;
      break;
  }
};

/**
 * Обрабатывает клик по операциям
 *
 * Открывает модальное окно операций
 * @param position
 */
const handleClickOnOperation = (position: IExecutiveTableItemNew): void => {
  // В адаптере этой таблицы id — идентификатор ПЗ, а не производственной позиции.
  state.selectProductionTaskId = position.id;
  if (position.type === IzdType.detal) {
    state.selectedId = position.metalloworkinId;
    state.isShowOperationMetalloworkingModal = true;
  } else {
    state.selectedId = position.assembleId;
    state.isShowOperationPathModal = true;
  }
};

/**
 * Открывает страницу заданий ресурса из выбранного столбца в новой вкладке.
 * @param position - Строка производственного задания.
 * @param executerType - Тип выбранного ресурса: сотрудник или оборудование.
 */
const handleClickOnExecuter = (
  position: IExecutiveTableItemNew,
  executerType: ExecutiveTypeEnum = position.executerType
): void => {
  const entity = getExecuterEntity(position, executerType);

  if (!entity) return;

  const isEquipment = executerType === ExecutiveTypeEnum.equipment;

  // Выбранный столбец определяет маршрут независимо от основного типа таблицы.
  const route = router.resolve({
    name: isEquipment ? 'task-by-equipment' : 'task-by-user',
    params: {
      taskId: 'null',
      [isEquipment ? 'equipmentId' : 'userId']: entity.id
    }
  });

  openInNewTab(route.fullPath);
};

const handleClickCreateMark = (item: IExecutiveTableItemNew): void => {
  state.selectedMarkItem = item;
  state.isShowMarkModal = true;
};

/**
 * Обрабатывает выбор исполнителя из фильтра.
 * @param operationPosId - Id позиции операции.
 * @param executerId - Id выбранного пользователя или оборудования.
 */
const handleChangeExecuter = (
  operationPosId: number,
  executerId: string,
  assignmentId?: number | null,
  executerType: ExecutiveTypeEnum = props.type
): void => {
  // Находим строку, чтобы проверить ограничения выбора оборудования.
  const position = state.positons.find(
    item =>
      item.operationPosId === operationPosId &&
      (item.assignmentId ?? null) === (assignmentId ?? null)
  );

  if (
    executerType === ExecutiveTypeEnum.equipment &&
    position &&
    isEquipmentOptionDisabled(position, +executerId)
  ) {
    // Не назначаем один станок одновременно двум долям одной операции.
    handleDisabledEquipmentOptionClick(executerId);

    return;
  }

  // Подпись зависит от текущего типа исполнителя таблицы.
  const executerLabel = getExecuterLabel(executerId, executerType);

  if (!executerLabel) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }

  // Дополнительная колонка передаёт тип ресурса без изменения старого события.
  if (executerType !== props.type) {
    emit(
      'unmount-change-resource',
      operationPosId,
      +executerId,
      executerLabel,
      assignmentId,
      executerType
    );
    return;
  }

  emit(
    'unmount-change-executer',
    operationPosId,
    +executerId,
    executerLabel,
    assignmentId
  );
};

/**
 * Возвращает подпись выбранного исполнителя.
 * @param executerId - Id выбранного пользователя или оборудования.
 * @returns Логин пользователя, название оборудования или undefined.
 */
const getExecuterLabel = (
  executerId: string,
  executerType: ExecutiveTypeEnum = props.type
): string | undefined => {
  if (executerType === ExecutiveTypeEnum.user) {
    // Для пользователя отображаем login из загруженного списка пользователей.
    return getUserById(executerId)?.login;
  }

  // Для оборудования сначала используем опции родителя, потом локальный кеш.
  return (
    props.executerOptions?.find(item => +item.key === +executerId)?.value ||
    getEquipmentById(executerId)?.name
  );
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

/**
 * Сбрасывает очердь позиций
 */
const refreshPositions = (): void => {
  state.positons = JSON.parse(JSON.stringify(props.items));
};

/** Открывает родительские ПЗ только при разрешённом просмотре заданий. */
const openModalPTByParents = (item: IExecutiveTableItemNew): void => {
  // Защищаем обработчик дополнительно к disabled пункту меню.
  if (!permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION))
    return;
  state.selectedEntityId = item.entityId;
  state.selectedType = item.type;
  state.isShowPTByParentModal = true;
};

const openShipmentsModal = (item: IExecutiveTableItemNew): void => {
  state.selectedId = item.entityId;
  state.isShowOrdersModal = true;
  state.selectedType = item.type;
};

onMounted(() => {
  // Подгружаем данные по фильтру оборудованию
  if (!isUserExecuterType()) {
    loadEquipmentForFilter();
  }
});

/** Выбор Excel повторяет фактический colgroup после настройки видимости и группировки. */
const excelColumnDefinitions = computed(() =>
  getVisibleExcelColumnDefinitions(
    props.productType === StockOrderType.metall
      ? ProductionTaskMetalOperationExcelExportColumnDefinitions
      : ProductionTaskAssemblyOperationExcelExportColumnDefinitions,
    sortedColgroupItems.value.map(column => column.key)
  )
);

defineExpose({ excelColumnDefinitions, refreshPositions });
</script>

<style scoped>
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

.executive-table__col_draggable {
  width: 32px;
}

.executive-table__col_popover {
  width: 28px;
}

.executive-table__col_number {
  width: 68px;
}

.executive-table__cell:first-child,
.executive-table__col_numbe-pt {
  width: 90px;
}

.executive-table__col_execute-date,
.executive-table__col_required-time {
  width: 100px;
}
.executive-table__col_count-finished,
.executive-table__col_time,
.executive-table__col_date-finished,
.executive-table__cell:nth-child(2) {
  width: 80px;
}

.executive-table__col_description {
  width: 100px;
}

.executive-table__col_create-mark {
  width: 80px;
}

.executive-table__col_type {
  width: 60px;
}

.executive-table__col_image,
.executive-table__col_designation {
  width: 140px;
}

.executive-table__col_time-produce,
.executive-table__col_by-abstract {
  width: 100px;
}

.executive-table__col_name {
  width: 200px;
}

.executive-table__col_time-work-deficit,
.executive-table__col_calculated-time-execute {
  width: 100px;
}

.executive-table__col_start-time,
.executive-table__col_remaining,
.executive-table__col_operation,
.executive-table__col_delta-time,
.executive-table__cell:last-child {
  width: 100px;
}

.executive-table__col_quantity-by-pt,
.executive-table__col_calculated-time {
  width: 100px;
}

.executive-table__col_previous-operation,
.executive-table__col_current-operation,
.executive-table__col_next-operation {
  width: 180px;
}

.executive-table__cell_count-finished:last-child {
  width: 79px;
}

th.executive-table__th {
  height: 30px;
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

.executive-table__equipment-filter {
  width: 100%;
}

.executive-table__head-row:nth-child(2) .executive-table__th {
  height: 50px;
  color: var(--blue1);
}

.executive-table__head-row:nth-child(2) .executive-table__th:first-child {
  border-left: 0.5px solid var(--border-grey);
}

.executive-table__td {
  position: relative;
  --td-min-height: 136px;
  /* Размеры изображения в строке */
  --width: 85px;
  --height: 76px;

  min-height: var(--td-min-height);
}

.executive-table__td:is(.executive-table__td_drag, .executive-table__td_mark) {
  --td-horizontal-padding: 0px;
  --td-vertical-padding: 0px;
}

.executive-table__td.executive-table__td_drag {
  cursor: move;
}

.executive-table__td_bold {
  font-weight: 700;
  font-size: 16px;
}

.executive-table__td_danger {
  color: var(--status-errorDark);
}

.executive-table__row_result {
  position: sticky;
  z-index: 1;
  bottom: 0;
  background-color: var(--surface-overlay);
}

.executive-table:has(.executive-table__row_result)
  .executive-table__body
  .executive-table__row:last-child
  .executive-table__td {
  border-bottom: 0.5px solid transparent;
}

.executive-table__row_result .executive-table__td {
  --td-min-height: auto;
}

.executive-table__wrapper {
  display: flex;
  justify-content: center;
}

.executive-table__marks {
  display: flex;
  flex-direction: column;
  min-height: var(--td-min-height, 136px);
}
.executive-table__mark {
  display: flex;
  flex-grow: 1;
  height: 100%;
}

.executive-table__mark:not(:first-child) {
  border-top: 0.5px solid var(--border-grey);
}

.executive-table__cell {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 30px;

  flex-grow: 0;
  flex-shrink: 0;
}

.executive-table__cell:nth-child(1),
.executive-table__cell:nth-child(2) {
  border-right: 0.5px solid var(--border-grey);
}

.executive-table__cell:last-child {
  border-right: 0.5px solid transparent;
}

.executive-table__executer-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
}

.executive-table__executer {
  flex-grow: 1;
  text-align: center;
}

.executive-table__button {
  min-height: auto;
  display: flex;
  padding: 7px 8px;
  color: var(--text-brand);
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

td.executive-table__td_name {
  overflow: hidden;
  position: relative;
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
</style>
