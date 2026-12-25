<template>
  <BasePage
    class="task-by-user"
    data-testid="TaskByUser"
    @unmount-support="startTour"
  >
    <template #title> Производственные задания по исполнителю </template>

    <template #default>
      <ViewportTableControls :container="queueTableContainer" />
      <div
        id="task-by-user-content"
        class="task-by-user__content"
        data-testid="TaskByUser-Content"
      >
        <div
          class="task-by-user__label"
          data-testid="TaskByUser-Content-LabelEmployee"
        >
          <div
            class="task-by-user__label-title"
            data-testid="TaskByUser-Content-LabelEmployee-Title"
          >
            Исполнитель:
          </div>

          <div
            class="task-by-user__employee"
            data-testid="TaskByUser-Content-LabelEmployee-Login"
            data-tour-id="TaskByUser-Label"
          >
            {{ userLogin }}
          </div>
        </div>

        <div
          class="task-by-user__label"
          data-testid="TaskByUser-Content-LabelOperation"
          data-tour-id="TaskByUser-Operation"
        >
          <div class="task-by-user__label-title">Операция:</div>

          <div class="task-by-user__operations">
            <RouterLink
              v-for="operation in resourceOperations"
              :key="`${operation.typeOperationId}-${operation.operationName}`"
              class="task-by-user__operation"
              :to="{
                name: 'production-task-by-toperation',
                query: { tOperationId: operation.typeOperationId }
              }"
            >
              {{ operation.operationName }}
            </RouterLink>
            <span v-if="!resourceOperations.length">—</span>
          </div>
        </div>

        <!-- Загрузка оборудования предшествует фильтрам таблицы. -->
        <SectionBlock
          class="task-by-user__accordion"
          data-testid="TaskByUser-Content-Accordion"
          data-tour-id="TaskByUser-Accordion-Workload"
        >
          <template #title>Загрузка оборудования</template>

          <template #default>
            <WorkloadExecuterTable
              class="task-by-user__workload-table"
              data-testid="TaskByUser-Content-Accordion-WorkloadTable"
              show-start-workload
              :executers="executorWorkload"
              :is-loading="stateWorkload.isLoading"
              :selected-executer-id="Number(props.userId)"
              :type="StockOrderType.ass"
              @task-created="handleWorkloadTaskCreated"
              @workday-updated="refreshAfterWorkdayChange"
            />
          </template>
        </SectionBlock>

        <Loader v-if="isPageLoading" data-testid="TaskByUser-Loader" />

        <div
          v-if="boardTasks.state.loading && !boardTasks.state.initialized"
          data-testid="TaskByUser-BoardTasksLoading"
        >
          Загрузка задач с досок…
        </div>

        <div class="task-by-user__row-table">
          <div class="task-by-user__list" data-testid="TaskByUser-Content-List">
            <div class="task-by-user__excel-layout">
              <Accordion
                class="task-by-user__accordion task-by-user__accordion_main"
                title="Производственные задания"
                keep-mounted
                :open="accordionOpenState.automatic"
                :type="AccordionTypeEnum.white"
                @unmount-toggle="handleAutomaticAccordionToggle"
              >
                <template #title>
                  <div class="task-by-user__queue-heading">
                    <h3>Производственные задания</h3>
                    <QueueViolationNotice
                      data-testid="TaskByUser-QueueViolation"
                      :container="queueTableContainer"
                      :disabled="
                        automaticTable.state.loader || resourceQueue.busy.value
                      "
                      :load-target="automaticTable.loadUntilQueueViolation"
                      :open-table="() => handleAutomaticAccordionToggle(true)"
                      :violation="automaticTable.queueViolation.value"
                      @busy-change="isNavigatingQueueViolation = $event"
                    />
                  </div>
                </template>
                <div
                  id="task-by-user-automatic-print-content"
                  class="task-by-user__print-content"
                >
                  <div class="task-by-user__table-filter">
                    <YCalendar
                      class="task-by-user__date"
                      data-testid="TaskByUser-Content-Automatic-DatePicter"
                      data-tour-id="TaskByUser-Filter-Date"
                      title="Установка начала работ"
                      is-select-time
                      is-small
                      show-today-button
                      :set-date="date"
                      @change="handleChangeDate"
                    />

                    <YCalendar
                      data-testid="TaskByUser-Content-Automatic-Range"
                      data-tour-id="TaskByUser-Filter-Range"
                      title="Начало работ по операции"
                      is-range
                      :range="automaticRange"
                      @change="automaticTable.handleRange"
                    />
                    <YCalendar
                      data-testid="TaskByUser-Content-Automatic-ReadyRange"
                      data-tour-id="TaskByUser-Filter-Automatic-ReadyRange"
                      title="Дата требуемой готовности на операцию"
                      is-range
                      :range="automaticTable.requiredReadyRange.value"
                      @change="automaticTable.handleRequiredReadyRange"
                    />
                    <FilterStartTime
                      v-model="calcTypeSelection"
                      data-testid="TaskByUser-CalcTypeFilter"
                      data-tour-id="TaskByUser-Filter-CalcType"
                      include-board-tasks
                      :disabled="automaticTable.state.loader"
                    />

                    <YTooltip
                      class="task-by-user__queue-action-tooltip no-print"
                      data-testid="TaskByUser-QueueActionTooltip"
                      hint="Сбросить ручные даты и порядок текущего исполнителя"
                      position="top-center"
                      :hint-gap="6"
                    >
                      <YButton
                        class="task-by-user__queue-action no-print"
                        data-testid="TaskByUser-ResetQueue"
                        data-tour-id="TaskByUser-ResetQueue"
                        size="small"
                        pill
                        :disabled="
                          resourceQueue.busy.value ||
                          !resourceQueue.canReset.value ||
                          !permissionsStore.canRequirement(
                            PRODUCTION_TASK_START_TIME_UPDATE_POLICY
                          )
                        "
                        :type="ButtonTypeEnum.primary"
                        @click="resetLocalQueue"
                      >
                        Сбросить порядок операций
                      </YButton>
                    </YTooltip>
                    <YTooltip
                      class="task-by-user__queue-action-tooltip no-print"
                      data-testid="TaskByUser-QueueActionTooltip"
                      hint="Расставить все операции и задачи исполнителя от установленного начала работ"
                      position="top-center"
                      :hint-gap="6"
                    >
                      <YButton
                        class="task-by-user__queue-action no-print"
                        data-testid="TaskByUser-FormQueue"
                        data-tour-id="TaskByUser-FormQueue"
                        size="small"
                        pill
                        :disabled="
                          resourceQueue.busy.value ||
                          !resourceQueue.canForm.value ||
                          !permissionsStore.canRequirement(
                            PRODUCTION_TASK_START_TIME_UPDATE_POLICY
                          )
                        "
                        :type="ButtonTypeEnum.primary"
                        @click="formExecutorQueue"
                      >
                        Сформировать ёлочку
                      </YButton>
                    </YTooltip>
                    <SettingsChip
                      v-model="isOpen"
                      class="task-by-user__settings no-print"
                      data-testid="TaskByUser-Content-Settings"
                      data-tour-id="TaskByUser-Filter-Settings"
                    />
                  </div>

                  <p
                    v-if="delayedQueueStart"
                    class="task-by-user__queue-start-status no-print"
                    data-testid="TaskByUser-CalculatedQueueStart"
                    role="status"
                  >
                    Расчётное начало очереди —
                    {{ getLocalDateAndTime(delayedQueueStart.time, true) }}.
                    {{ queueStartDelayReason }}
                  </p>

                  <div
                    ref="queueTableContainer"
                    class="task-by-user__table-layout"
                  >
                    <ExecutiveContent
                      ref="automaticExecutiveContent"
                      class="task-by-user__executive-content"
                      data-testid="TaskByUser-Content-List-AutomaticExecutiveContent"
                      allow-operation-split
                      manage-manual-start-time
                      resource-queue-enabled
                      :additional-rows="boardTaskRows"
                      :has-more-positions="
                        automaticTable.state.loader ||
                        automaticTable.state.positions.length <
                          automaticTable.state.itemsCount
                      "
                      :positions="automaticTable.state.positions"
                      :queue-busy="resourceQueue.busy.value"
                      :queue-order="
                        resourceQueue.order.value ??
                        (sortBoardAndProductionByStart &&
                        resourceQueue.displayOrder.value
                          ? resourceQueue.displayOrder.value
                          : automaticTable.state.sort.length === 0
                            ? resourceQueue.confirmedOrder.value
                            : null)
                      "
                      :queue-start="savedQueueStart"
                      :queue-start-before="resourceQueue.queueStartBefore.value"
                      :search-value="automaticTable.state.searchString"
                      :selected-columns="
                        isOpen
                          ? settingsState.selectedColumns
                          : excelSelection.automatic
                      "
                      :sort-arr="visibleColumns"
                      :sort-by-start-time="sortBoardAndProductionByStart"
                      :total-info="totalInfoWithBoardTasks"
                      @queue-operation-completed="
                        resourceQueue.refreshAfterCompletion
                      "
                      @queue-start-change="handleMoveQueueStart"
                      @reorder-production-tasks="handleReorderProductionTasks"
                      @resource-queue-move="moveLocalQueueByDrag"
                      @unmount-change-equipment="handleChangeEquipment"
                      @unmount-change-executer="
                        (operationPosId, userId, _label, assignmentId) =>
                          handleChangeResponsible(
                            automaticTable,
                            operationPosId,
                            userId,
                            assignmentId
                          )
                      "
                      @unmount-changed-idx="unmountChangeIndex"
                      @unmount-decompose="openDecompositionModal"
                      @unmount-edit-start-time="openManualStartTimeModal"
                      @unmount-scroll="
                        !isNavigatingQueueViolation &&
                          automaticTable.callPagination($event)
                      "
                      @unmount-search="automaticTable.handleSearch"
                      @unmount-sort="automaticTable.handleSort"
                      @unmount-split-operation="openOperationSplitModal"
                    >
                      <template #additional-row="{ id, index, columns }">
                        <ExecutorBoardTaskRows
                          :columns="columns"
                          :executor-id="Number(props.userId)"
                          :executor-name="userLogin"
                          :offset="index"
                          :queue-busy="resourceQueue.busy.value"
                          :rows="boardTaskRowsById.get(id) || []"
                          :selected-columns="
                            isOpen
                              ? settingsState.selectedColumns
                              : excelSelection.automatic
                          "
                          @edit-start-time="openBoardStartTime"
                          @open-task="openBoardTask"
                        />
                      </template>
                    </ExecutiveContent>
                    <div class="task-by-user__export-actions no-print">
                      <HtmlTablePrintControl
                        id="task-by-user-print-automatic"
                        button-size="small"
                        class="task-by-user__button"
                        data-testid="TaskByUser-Content-List-AutomaticExecutiveContent-PrintButton"
                        data-tour-id="TaskByUser-PrintButton"
                        print-target="#task-by-user-automatic-print-content"
                        selection-key="views/Production/ProductionTask/TaskByUser:print:2"
                        side-panel-container=".task-by-user__excel-layout"
                        :column-definitions="
                          automaticExecutiveContent?.excelColumnDefinitions ??
                          {}
                        "
                        :disabled="automaticTable.state.loader || isOpen"
                        :print-action="
                          columns =>
                            handlePrint(
                              columns,
                              'task-by-user-automatic-print-content'
                            )
                        "
                      />

                      <TableExcelExportControl
                        ref="automaticExcelExport"
                        data-testid="TaskByUser-automatic-ExcelExport"
                        data-tour-id="TaskByUser-automatic-ExcelExport"
                        selection-key="views/Production/ProductionTask/TaskByUser:excel:2"
                        side-panel-container=".task-by-user__excel-layout"
                        side-panel
                        :column-definitions="
                          automaticExecutiveContent?.excelColumnDefinitions ??
                          {}
                        "
                        :create-request="
                          automaticTable.createExcelExportRequest
                        "
                        :disabled="
                          automaticTable.state.loader ||
                          isOpen ||
                          calcTypeSelection === 'board'
                        "
                        :disabled-reason="
                          calcTypeSelection === 'board'
                            ? 'Экспорт Excel доступен только для производственных заданий'
                            : 'Дождитесь загрузки таблицы и закройте настройки видимости'
                        "
                        @selection-change="
                          excelSelection.automatic =
                            $event as Set<tablesEnumConfig>
                        "
                      />
                    </div>
                  </div>
                </div>
              </Accordion>
            </div>
          </div>

          <ShiftTransition>
            <TableSettings
              v-if="isOpen"
              class="task-by-user__select"
              :check-columns="settingsState.selectedColumns"
              :columns="settingsState.exportColumns"
              :disabled-actions="isSending"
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

        <ModalOneProductionTaskNew
          :id="decompositionModal.productionTaskId"
          decomposition-only
          :initial-split-entity-id="decompositionModal.entityId"
          :initial-split-operation-position-id="
            decompositionModal.operationPositionId
          "
          :open="decompositionModal.isOpen"
          :operation-split-only="decompositionModal.operationSplitOnly"
          @unmount-close="closeDecompositionModal"
          @unmount-updated="handleProductionTaskUpdated"
        />

        <ManualStartTimeModal
          use-work-calendar
          :can-make-automatic="!manualStartTimeModal.queueEnabled"
          :initial-additional-hours="
            manualStartTimeModal.initialAdditionalHours
          "
          :is-manual-start-time="manualStartTimeModal.isManualStartTime"
          :open="manualStartTimeModal.isOpen"
          :queue-enabled="manualStartTimeModal.queueEnabled"
          :queue-snapshot="resourceQueue.snapshot.value"
          :start-time="manualStartTimeModal.startTime"
          :submitting="resourceQueue.busy.value"
          @make-automatic="makeSelectedWorkAutomatic"
          @queue-reset="resetSelectedOperation"
          @queue-submit="submitLocalQueue"
          @unmount-close="closeManualStartTimeModal"
          @unmount-submit="submitManualStartTime"
        />
        <ManualStartTimeModal
          title="Начало работ по задаче"
          use-work-calendar
          :can-make-automatic="!boardStartTimeTask?.isAutomaticStartTime"
          :is-manual-start-time="boardStartTimeTask?.isManualStartTime"
          :open="Boolean(boardStartTimeTask)"
          :queue-enabled="boardStartTimeTask?.isAutomaticStartTime"
          :queue-snapshot="resourceQueue.snapshot.value"
          :show-reset="Boolean(boardStartTimeTask?.isAutomaticStartTime)"
          :start-time="boardStartTimeTask?.startTimeValue ?? null"
          :submitting="isBoardStartTimeSaving || resourceQueue.busy.value"
          @make-automatic="makeBoardTaskAutomatic"
          @queue-reset="resetSelectedBoardTask"
          @queue-submit="submitBoardQueue"
          @unmount-close="closeBoardStartTime"
          @unmount-submit="submitBoardStartTime"
        />
      </div>
      <ProjectPage
        v-if="boardTaskProjectId"
        :key="boardTaskProjectId"
        modal-only
        :modal-project-id="boardTaskProjectId"
      />
      <ExecutorBoardTaskPreview
        v-if="readOnlyBoardTask"
        :task="readOnlyBoardTask"
        @close="readOnlyBoardTaskId = null"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import type {
  ResourceQueueDrag,
  ResourceQueueRef
} from '@/api/interface/resource-queue-snapshot';

import type { TaskByUserTable } from './interfaces/task-by-user-table';
import { useTaskBoardStore } from '@/stores/task-board';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import { usePermissionsStore } from '@/stores/permissions';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { IS_BOARD_SERVICE_ENABLED } from '@/utils/development-services';
import type { IManualStartTimeEditorState } from '@/components/ProductionTask/interface/manual-start-time-modal';
import type { ITaskByUserPageProps } from './interface/task-resource-page';
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import { isProductionTaskCompletionColumn } from '@/utils/production-task-completion-columns';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  useTemplateRef,
  watch
} from 'vue';
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { printTableSafely } from '@/utils/print/print-html-safely';
import BasePage from '@/components/BasePage/BasePage.vue';
import ExecutiveContent from '@/components/ProductionTask/ExecutiveContent.vue';
import QueueViolationNotice from '@/components/ProductionTask/QueueViolationNotice.vue';
import ManualStartTimeModal from '@/components/ProductionTask/ManualStartTimeModal.vue';
import { useResourceProductionQueue } from '@/components/ProductionTask/composables/use-resource-production-queue';

import {
  Button as YButton,
  ButtonTypeEnum,
  Tooltip as YTooltip
} from '@pksep/yui';
import { PRODUCTION_TASK_START_TIME_UPDATE_POLICY } from '@/utils/permissions/permission-policies';
import {
  ReorderProductionTasksDtoZodType,
  type IWorkloadByOperationData,
  WorkStartCalcTypeFilter,
  StockOrderType,
  calculateEndDate,
  calculateStartDate,
  createCorrectColumnConfig,
  tablesEnumConfig
} from '@pksep/zod-shared';
import useCalendar from '@/extensions/use-calendar';
import Loader from '@/UI/Loader.vue';
import { isClientError } from '@pksep/reqi';
import useProductionTask from '@/api/production-task';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import Accordion from '@/UI/Accordion/Accordion.vue';
import WorkloadExecuterTable from '@/components/ProductionTask/Workload/WorkloadExecuterTable.vue';
import useWorkloadExecuterTable from '@/components/ProductionTask/Workload/extension/use-workload-executer-table';
import {
  taskByUserColumnTourSelectors,
  taskByUserFooterTourSelectors,
  taskByUserTour
} from '@/views/Production/ProductionTask/task-by-user.tour';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import useSelectTablePrint from '@/UI/ExportTable/extensions/use-export-table';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import { ITableConfigItem } from '@/stores/interfaces/tables';
import SettingsChip from '@/UI/Chips/SettingsChip/SettingsChip.vue';
import TableSettings from '@/UI/Table/TableSettings.vue';
import ViewportTableControls from './ViewportTableControls.vue';
import { ITableSettingsItems } from '@/UI/Table/interface';
import { createOrderedTour } from '@/extensions/tour/create-ordered-tour';
import { useTour } from '@/extensions/use-tour';
import useTaskByUserTable from '@/views/Production/ProductionTask/extensions/use-task-by-user-table';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import ExecutorBoardTaskRows from './ExecutorBoardTaskRows.vue';
import { useExecutorBoardTasks } from './extensions/use-executor-board-tasks';
import {
  addExecutorBoardTaskWorkload,
  getExecutorBoardTaskRows
} from './utils/executor-board-task-rows';
import type {
  IExecutorBoardTask,
  IExecutorBoardTaskRow
} from './interface/executor-board-tasks';
import FilterStartTime from '@/UI/Filters/FilterStartTime.vue';
import { useWorkStartCalcFilter } from './extensions/use-work-start-calc-filter';
import { includesBoardTasksByCalcType } from '@/utils/work-start-calc-filter';

const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);

const ProjectPage = defineAsyncComponent(
  () => import('@/views/TaskBoard/ProjectPage.vue')
);

const ExecutorBoardTaskPreview = defineAsyncComponent(
  () => import('./ExecutorBoardTaskPreview.vue')
);

const route = useRoute();
const resourceQueue = useResourceProductionQueue(
  () => ({
    entityType: StockOrderType.ass,
    resourceId: Number(route.params.userId)
  }),
  async (): Promise<void> => {
    await handleProductionTaskUpdated();
  }
);
const router = useRouter();
const {
  fetchGetStartTimeByUserID,
  fetchSetEquipmentToProductionTaskItem,
  fetchReorderProductionTasks,
  fetchSetOperationPositionStartTime,
  fetchResourceWorkCalendar,
  fetchSetStartTimeByUserId
} = useProductionTask();
const { isOpen, handleOpen, handleClose } = useSelectTablePrint();

const excelSelection = reactive({
  automatic: new Set<tablesEnumConfig>()
});
const automaticExcelExport = useTemplateRef<
  InstanceType<typeof TableExcelExportControl>
>('automaticExcelExport');
/** Настройка видимости и выбор Excel не должны занимать две боковые панели одновременно. */
watch(isOpen, opened => {
  if (opened) {
    automaticExcelExport.value?.closeColumnSelection();
  }
});

/** Печатает страницу производственных заданий по сотруднику в прежнем формате. */
const handlePrint = async (
  columnSelection: ReadonlySet<string>,
  printTargetId: string
): Promise<void> => {
  await printTableSafely({
    type: 'html',
    columnSelection,
    printable: printTargetId,
    contextSelectors: [
      '.task-by-user .base-page__title .base-title__title',
      '.task-by-user__content > .task-by-user__label'
    ],
    targetStyles: ['*'],
    documentTitle: 'Производственная задание',
    ignoreElements: [
      'task-by-user-print-automatic',
      'executive-table__th_mark',
      'executive-table__td_mark'
    ],
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.5;
        }
        .link {
          text-decoration: none !important;
        }
        .no-print {
          display: none !important;
        }
      }
    `
  });
};

const tableStore = useTablesStore();
const { configTables, isSending } = storeToRefs(tableStore);
const { fetchWorkload, state: stateWorkload } = useWorkloadExecuterTable();
const accordionOpenState = reactive({
  automatic: true
});
const queueTableContainer = useTemplateRef<HTMLDivElement>(
  'queueTableContainer'
);

const isNavigatingQueueViolation = ref(false);
const isFormingQueue = ref(false);
const decompositionModal = reactive({
  operationSplitOnly: false,
  operationPositionId: null as number | null,
  entityId: null as number | null,
  isOpen: false,
  productionTaskId: null as number | null
});
const manualStartTimeModal = reactive<IManualStartTimeEditorState>({
  assignmentId: null,
  isManualStartTime: false,
  isOpen: false,
  operationPositionId: null,
  startTime: null
});

const { date, handleChange } = useCalendar({
  defaultDate: new Date()
});

// Границу задаёт подтверждённое начало ресурса, включая поправку на рабочую смену.
const savedQueueStart = ref<Date | null>(null);
const pendingQueueStartSaves = ref(0);

const props = withDefaults(defineProps<ITaskByUserPageProps>(), {
  automaticEndDate: null,
  automaticStartDate: null,
  endDate: null,
  operationsEndDate: null,
  operationsStartDate: null,
  q: '',
  qAutomatic: '',
  qOperations: '',
  startDate: null,
  taskId: null,
  userId: null
});

const { selection: calcTypeSelection, filters: calcTypeFilters } =
  useWorkStartCalcFilter('workStartCalcType', true);

const automaticTable: TaskByUserTable = useTaskByUserTable({
  // Видимость и граница страниц совпадают с настоящими строками ExecutiveContent.
  getAdditionalQueueRows: () => boardTaskRows.value,
  getQueueCalendar: () => ({ dailyWorkMinutes: resourceQueue.workdays.value }),
  getQueueOrder: () =>
    resourceQueue.order.value ??
    (automaticTable.sortByStartTime.value && resourceQueue.displayOrder.value
      ? resourceQueue.displayOrder.value
      : automaticTable.state.sort.length === 0
        ? resourceQueue.confirmedOrder.value
        : null),
  filters: {
    /** Исключает ПЗ из строк, итогов, пагинации и экспорта при выборе задач досок. */
    get boardTasksOnly(): boolean {
      return calcTypeSelection.value === 'board';
    },
    /** Возвращает текущий фильтр для всех запросов таблицы. */
    get workStartCalcTypeFilter(): WorkStartCalcTypeFilter[] {
      // Таблица, пагинация и Excel всегда используют текущий выбор из URL.
      return calcTypeFilters.value;
    },
    endDate: props.automaticEndDate ?? props.operationsEndDate ?? props.endDate,
    q: props.qAutomatic || props.qOperations || props.q,
    queryEndDateKey: 'automaticEndDate',
    querySearchKey: 'qAutomatic',
    queryStartDateKey: 'automaticStartDate',
    queryReadyStartDateKey: 'automaticReadyStartDate',
    queryReadyEndDateKey: 'automaticReadyEndDate',
    readyStartDate:
      props.automaticReadyStartDate ??
      props.operationsReadyStartDate ??
      props.readyStartDate,
    readyEndDate:
      props.automaticReadyEndDate ??
      props.operationsReadyEndDate ??
      props.readyEndDate,
    startDate:
      props.automaticStartDate ?? props.operationsStartDate ?? props.startDate
  }
});

const automaticRange = automaticTable.range;
const boardTasks = useExecutorBoardTasks();

const sortBoardAndProductionByStart = automaticTable.sortByStartTime;

let boardPlanningRefreshPending = false;

/** Обновление задач подхватывает персональные даты и порядок после пересчёта доски. */
watch(
  () => boardTasks.state.tasks,
  async (tasks, previousTasks, onCleanup): Promise<void> => {
    const userId = Number(route.params.userId);
    const previous = new Map(previousTasks.map(task => [task.id, task]));
    const planningChanged =
      tasks.length !== previousTasks.length ||
      tasks.some(task => {
        const before = previous.get(task.id);

        return (
          !before ||
          task.columnStatus !== before.columnStatus ||
          task.timeNormMinutes !== before.timeNormMinutes ||
          task.startDate !== before.startDate ||
          task.dueDate !== before.dueDate ||
          task.assignees
            .map(item => item.userId)
            .sort()
            .join(',') !==
            before.assignees
              .map(item => item.userId)
              .sort()
              .join(',')
        );
      });
    // Неизменившийся ответ Board не отменяет ещё не обновлённые даты операций.
    boardPlanningRefreshPending ||= planningChanged;
    let cancelled = false;
    onCleanup((): void => {
      cancelled = true;
    });

    // Используем ту же проверку очереди, которая ожидает завершения её ревизии.
    try {
      const previousRevision = resourceQueue.confirmedRevision.value;
      await resourceQueue.refreshResetAvailability();
      // Уведомление Board могло прийти после первого чтения карточки задачи.
      if (
        previousRevision !== null &&
        previousRevision !== resourceQueue.confirmedRevision.value
      )
        boardPlanningRefreshPending = true;
      if (
        cancelled ||
        Number(route.params.userId) !== userId ||
        !boardPlanningRefreshPending
      )
        return;

      // Задача с новой нормой или статусом сдвигает и следующие операции ПЗ.
      await Promise.all([
        automaticTable.reload(userId, true),
        reloadStartTime(userId),
        reloadWorkload(userId)
      ]);
      if (!cancelled) boardPlanningRefreshPending = false;
    } catch {
      // При недоступной доске строки ПЗ продолжают обновляться своим загрузчиком.
    }
  }
);

const readOnlyBoardTaskId = ref<number | null>(null);
const readOnlyBoardTask = computed<IExecutorBoardTask | null>(
  () =>
    boardTasks.state.tasks.find(
      task => task.id === readOnlyBoardTaskId.value
    ) ?? null
);
const taskBoardStore = useTaskBoardStore();
const projectsStore = useTaskBoardProjectsStore();
const permissionsStore = usePermissionsStore();
/** Персональная дата ERP не меняет карточку задачи у других исполнителей. */
const scheduledBoardTasks = computed<IExecutorBoardTask[]>(() => {
  const settings = new Map(
    resourceQueue.tasks.value.map(task => [task.taskId, task])
  );
  return boardTasks.state.tasks.map(task => {
    const personal = settings.get(task.id);
    return personal
      ? {
          ...task,
          startDate: personal.startTime?.toISOString() ?? null,
          isAutomaticStartTime: true,
          isManualStartTime: personal.isManualStartTime
        }
      : task;
  });
});

const boardStartTimeTask = ref<IExecutorBoardTaskRow | null>(null);
const isBoardStartTimeSaving = ref(false);
/** Открывает общий календарь для разрешённого поля существующей задачи. */
const openBoardStartTime = async (
  row: IExecutorBoardTaskRow
): Promise<void> => {
  // Доступ к полю проверяет канонический API при сохранении. Отдельный справочник
  // пользователей Board не должен скрывать календарь доступной строки задачи.
  if (
    row.canReadTask === false ||
    !permissionsStore.canRequirement(PROJECTS_PERMISSIONS.update)
  )
    return;

  boardStartTimeTask.value = row;
  if (row.isAutomaticStartTime)
    await resourceQueue.load({ taskId: row.id, assignmentId: null });
};

/** Переводит задачу только текущего исполнителя, затем открывает её очередь. */
const makeBoardTaskAutomatic = async (): Promise<void> => {
  const selected = boardStartTimeTask.value;
  if (!selected) return;
  try {
    await resourceQueue.makeAutomatic({
      taskId: selected.id,
      assignmentId: null
    });
    if (boardStartTimeTask.value !== selected) return;
    const updated = boardTaskRows.value.find(row => row.id === selected.id);
    boardStartTimeTask.value = updated ?? {
      ...selected,
      isAutomaticStartTime: true,
      isManualStartTime: false
    };
    await resourceQueue.load({ taskId: selected.id, assignmentId: null });
  } catch (error) {
    showMessage(
      '',
      error instanceof Error
        ? error.message
        : 'Не удалось включить автоматический расчёт',
      'e'
    );
  }
};

/** Сохраняет место задачи в общей очереди наравне с производственными операциями. */
const submitBoardQueue = async (
  after: ResourceQueueRef | null
): Promise<void> => {
  const selected = boardStartTimeTask.value;
  if (!selected) return;
  try {
    await resourceQueue.move(
      { taskId: selected.id, assignmentId: null },
      after
    );
    boardStartTimeTask.value = null;
  } catch (error) {
    showMessage(
      '',
      error instanceof Error ? error.message : 'Не удалось изменить очередь',
      'e'
    );
    await resourceQueue.load({ taskId: selected.id, assignmentId: null });
  }
};

/** Закрывает черновик даты, когда сохранение завершено. */
const closeBoardStartTime = (): void => {
  if (!isBoardStartTimeSaving.value) boardStartTimeTask.value = null;
};

/** Меняет только startDate через штатную очередь сохранения карточки Board. */
const submitBoardStartTime = async (
  time: Date | null,
  additionalMinutes = 0
): Promise<void> => {
  const selected = boardStartTimeTask.value;

  if (
    !selected ||
    selected.canReadTask === false ||
    (!time && !selected.isAutomaticStartTime) ||
    isBoardStartTimeSaving.value ||
    !permissionsStore.canRequirement(PROJECTS_PERMISSIONS.update)
  )
    return;

  isBoardStartTimeSaving.value = true;

  try {
    if (selected.isAutomaticStartTime) {
      await resourceQueue.setTaskStart(selected.id, time, additionalMinutes);
      boardStartTimeTask.value = null;
      return;
    }
    // Читаем актуальные нормы исполнителя, включая закрытые и сокращённые дни.
    const days = await fetchResourceWorkCalendar({
      entityType: StockOrderType.ass,
      resourceId: Number(props.userId)
    });
    const calendar = {
      dailyWorkMinutes: Object.fromEntries(
        days.map(day => [day.workDate, day.minutes])
      )
    };
    // Сервер повторно проверяет назначение и право изменения поля задачи.
    const result = await taskBoardStore.updateTask(selected.id, {
      // Нормализация начала и прибавка совпадают с ручной датой операции ПЗ.
      startDate: calculateEndDate(
        additionalMinutes < 0
          ? calculateStartDate(time, -additionalMinutes, calendar)
          : calculateEndDate(time, additionalMinutes, calendar),
        0,
        calendar
      )
    });

    if (!result.ok) {
      showMessage('', result.message, 'e');
      return;
    }

    boardStartTimeTask.value = null;
    // Перечитывание обновляет сортировку, фильтры, строку и малую таблицу загрузки.
    await boardTasks.reload(Number(props.userId));
  } catch (error) {
    // Ошибка календаря оставляет выбранную дату в открытом редакторе для повтора.
    showMessage(
      '',
      error instanceof Error
        ? error.message
        : 'Не удалось сохранить начало работ',
      'e'
    );
  } finally {
    isBoardStartTimeSaving.value = false;
  }
};

// Подтверждение архивации открывается после закрытия карточки и очистки query.task.
// Сохраняем контекст до ухода со страницы, чтобы штатный ProjectPage завершил действие.
const boardTaskProjectId = ref<number | null>(null);

watch(
  () => [route.query.taskProject, route.query.task],
  () => {
    const projectId = Number(route.query.taskProject);
    const taskId = Number(route.query.task);

    if (
      Number.isSafeInteger(projectId) &&
      projectId > 0 &&
      Number.isSafeInteger(taskId) &&
      taskId > 0
    ) {
      boardTaskProjectId.value = projectId;
    }
  },
  { immediate: true }
);

/** Открывает штатную карточку без перехода на страницу проектов. */
const openBoardTask = async (row: IExecutorBoardTaskRow): Promise<void> => {
  if (!row.projectId) return;

  // Проекция планирования уже проверена сервером; она не открывает проект или API записи.
  if (
    row.canReadTask === false ||
    !permissionsStore.canRequirement(PROJECTS_PERMISSIONS.view)
  ) {
    readOnlyBoardTaskId.value = row.id;
    // Актуализируем описание и закрываем просмотр, если назначение/задача исчезли.
    await boardTasks.reload(Number(props.userId));
    return;
  }

  readOnlyBoardTaskId.value = null;

  // Сервер карточки повторно проверяет доступ к проекту и самой задаче.
  await router.push({
    query: {
      ...route.query,
      taskProject: String(row.projectId),
      task: String(row.id)
    }
  });
};

const executorWorkload = computed(() =>
  addExecutorBoardTaskWorkload(
    stateWorkload.items,
    scheduledBoardTasks.value,
    Number(props.userId),
    userLogin.value,
    automaticTable.state.data.user?.tabel
  )
);

const boardTaskRows = computed<IExecutorBoardTaskRow[]>(() => {
  // Задачи досок входят в «Все» и отдельный пункт «Доска задач».
  if (!includesBoardTasksByCalcType(calcTypeSelection.value)) return [];

  // Поиск и оба диапазона общей таблицы применяются также к задачам Board.
  return getExecutorBoardTaskRows(
    scheduledBoardTasks.value,
    automaticTable.state.searchString,
    automaticRange.value,
    automaticTable.requiredReadyRange.value,
    projectsStore.currentBoardUserId,
    resourceQueue.workdays.value
  ).filter(row =>
    calcTypeSelection.value === WorkStartCalcTypeFilter.automatic
      ? row.isAutomaticStartTime && !row.isManualStartTime
      : calcTypeSelection.value === WorkStartCalcTypeFilter.other
        ? !row.isAutomaticStartTime || row.isManualStartTime
        : true
  );
});

/** Передаёт ячейки конкретной задачи в её место общей таблицы за постоянное время. */
const boardTaskRowsById = computed<Map<number, IExecutorBoardTaskRow[]>>(
  () => new Map(boardTaskRows.value.map(row => [row.id, [row]]))
);

const totalInfoWithBoardTasks = computed(() => ({
  ...automaticTable.state.totalInfo,
  // Количества остаются производственными, время включает видимые задачи досок.
  timeToPrepare:
    automaticTable.state.totalInfo.timeToPrepare +
    boardTaskRows.value.reduce((sum, row) => sum + row.timeNormMinutes, 0)
}));

watch(
  () => route.query.task,
  () => {
    // Закрытие/переключение карточки также перечитывает окончательное состояние.
    void boardTasks.reload(Number(props.userId));
  }
);

watch(calcTypeSelection, async (): Promise<void> => {
  // Закрываем ранее открытый выбор колонок экспорта при переходе к задачам досок.
  if (calcTypeSelection.value === 'board') {
    automaticExcelExport.value?.closeColumnSelection();
  }

  // Новая группа загружается с первой страницы с пересчитанными сервером итогами.
  await automaticTable.reload(Number(route.params.userId));
});

watch(
  () => props.userId,
  userId => {
    // Смена исполнителя очищает прежние задачи до нового запроса.
    boardStartTimeTask.value = null;
    manualStartTimeModal.isOpen = false;
    manualStartTimeModal.operationPositionId = null;
    void boardTasks.reload(Number(userId));
  },
  { immediate: true }
);

const defaultExportColumns: ITableSettingsItems<tablesEnumConfig>[] = [
  { label: '№', field: tablesEnumConfig.number, position: 0 },
  { label: '№ ПЗ', field: tablesEnumConfig.productionTaskId, position: 1 },
  {
    label: 'Оборудование',
    field: tablesEnumConfig.responsibleEquipment,
    position: 2
  },
  {
    label: 'Исполнитель',
    field: tablesEnumConfig.responsibleUserName,
    position: 3
  },
  {
    label: 'Дата выполнения',
    field: tablesEnumConfig.productionTaskDueDate,
    position: 4
  },
  { label: 'Описание', field: tablesEnumConfig.description, position: 5 },
  {
    label: 'Создать отметку',
    field: tablesEnumConfig.createMarkLabel,
    position: 6
  },
  { label: 'Тип', field: tablesEnumConfig.entityType, position: 7 },
  { label: 'Изображение', field: tablesEnumConfig.image, position: 8 },
  { label: 'Обозначение', field: tablesEnumConfig.designation, position: 9 },
  { label: 'Наименование', field: tablesEnumConfig.name, position: 10 },
  {
    label: 'Время изг. дефицитных Д/СБ',
    field: tablesEnumConfig.deficitChildCreateTime,
    position: 11
  },
  {
    label: 'Начало работ по операции',
    field: tablesEnumConfig.startTime,
    position: 12
  },
  {
    label: 'Просрочка готовности начала работ, чч:мм',
    field: tablesEnumConfig.workStartReadinessDelay,
    position: 13
  },
  {
    label: 'Просрочка расчетного начала работ, чч:мм',
    field: tablesEnumConfig.calculatedStartTimeDelay,
    position: 15
  },
  {
    label: 'Дата требуемой готовности на операцию',
    field: tablesEnumConfig.calculatedCreateTime,
    position: 16
  },
  {
    label: 'Требуемое время готовности',
    field: tablesEnumConfig.entityCalculatedCreateTimeColumn,
    position: 17
  },
  {
    label: 'Дата изготовления на операцию',
    field: tablesEnumConfig.calculateNeedsTime,
    position: 18
  },
  {
    label: 'Дельта по времени',
    field: tablesEnumConfig.deltaTime,
    position: 19
  },
  {
    label: 'Просрочка изготовления, чч:мм',
    field: tablesEnumConfig.productionDelay,
    position: 20
  },
  {
    label: 'Кол-во заказанное по ПЗ',
    field: tablesEnumConfig.orderedByProduction,
    position: 21
  },
  {
    label: 'Осталось сделать',
    field: tablesEnumConfig.remainingByProductionTask,
    position: 22
  },
  {
    label: 'Время на изготовление чч:мм',
    field: tablesEnumConfig.timeToProduction,
    position: 23
  },
  {
    label: 'Предыдущая операция',
    field: tablesEnumConfig.prevOperation,
    position: 24
  },
  {
    label: 'Текущая операция',
    field: tablesEnumConfig.currentOperation,
    position: 25
  },
  {
    label: 'Следующая операция',
    field: tablesEnumConfig.nextOperation,
    position: 26
  }
];

const taskByUserDefaultColumnOrder = defaultExportColumns
  .map(column => column.field)
  .filter((field): field is tablesEnumConfig => field !== undefined);

const settingsState = reactive<{
  exportColumns: ITableSettingsItems<tablesEnumConfig>[];
  selectedColumns: Set<tablesEnumConfig>;
}>({
  exportColumns: [],
  selectedColumns: new Set()
});

const automaticExecutiveContent = useTemplateRef('automaticExecutiveContent');

/** Показывает сдвиг только для сохранённой даты и после обновления всей очереди. */
const delayedQueueStart = computed(() => {
  const saved = savedQueueStart.value;
  const calculated = resourceQueue.calculatedStart.value;
  if (!saved || !calculated || pendingQueueStartSaves.value) return null;

  // Календарь и текст показывают даты с точностью до минуты.
  return Math.floor(calculated.time.getTime() / 60_000) >
    Math.floor(saved.getTime() / 60_000)
    ? calculated
    : null;
});

/** Формулирует причину, переданную вместе с датой предпросмотра. */
const queueStartDelayReason = computed<string>(() => {
  const delay = delayedQueueStart.value?.delay;
  if (!delay) return '';

  if (delay.type === 'cnc')
    return `Время занято операцией ЧПУ № ${delay.operationPositionId} по ПЗ № ${delay.productionTaskId}.`;
  if (delay.type === 'operation')
    return `Время занято операцией № ${delay.operationPositionId} по ПЗ № ${delay.productionTaskId}.`;

  return delay.type === 'calendar'
    ? 'Дата учитывает рабочий календарь исполнителя.'
    : 'Дата учитывает закреплённое место первой работы в очереди.';
});

const orderedTaskByUserTour = computed(() =>
  createOrderedTour({
    columnSelectors: taskByUserColumnTourSelectors,
    footerSelectors: taskByUserFooterTourSelectors,
    orderedColumns: visibleColumns.value,
    tour: taskByUserTour
  })
);

const { startThisTour: startTour } = useTour(
  'task-by-user',
  orderedTaskByUserTour
);

const isPageLoading = computed<boolean>(
  () => automaticTable.state.loader || isFormingQueue.value
);

const userLogin = computed<string>(() => {
  // Все типы расчёта приходят одним ответом.
  return automaticTable.state.data.user?.login || '';
});

/** Возвращает операции исполнителя из общего источника таблицы загруженности. */
const resourceOperations = computed<IWorkloadByOperationData[]>(() => {
  // Загруженность включает и закреплённые типы, и операции фактических заданий.
  const workload = stateWorkload.data.find(
    item => Number(item.responsibleInfo.id) === Number(route.params.userId)
  );

  // Сохраняем названия и порядок API, исключая только некорректные ссылки.
  return (workload?.operationWorkload ?? []).filter(
    operation =>
      Number.isInteger(Number(operation.typeOperationId)) &&
      Number(operation.typeOperationId) > 0
  );
});

/**
 * Создает независимую копию дефолтных колонок экспорта.
 * @returns Колонки в базовом порядке.
 */
const cloneDefaultExportColumns =
  (): ITableSettingsItems<tablesEnumConfig>[] => {
    // Копия нужна, чтобы state не мутировал общий дефолтный массив.
    return defaultExportColumns.map(column => ({ ...column }));
  };

/**
 * Возвращает конфиг текущей таблицы с учетом поля position.
 * @returns Конфиг таблицы производственных заданий по пользователю.
 */
const getTaskByUserConfig = (): ITableConfigItem[] => {
  const columns = (configTables.value?.production_task_by_user ?? []).filter(
    item => !isProductionTaskCompletionColumn(item.columnName)
  );

  if (columns.length === 0) return [];

  // Новая колонка появляется рядом с исполнителем, не сбрасывая сохранённую видимость.
  const savedFields = new Set(columns.map(column => column.columnName));
  const referenceColumns = taskByUserDefaultColumnOrder.filter(
    field =>
      field === tablesEnumConfig.responsibleEquipment || savedFields.has(field)
  );

  return createCorrectColumnConfig(columns, referenceColumns);
};

/**
 * Сортирует конфиг таблицы по сохраненному position.
 * @param config - Конфиг таблицы.
 * @returns Отсортированный конфиг.
 */
const sortTableConfigByPosition = (
  config: ITableConfigItem[]
): ITableConfigItem[] => {
  // Индекс нужен как fallback для старых записей без position.
  return config
    .map((item, index) => ({
      item,
      position: item.position ?? index
    }))
    .sort((firstItem, secondItem) => {
      // Сортируем по рассчитанной позиции.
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
  // Дефолтные колонки остаются источником label, idx и rowspan.
  const columnsByField = new Map(
    cloneDefaultExportColumns().map(column => [column.field, column])
  );

  // Использованные поля нужны, чтобы не продублировать колонки ниже.
  const usedFields = new Set<tablesEnumConfig>();

  // Сначала добавляем колонки, которые есть в сохраненном конфиге.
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
          position: configItem.position || index
        }
      ];
    }
  );

  // Новые дефолтные колонки, которых нет в сохраненном конфиге, добавляем в конец.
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
  config: ITableConfigItem[] = getTaskByUserConfig()
): void => {
  // Если конфига нет, возвращаем дефолтный порядок колонок.
  settingsState.exportColumns =
    config.length > 0
      ? createExportColumnsByConfig(config)
      : cloneDefaultExportColumns();
};

const sortedColumns = computed<ITableConfigItem[]>(() => {
  // visibleColumns и настройки используют одинаковую сортировку конфига.
  return sortTableConfigByPosition(getTaskByUserConfig());
});

const visibleColumns = computed<tablesEnumConfig[]>(() => {
  // Пока конфиг не загружен, используем дефолтный набор колонок.
  if (sortedColumns.value.length === 0) return taskByUserDefaultColumnOrder;

  // Поля из сохраненного конфига нужны, чтобы найти новые дефолтные колонки.
  const savedColumnFields = new Set(
    sortedColumns.value.map(item => item.columnName)
  );

  // Новые дефолтные колонки показываем, даже если старый configTable их еще не знает.
  const missedDefaultColumns = taskByUserDefaultColumnOrder.filter(
    column => !savedColumnFields.has(column)
  );

  // Отображаем только включенные пользователем колонки.
  const visibleSavedColumns = sortedColumns.value
    .filter(item => item.isShow)
    .map(item => item.columnName);

  // Сохраненный порядок пользователя не трогаем, недостающие колонки добавляем в конец.
  return [...visibleSavedColumns, ...missedDefaultColumns];
});

/**
 * Обрабатывает изменение порядка строк.
 */
const unmountChangeIndex = async (): Promise<void> => {
  // Текущая серверная логика изменения порядка отключена, показываем прежний feedback.
  showMessage('', 'Компонент перемещен успешно', 's');
};

/**
 * Меняет ответственного и обновляет общую таблицу.
 * @param table - Таблица, из которой пришло событие.
 * @param operationPosId - Id позиции операции.
 * @param userId - Id нового исполнителя.
 */
const handleChangeResponsible = async (
  table: TaskByUserTable,
  operationPosId: number,
  userId: number,
  assignmentId?: number | null
): Promise<void> => {
  // Сохраняем исполнителя через таблицу-источник.
  await table.changeResponsible(operationPosId, userId, assignmentId);

  // После смены исполнителя обновляем общую таблицу страницы.
  await reloadTables(Number(route.params.userId));

  // Последняя сущность с ручным началом могла перейти другому исполнителю.
  await resourceQueue.refreshResetAvailability();

  // Загрузка оборудования зависит от состава задач пользователя.
  await Promise.all([
    reloadStartTime(Number(route.params.userId)),
    reloadWorkload(Number(route.params.userId))
  ]);
};

/**
 * Обновляет выбранные колонки в настройках.
 * @param cols - Новый набор выбранных колонок.
 */
const unmountSelectColumn = (cols: Set<tablesEnumConfig>): void => {
  // TableSettings передает готовый Set выбранных колонок.
  settingsState.selectedColumns = cols;
};

/**
 * Закрывает настройки колонок без сохранения.
 */
const handleCloseSelectColumns = (): void => {
  // Сбрасываем временный выбор.
  settingsState.selectedColumns = new Set();

  // Закрываем панель настроек.
  handleClose();
};

/**
 * Сохраняет пользовательскую конфигурацию колонок.
 * @param results - Колонки из TableSettings в текущем порядке.
 */
const handleSaveConfig = async (
  results: ITableSettingsItems<tablesEnumConfig>[]
): Promise<void> => {
  const items: ITableConfigItem[] = [];

  results.forEach(item => {
    // Колонки без field не сохраняются в пользовательский configTable.
    if (item.field === undefined) return;

    // Сохраняем видимость и позицию колонки.
    items.push({
      columnName: item.field,
      isShow: settingsState.selectedColumns.has(item.field),
      position: item.position
    });
  });

  // Отправляем настройки в общий store таблиц.
  await tableStore.setConfigTable('production_task_by_user', items);

  // Закрываем панель после успешного сохранения.
  handleCloseSelectColumns();
};

/**
 * Заполняет выбранные колонки текущими видимыми колонками.
 */
const handleOpenSelectedVisible = (): void => {
  visibleColumns.value.forEach(item => {
    // Собираем список колонок, доступных в настройках.
    const existingColumns = settingsState.exportColumns.map(item => item.field);

    // Выбираем только те колонки, которые реально есть в настройках.
    if (existingColumns.includes(item)) {
      settingsState.selectedColumns.add(item);
    }
  });

  // Открываем боковую панель настроек.
  handleOpen();
};

/**
 * Обновляет дату и время начала работ.
 * @param newDate - Новая дата из календаря.
 */
const handleChangeDate = async (
  newDate: Date,
  preserveQueueDates = false,
  queueStartBefore?: ResourceQueueRef
): Promise<void> => {
  // Пустое значение сбрасывает дату в calendar composable.
  if (!newDate) {
    handleChange(null);
    return;
  }

  // Берем часы из выбранной даты.
  const hours = newDate.getHours();

  // Берем минуты из выбранной даты.
  const minutes = newDate.getMinutes();

  // Создаем нормализованную дату без лишних секунд и миллисекунд.
  const formattedDate = preserveQueueDates
    ? new Date(newDate)
    : new Date(
        newDate.getFullYear(),
        newDate.getMonth(),
        newDate.getDate(),
        hours,
        minutes
      );

  // Сравниваем с датой календаря, в том числе во время сохранения нового выбора.
  const currentTime = date.value?.getTime();
  if (
    !preserveQueueDates &&
    currentTime !== undefined &&
    Math.floor(currentTime / 60_000) === formattedDate.getTime() / 60_000
  )
    return;

  // Передаем дату в calendar composable.
  handleChange(formattedDate);

  pendingQueueStartSaves.value++;
  try {
    // Линия меняет границу поверх дат, календарь переносит всю очередь.
    await setTime(preserveQueueDates, queueStartBefore);
    // Общий сценарий обновляет также персональные даты задач после пересчёта очереди.
    await handleProductionTaskUpdated();
  } finally {
    pendingQueueStartSaves.value--;
  }
};

/** Сохраняет линию без сдвига работ и блокирует повторный перенос до ответа. */
const handleMoveQueueStart = async (
  newDate: Date,
  before?: ResourceQueueRef
): Promise<void> => {
  if (
    resourceQueue.busy.value ||
    resourceQueue.confirmedRevision.value === null
  )
    return;

  resourceQueue.busy.value = true;
  try {
    await handleChangeDate(newDate, true, before);
  } finally {
    resourceQueue.busy.value = false;
  }
};

/** Сохраняет оборудование выбранной операции через штатный API назначения. */
const handleChangeEquipment = async (
  operationPosId: number,
  equipmentId: number,
  assignmentId?: number | null
): Promise<void> => {
  const position = automaticTable.state.positions.find(
    item =>
      item.operationPositionId === operationPosId &&
      (item.assignmentId ?? null) === (assignmentId ?? null)
  );

  if (!position || position.responsibleEquipment?.id === equipmentId) return;

  try {
    // Передаём assignmentId, чтобы менять только выбранную долю операции.
    await fetchSetEquipmentToProductionTaskItem(
      operationPosId,
      equipmentId,
      assignmentId
    );
    await handleProductionTaskUpdated();
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

/**
 * Сохраняет время начала работ пользователя.
 */
const setTime = async (
  preserveQueueDates = false,
  queueStartBefore?: ResourceQueueRef
): Promise<void> => {
  const userId = Number(route.params.userId);
  const requestedTime = date.value.getTime();

  try {
    // Сохраняем выбранное время для пользователя.
    const saved = await fetchSetStartTimeByUserId({
      userId,
      time: date.value.toISOString(),
      ...(preserveQueueDates
        ? {
            preserveQueueDates: true,
            queueRevision: resourceQueue.confirmedRevision.value,
            ...(queueStartBefore ? { queueStartBefore } : {})
          }
        : {})
    });

    // Запоздалый ответ не меняет другого пользователя или более новый выбор.
    if (
      Number(route.params.userId) !== userId ||
      date.value?.getTime() !== requestedTime
    ) {
      return;
    }

    // Сервер мог перенести начало на доступное время по рабочему календарю.
    date.value = new Date(saved.time);
    savedQueueStart.value = date.value;

    if (date.value.getTime() !== requestedTime) {
      showMessage(
        '',
        `По рабочему календарю начало работ перенесено на ${getLocalDateAndTime(date.value, true)} (местное время).`,
        'i'
      );
    }
  } catch (error) {
    // После ошибки возвращаем календарю подтверждённое начало текущей очереди.
    if (
      savedQueueStart.value &&
      Number(route.params.userId) === userId &&
      date.value?.getTime() === requestedTime
    ) {
      date.value = savedQueueStart.value;
    }

    // Клиентскую ошибку показываем пользователю.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку пробрасываем выше.
    throw error;
  }
};

/**
 * Перезагружает загрузку оборудования.
 * @param userId - Id пользователя из маршрута.
 */
const reloadWorkload = async (userId: number): Promise<void> => {
  // Без пользователя запрос загрузки оборудования не нужен.
  if (!userId) return;

  // Загрузка оборудования остается общей для страницы.
  await fetchWorkload(StockOrderType.ass, {
    userId
  });
};

/** Показывает начало автоматической очереди или доступной смены по календарю. */
const reloadStartTime = async (userId: number): Promise<void> => {
  const res = await fetchGetStartTimeByUserID(userId);

  // Не применяем ответ старого пользователя после перехода на другую страницу.
  if (Number(route.params.userId) !== userId) return;

  // Сервер учитывает рабочий календарь и нерабочие дни выбранного сотрудника.
  if (res?.time) date.value = new Date(res.time);
  savedQueueStart.value = res?.id && res.time ? new Date(res.time) : null;
};

watch(
  () => route.params.userId,
  (userId): void => {
    // При переходе между ресурсами убираем прежнюю границу до ответа по новому.
    savedQueueStart.value = null;
    handleChange(null);
    if (userId) void reloadStartTime(Number(userId));
  }
);

/** Перечитывает календарь и задания после штатного пересчёта нормы дня. */
const refreshAfterWorkdayChange = async (): Promise<void> => {
  // Норма дня меняет интервалы операций и задач одной персональной очереди.
  const userId = Number(route.params.userId);
  await Promise.all([reloadStartTime(userId), handleProductionTaskUpdated()]);
};

/** Показывает созданную задачу и её часы без ожидания фонового обновления. */
const handleWorkloadTaskCreated = async (): Promise<void> => {
  // Задача может находиться на доске, которая ещё не открывалась в текущем store.
  await Promise.all([
    refreshAfterWorkdayChange(),
    boardTasks.reload(Number(route.params.userId))
  ]);
};

/**
 * Перезагружает общую таблицу страницы.
 * @param userId - Id пользователя из маршрута.
 */
const reloadTables = async (userId: number): Promise<void> => {
  // Без пользователя таблицы не перезагружаем.
  if (!userId) return;

  // Один запрос возвращает все типы расчёта с общими итогами.
  await automaticTable.reload(userId);
};

/**
 * Открывает общий редактор ручного начала для операции любого типа.
 * @param operationPositionId - Id позиции операции.
 * @param startTime - Текущее начало работ.
 * @param isManualStartTime - Признак уже сохранённого переопределения.
 * @param assignmentId - Доля текущего исполнителя для разделённой операции.
 * @param initialAdditionalHours - Положительная просрочка готовности, округлённая вверх до сотых часа.
 * @param queueEnabled - Разрешён ли выбор места в автоматической очереди сотрудника.
 */
const openManualStartTimeModal = async (
  operationPositionId: number,
  startTime: Date | string | null,
  isManualStartTime: boolean,
  assignmentId: number | null = null,
  initialAdditionalHours?: number,
  queueEnabled = false
): Promise<void> => {
  // Сохраняем контекст строки до открытия модального окна.
  manualStartTimeModal.operationPositionId = operationPositionId;
  manualStartTimeModal.assignmentId = assignmentId;
  manualStartTimeModal.startTime = startTime;
  manualStartTimeModal.isManualStartTime = isManualStartTime;
  manualStartTimeModal.initialAdditionalHours = initialAdditionalHours;
  manualStartTimeModal.queueEnabled = queueEnabled;
  manualStartTimeModal.isOpen = true;
  // Для остальных типов читаем даты всех работ без включения строки в очередь.
  try {
    if (queueEnabled)
      await resourceQueue.load({ operationPositionId, assignmentId });
  } catch (error) {
    if (queueEnabled) closeManualStartTimeModal();
    showMessage(
      '',
      isClientError(error) ? error.message : 'Не удалось загрузить очередь',
      'e'
    );
  }
};

/** Явно переводит только выбранную персональную работу в автоматическую очередь. */
const makeSelectedWorkAutomatic = async (): Promise<void> => {
  if (!manualStartTimeModal.operationPositionId || resourceQueue.busy.value)
    return;
  const source: ResourceQueueRef = {
    operationPositionId: manualStartTimeModal.operationPositionId,
    assignmentId: manualStartTimeModal.assignmentId
  };
  try {
    await resourceQueue.makeAutomatic(source);
    if (
      manualStartTimeModal.operationPositionId !== source.operationPositionId ||
      manualStartTimeModal.assignmentId !== source.assignmentId
    )
      return;
    manualStartTimeModal.queueEnabled = true;
    manualStartTimeModal.isManualStartTime = false;
    await resourceQueue.load(source);
  } catch (error) {
    showMessage(
      '',
      error instanceof Error
        ? error.message
        : 'Не удалось включить автоматический расчёт',
      'e'
    );
  }
};

/** Сохраняет выбранную в модалке связь с предыдущей операцией. */
const submitLocalQueue = async (
  after: ResourceQueueRef | null
): Promise<void> => {
  if (!manualStartTimeModal.operationPositionId) return;
  try {
    await resourceQueue.move(
      {
        operationPositionId: manualStartTimeModal.operationPositionId,
        assignmentId: manualStartTimeModal.assignmentId
      },
      after
    );
    closeManualStartTimeModal();
  } catch (error) {
    showMessage(
      '',
      isClientError(error) ? error.message : 'Не удалось изменить очередь',
      'e'
    );
    await resourceQueue.load({
      operationPositionId: manualStartTimeModal.operationPositionId,
      assignmentId: manualStartTimeModal.assignmentId
    });
  }
};

/** Перенос строки изменяет только сборочную очередь текущего исполнителя. */
const moveLocalQueueByDrag = async (
  change: ResourceQueueDrag
): Promise<void> => {
  try {
    await resourceQueue.drag(change);
  } catch (error) {
    showMessage(
      '',
      isClientError(error)
        ? error.message
        : 'Не удалось переместить позицию. Порядок восстановлен.',
      'e'
    );
  }
};

/** Модальный сброс сохраняет настройки остальных операций, долей и задач. */
const resetSelectedOperation = async (): Promise<void> => {
  if (!manualStartTimeModal.operationPositionId || resourceQueue.busy.value)
    return;
  try {
    await resourceQueue.reset({
      operationPositionId: manualStartTimeModal.operationPositionId,
      assignmentId: manualStartTimeModal.assignmentId
    });
    closeManualStartTimeModal();
  } catch (error) {
    showMessage(
      '',
      isClientError(error)
        ? error.message
        : 'Не удалось сбросить начало выбранной операции',
      'e'
    );
  }
};

/** Снимает ручную дату и положение только открытой задачи текущего исполнителя. */
const resetSelectedBoardTask = async (): Promise<void> => {
  const selected = boardStartTimeTask.value;
  if (!selected || resourceQueue.busy.value || isBoardStartTimeSaving.value)
    return;
  try {
    await resourceQueue.reset({ taskId: selected.id, assignmentId: null });
    boardStartTimeTask.value = null;
  } catch (error) {
    showMessage(
      '',
      isClientError(error)
        ? error.message
        : 'Не удалось сбросить начало выбранной задачи',
      'e'
    );
  }
};

/** Одним действием расставляет все работы, включая скрытые фильтрами. */
const formExecutorQueue = async (): Promise<void> => {
  if (isFormingQueue.value || resourceQueue.busy.value) return;

  // Индикатор охватывает сохранение порядка, пересчёт и обновление строк.
  isFormingQueue.value = true;
  try {
    await resourceQueue.formExecutorQueue();
  } catch (error) {
    showMessage(
      '',
      isClientError(error) ? error.message : 'Не удалось сформировать ёлочку',
      'e'
    );
  } finally {
    isFormingQueue.value = false;
  }
};

/** Очищает все ручные даты и связи automatic-сборки выбранного исполнителя. */
const resetLocalQueue = async (): Promise<void> => {
  try {
    await resourceQueue.reset();
    closeManualStartTimeModal();
    boardStartTimeTask.value = null;
  } catch (error) {
    showMessage(
      '',
      isClientError(error) ? error.message : 'Не удалось сбросить очередь',
      'e'
    );
  }
};

/** Закрывает редактор и очищает контекст строки. */
const closeManualStartTimeModal = (): void => {
  // Следующее открытие не должно использовать данные предыдущей операции.
  manualStartTimeModal.isOpen = false;
  manualStartTimeModal.operationPositionId = null;
  manualStartTimeModal.assignmentId = null;
  manualStartTimeModal.startTime = null;
  manualStartTimeModal.isManualStartTime = false;
  manualStartTimeModal.initialAdditionalHours = undefined;
  manualStartTimeModal.queueEnabled = false;
};

/**
 * Сохраняет ручное начало либо сбрасывает его и перечитывает общую таблицу.
 * @param time - Новая дата или null для возврата в automatic-очередь.
 */
const submitManualStartTime = async (
  time: Date | null,
  additionalMinutes?: number
): Promise<void> => {
  // Без выбранной позиции запрос нельзя связать со строкой.
  if (!manualStartTimeModal.operationPositionId || resourceQueue.busy.value)
    return;

  resourceQueue.busy.value = true;

  try {
    // Сервер сохраняет дату и завершает пересчёт очереди в одной транзакции.
    await fetchSetOperationPositionStartTime({
      operationPositionId: manualStartTimeModal.operationPositionId,
      ...(manualStartTimeModal.assignmentId
        ? { assignmentId: manualStartTimeModal.assignmentId }
        : {}),
      time,
      ...(additionalMinutes ? { additionalMinutes } : {})
    });

    // После сохранения перечитываем общий список с актуальным началом работ.
    closeManualStartTimeModal();
    await handleProductionTaskUpdated();
  } catch (error) {
    // Ошибку валидации или конфликт типа операции показываем пользователю.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  } finally {
    resourceQueue.busy.value = false;
  }
};

/**
 * Открывает ПЗ сразу в режиме разделения выбранной сущности.
 * @param productionTaskId - Id родительского производственного задания.
 * @param entityPositionId - Id производственной позиции ass/metall для разделения.
 */
const openDecompositionModal = (
  productionTaskId: number,
  entityPositionId: number
): void => {
  // Сохраняем прежний сценарий разделения количества между ПЗ.
  decompositionModal.operationSplitOnly = false;
  // Разделение ПЗ не использует контекст отдельной операции.
  decompositionModal.operationPositionId = null;

  // Передаем модалке выбранное родительское ПЗ.
  decompositionModal.productionTaskId = productionTaskId;

  // Передаем сущность для автоматического открытия мастера разделения.
  decompositionModal.entityId = entityPositionId;

  // Показываем существующую модалку производственного задания.
  decompositionModal.isOpen = true;
};

/** Открывает существующую форму разделения операции без основной модалки ПЗ. */
const openOperationSplitModal = (
  productionTaskId: number,
  entityPositionId: number,
  operationPositionId: number
): void => {
  // Общее состояние хранит контекст только одного открытого сценария.
  decompositionModal.operationSplitOnly = true;
  // Сохраняем точную операцию строки до асинхронной загрузки ПЗ.
  decompositionModal.operationPositionId = operationPositionId;
  decompositionModal.productionTaskId = productionTaskId;
  decompositionModal.entityId = entityPositionId;
  decompositionModal.isOpen = true;
};

/** Закрывает модалку ПЗ и очищает выбранную строку. */
const closeDecompositionModal = (): void => {
  // Убираем предвыбор операции перед следующим открытием.
  decompositionModal.operationPositionId = null;
  // Сначала закрываем модалку, чтобы она больше не реагировала на выбранные id.
  decompositionModal.isOpen = false;

  // Очищаем выбранное ПЗ для следующего открытия.
  decompositionModal.productionTaskId = null;

  // Очищаем выбранную сущность для следующего открытия.
  decompositionModal.entityId = null;
};

/** Обновляет очередь пользователя после успешного изменения ПЗ. */
const handleProductionTaskUpdated = async (): Promise<void> => {
  // Получаем актуального пользователя из маршрута на момент завершения запроса.
  const userId = Number(route.params.userId);

  // Обновляем все видимые страницы без очистки строк и общего загрузчика.
  await automaticTable.reload(userId, true);

  // Ручные даты и порядок могли измениться вне видимой страницы таблицы.
  await resourceQueue.refreshResetAvailability();

  // После переноса или сброса меняются первая работа и агрегированная загрузка.
  await Promise.all([reloadStartTime(userId), reloadWorkload(userId)]);
};

/** Сохраняет глобальную перестановку и перечитывает общую очередь пользователя. */
const handleReorderProductionTasks = async (
  change: ReorderProductionTasksDtoZodType
): Promise<void> => {
  try {
    await fetchReorderProductionTasks(change);
    await handleProductionTaskUpdated();
    showMessage('', 'Порядок производственных заданий сохранён', 's');
  } catch (error) {
    await handleProductionTaskUpdated();

    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

/**
 * Приводит query-параметр к строке для сравнения дат маршрута.
 * @param value - Значение query-параметра из vue-router.
 * @returns Строковое значение или null, если параметр не задан.
 */
const normalizeQueryValue = (value: unknown): string | null => {
  // Массивы возможны при повторяющихся query-ключах, для фильтра даты берем первый элемент.
  if (Array.isArray(value)) return normalizeQueryValue(value[0]);

  // Пустые значения маршрута считаем отсутствующим фильтром.
  if (value === null || value === undefined) return null;

  // Остальные значения приводим к строке для стабильного сравнения.
  return String(value);
};

/**
 * Возвращает дату таблицы из query с поддержкой общего fallback-фильтра.
 * @param query - Query-параметры маршрута.
 * @param primaryKey - Основной ключ даты конкретной таблицы.
 * @param fallbackKey - Старый общий ключ даты страницы.
 * @returns Значение даты для таблицы или null.
 */
const getTableDateQueryValue = (
  query: Record<string, unknown>,
  primaryKey: string,
  fallbackKey: string
): string | null => {
  // Сначала читаем дату конкретной таблицы.
  const primaryValue = normalizeQueryValue(query[primaryKey]);

  // Если конкретная дата есть, общий fallback уже не влияет на эту таблицу.
  if (primaryValue !== null) return primaryValue;

  // Fallback нужен для старых ссылок со startDate/endDate.
  return normalizeQueryValue(query[fallbackKey]);
};

/**
 * Проверяет, изменился ли диапазон дат конкретной таблицы.
 * @param toQuery - Новые query-параметры маршрута.
 * @param fromQuery - Старые query-параметры маршрута.
 * @param startDateKey - Query-ключ начала диапазона таблицы.
 * @param endDateKey - Query-ключ конца диапазона таблицы.
 * @returns true, если хотя бы одна дата диапазона изменилась.
 */
const isTableDateRangeChanged = (
  toQuery: Record<string, unknown>,
  fromQuery: Record<string, unknown>,
  startDateKey: string,
  endDateKey: string
): boolean => {
  // Сравниваем эффективную дату начала с учетом fallback startDate.
  const startDateChanged =
    getTableDateQueryValue(toQuery, startDateKey, 'startDate') !==
    getTableDateQueryValue(fromQuery, startDateKey, 'startDate');

  // Сравниваем эффективную дату конца с учетом fallback endDate.
  const endDateChanged =
    getTableDateQueryValue(toQuery, endDateKey, 'endDate') !==
    getTableDateQueryValue(fromQuery, endDateKey, 'endDate');

  // Таблицу нужно обновлять, если изменилась любая граница диапазона.
  return startDateChanged || endDateChanged;
};

/**
 * Приводит параметр маршрута к строке для безопасного сравнения.
 * @param value - Значение params из vue-router.
 * @returns Строковое значение параметра или null.
 */
const normalizeRouteParam = (value: unknown): string | null => {
  // Повторяющиеся params нормализуем по первому значению.
  if (Array.isArray(value)) return normalizeRouteParam(value[0]);

  // Пустой параметр считаем отсутствующим.
  if (value === null || value === undefined) return null;

  // Сравнение выполняем строками, чтобы не смешивать id и NaN.
  return String(value);
};

/**
 * Проверяет, изменилась ли основная сущность страницы.
 * @param toParams - Новые params маршрута.
 * @param fromParams - Старые params маршрута.
 * @returns true, если нужно полностью пересобрать страницу.
 */
const isPageEntityChanged = (
  toParams: Record<string, unknown>,
  fromParams: Record<string, unknown>
): boolean => {
  // Смена ПЗ меняет данные общей таблицы.
  const taskChanged =
    normalizeRouteParam(toParams.taskId) !==
    normalizeRouteParam(fromParams.taskId);

  // Смена пользователя меняет заголовок, workload и общую таблицу.
  const userChanged =
    normalizeRouteParam(toParams.userId) !==
    normalizeRouteParam(fromParams.userId);

  // Полная перезагрузка нужна при изменении любой основной сущности.
  return taskChanged || userChanged;
};

/**
 * Перезагружает только таблицы с изменившимся диапазоном дат.
 * @param userId - Id пользователя из нового маршрута.
 * @param toQuery - Новые query-параметры маршрута.
 * @param fromQuery - Старые query-параметры маршрута.
 */
const reloadTablesByChangedDates = async (
  userId: number,
  toQuery: Record<string, unknown>,
  fromQuery: Record<string, unknown>
): Promise<void> => {
  const reloadPromises: Promise<void>[] = [];

  // Общую таблицу обновляем при изменении её диапазона дат.
  if (
    isTableDateRangeChanged(
      toQuery,
      fromQuery,
      'automaticStartDate',
      'automaticEndDate'
    )
  ) {
    reloadPromises.push(automaticTable.reload(userId));
  }

  // Если даты не менялись, запросы таблиц не нужны.
  await Promise.all(reloadPromises);
};

/**
 * Обрабатывает сворачивание общей таблицы всех типов расчёта.
 * @param isOpen - Текущее состояние accordion.
 */
const handleAutomaticAccordionToggle = (isOpen: boolean): void => {
  if (!isOpen) automaticExcelExport.value?.closeColumnSelection();
  // Синхронизируем локальное состояние открытия.
  accordionOpenState.automatic = isOpen;
};

/**
 * Сбрасывает состояние страницы.
 */
const reset = (): void => {
  // Закрываем мастер разделения и очищаем выбранные идентификаторы.
  closeDecompositionModal();

  // Закрываем модалки общей таблицы.
  automaticExecutiveContent.value?.unmountCloseModal();

  // Сбрасываем данные общей таблицы.
  automaticTable.reset();
};

watch(
  () => configTables.value?.production_task_by_user,
  config => {
    // При загрузке или сохранении настроек пересобираем порядок exportColumns.
    syncExportColumnsByConfig((config ?? []) as ITableConfigItem[]);
  },
  { deep: true, immediate: true }
);

watch(isOpen, () => {
  // При открытии выбираем текущие видимые колонки.
  if (isOpen.value) {
    handleOpenSelectedVisible();
    return;
  }

  // При закрытии сбрасываем временный выбор.
  handleCloseSelectColumns();
});

onBeforeRouteUpdate(async (to, from) => {
  const userId = Number(to.params.userId);

  // При смене ПЗ или пользователя нужна полная перезагрузка страницы.
  if (isPageEntityChanged(to.params, from.params)) {
    // Сбрасываем данные старого пользователя.
    reset();

    // Загружаем общую загрузку оборудования для нового пользователя.
    reloadWorkload(userId);

    // Сразу загружаем таблицы нового пользователя.
    await reloadTables(userId);
    return;
  }

  // При смене дат перезагружаем только таблицы, чьи даты реально изменились.
  await reloadTablesByChangedDates(userId, to.query, from.query);
});

onMounted(async () => {
  const userId = Number(route.params.userId);

  // Без userId возвращаем пользователя назад.
  if (!userId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  // Получаем сохраненное время начала работ.
  if (
    IS_BOARD_SERVICE_ENABLED &&
    permissionsStore.canRequirement(PROJECTS_PERMISSIONS.view)
  ) {
    // Общий справочник сопоставляет сессию ERP с Board ID для прав календаря.
    void projectsStore.loadUsers();
  }

  await reloadStartTime(userId);

  // Загружаем общую загрузку оборудования без ожидания открытия таблиц.
  reloadWorkload(userId);

  // Сразу загружаем общую таблицу страницы.
  await reloadTables(userId);
});

onUnmounted(() => {
  // Сбрасываем данные таблиц при уходе со страницы.
  reset();
});
</script>

<style scoped>
.task-by-user__queue-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

.task-by-user__queue-heading h3 {
  margin: 0;
  color: var(--text-primary);
  font-size: 18px;
  font-weight: var(--accordion-title-font-weight, 700);
}

.task-by-user__table-layout {
  /* Перестановка строк не должна переносить прокрутку вслед за якорем браузера. */
  overflow-anchor: none;
}

.task-by-user__table-layout
  :deep(.executive-table__row_result > .executive-table__td) {
  /* Внутренняя линия остаётся видимой при закреплении итогов и прокрутке таблицы. */
  box-shadow: inset 0 1px 0 var(--border-table);
}

@media screen {
  .task-by-user__table-layout {
    /* Вместе с полем аккордеона вмещает выступающую кнопку целиком. */
    padding-inline-start: 8px;
  }
}

.task-by-user__content,
.task-by-user__list {
  display: flex;
  flex-direction: column;
  overflow: auto;
  gap: 15px;

  --accordion-title-font-weight: 400;
}

.task-by-user__list {
  width: 100%;
}

.task-by-user__label {
  display: flex;
  font-size: 18px;
  gap: 10px;
  align-items: center;
}

.task-by-user__table-filter {
  display: flex;
  font-size: 18px;
  gap: 10px;
  align-items: flex-end;
}

.task-by-user__table-filter {
  flex-wrap: wrap;
  /* Календари и фильтр могут занимать несколько строк в узком окне. */
  max-height: none;
}

.task-by-user__settings {
  flex-shrink: 0;
}

.task-by-user__queue-start-status {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 14px;
}

.task-by-user__queue-action {
  flex-shrink: 0;
  min-height: 44px;
}

.task-by-user__queue-action-tooltip {
  display: inline-flex;
  flex-shrink: 0;
}

:global(.tooltip-yui-kit__hint[data-testid='TaskByUser-QueueActionTooltip']) {
  border-radius: 8px;
}

.task-by-user__operations {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  min-width: 0;
}

.task-by-user__operation {
  color: var(--text-brand);
  font-weight: 700;
  text-decoration: underline;
  overflow-wrap: anywhere;
}

.task-by-user__print-content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.task-by-user__employee {
  color: var(--text-brand);
  font-weight: 700;
}

.task-by-user__button {
  align-self: flex-start;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}

.task-by-user__accordion {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
}

.task-by-user__accordion_main {
  box-sizing: border-box;
  min-width: 0;
  max-width: none;
}

.task-by-user__row-table {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.task-by-user__row-table {
  align-items: flex-start;
}

.task-by-user__select {
  width: 312px;
  --export-table-offset: 489px;
}

.task-by-user__chip {
  padding: 9px;
  color: var(--text-secondary);
}

.task-by-user__date
  :is(button button, .time-picker-select-content .time-picker-select-clear) {
  display: none;
}

.task-by-user__excel-layout,
.task-by-user__table-layout {
  position: relative;
  min-width: 0;
}
.task-by-user__export-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  min-height: 32px;
  margin-top: 10px;
}
.task-by-user__excel-layout:has(
    > .table-excel-export-control__column-selection_side-panel
  )
  > .task-by-user__accordion_main {
  width: calc(100% - 322px);
  margin-right: 322px;
  min-width: 0;
}
.task-by-user__list {
  flex: 1 1 auto;
  min-width: 0;
  width: auto;
}

/* Общие правила для производственных строк и добавленных строк задач Board. */
:deep(.executive-table__description) {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
  overflow-wrap: anywhere;
}

:deep(.executive-table__td) {
  position: relative;
}

:deep(.executive-table__wrapper) {
  display: flex;
  justify-content: center;
}

:deep(.executive-table__badges .badges-text) {
  white-space: nowrap;
  hyphens: none;
}

:deep(.executive-table__table-image) {
  --width: 85px;
  --height: 76px;
}
</style>

<style src="./production-task-column-selection.css"></style>
