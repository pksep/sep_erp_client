<template>
  <BasePage
    class="task-by-equipment"
    data-testid="TaskByEquipment"
    @unmount-support="startTour"
  >
    <template #title> Производственные задания по оборудованию </template>

    <template #default>
      <ViewportTableControls :container="queueTableContainer" />
      <div
        id="task-by-equipment-content"
        class="task-by-equipment__content"
        data-testid="TaskByEquipment-Content"
      >
        <div
          class="task-by-equipment__label"
          data-testid="TaskByEquipment-Content-Label"
        >
          <div
            class="task-by-equipment__label-title"
            data-testid="TaskByEquipment-Content-Label-Title"
          >
            Оборудование:
          </div>

          <div
            class="task-by-equipment__equipment"
            data-testid="TaskByEquipment-Content-Label-Name"
            data-tour-id="TaskByEquipment-Label"
          >
            {{ equipmentName }}
          </div>
        </div>

        <div
          class="task-by-equipment__label"
          data-testid="TaskByEquipment-Content-LabelOperation"
          data-tour-id="TaskByEquipment-Operation"
        >
          <div class="task-by-equipment__label-title">Операция:</div>

          <div class="task-by-equipment__operations">
            <RouterLink
              v-for="operation in resourceOperations"
              :key="`${operation.typeOperationId}-${operation.operationName}`"
              class="task-by-equipment__operation"
              :to="{
                name: 'task-by-toperation-metalloworking',
                query: { tOperationId: operation.typeOperationId }
              }"
            >
              {{ operation.operationName }}
            </RouterLink>
            <span v-if="!resourceOperations.length">—</span>
          </div>
        </div>

        <!-- Загрузка оборудования предшествует фильтрам таблиц. -->
        <SectionBlock
          class="task-by-equipment__accordion"
          data-testid="TaskByEquipment-Content-Accordion"
          data-tour-id="TaskByEquipment-Accordion-Workload"
        >
          <template #title>Загрузка оборудования</template>

          <template #default>
            <WorkloadExecuterTable
              class="task-by-equipment__workload-table"
              data-testid="TaskByEquipment-Content-Accordion-WorkloadTable"
              hours-minutes-format
              show-start-workload
              :executers="stateWorkload.items"
              :is-loading="stateWorkload.isLoading"
              :type="StockOrderType.metall"
              @workday-updated="refreshAfterWorkdayChange"
            />
          </template>
        </SectionBlock>

        <Loader
          v-if="isPageLoading"
          class="task-by-equipment__loader"
          data-testid="TaskByEquipment-Loader"
        />

        <div class="task-by-equipment__row-table">
          <div
            class="task-by-equipment__list"
            data-testid="TaskByEquipment-Content-List"
          >
            <div class="task-by-equipment__excel-layout">
              <Accordion
                class="task-by-equipment__accordion-table"
                title="Производственные задания"
                :open="accordionOpenState.automatic"
                :type="AccordionTypeEnum.white"
                @unmount-toggle="handleAutomaticAccordionToggle"
              >
                <template #title>
                  <div class="task-by-equipment__queue-heading">
                    <h3>Производственные задания</h3>
                    <QueueViolationNotice
                      data-testid="TaskByEquipment-QueueViolation"
                      :container="queueTableContainer"
                      :disabled="
                        stateAutomatic.loader || resourceQueue.busy.value
                      "
                      :load-target="loadAutomaticQueueViolation"
                      :open-table="() => handleAutomaticAccordionToggle(true)"
                      :violation="stateAutomatic.data.queueViolation"
                      @busy-change="isNavigatingQueueViolation = $event"
                    />
                  </div>
                </template>
                <div
                  id="task-by-equipment-automatic-print-content"
                  class="task-by-equipment__print-content"
                >
                  <div class="task-by-equipment__table-filter">
                    <YCalendar
                      class="task-by-equipment__date"
                      data-testid="TaskByEquipment-Content-Automatic-DatePicter"
                      data-tour-id="TaskByEquipment-Filter-Automatic-Date"
                      title="Установка начала работ"
                      is-select-time
                      is-small
                      show-today-button
                      :set-date="date"
                      @change="handleChangeDate"
                    />

                    <YCalendar
                      data-testid="TaskByEquipment-Content-Automatic-Range"
                      data-tour-id="TaskByEquipment-Filter-Automatic-Range"
                      title="Начало работ по операции"
                      is-range
                      :range="rangeAutomatic"
                      @change="handleRangeAutomatic"
                    />
                    <YCalendar
                      data-testid="TaskByEquipment-Content-Automatic-ReadyRange"
                      data-tour-id="TaskByEquipment-Filter-Automatic-ReadyRange"
                      title="Дата требуемой готовности на операцию"
                      is-range
                      :range="requiredReadyRangeAutomatic"
                      @change="handleRequiredReadyRangeAutomatic"
                    />
                    <FilterStartTime
                      v-model="automaticCalcTypeSelection"
                      data-testid="TaskByEquipment-CalcTypeFilter"
                      data-tour-id="TaskByEquipment-Filter-CalcType"
                      :disabled="stateAutomatic.loader"
                    />

                    <YTooltip
                      class="task-by-equipment__queue-action-tooltip no-print"
                      data-testid="TaskByEquipment-QueueActionTooltip"
                      hint="Сбросить ручные даты и порядок текущего оборудования"
                      position="top-center"
                      :hint-gap="6"
                    >
                      <YButton
                        class="task-by-equipment__reset-queue no-print"
                        data-testid="TaskByEquipment-ResetQueue"
                        data-tour-id="TaskByEquipment-ResetQueue"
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
                      class="task-by-equipment__queue-action-tooltip no-print"
                      data-testid="TaskByEquipment-QueueActionTooltip"
                      hint="Расставить работы выбранного станка от установленного начала"
                      position="top-center"
                      :hint-gap="6"
                    >
                      <YButton
                        class="task-by-equipment__reset-queue no-print"
                        data-testid="TaskByEquipment-FormQueue"
                        data-tour-id="TaskByEquipment-FormQueue"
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
                        @click="formEquipmentQueue"
                      >
                        Сформировать ёлочку
                      </YButton>
                    </YTooltip>
                    <SettingsChip
                      v-model="isOpen"
                      class="task-by-equipment__settings no-print"
                      data-testid="TaskByEquipment-Content-Settings"
                      data-tour-id="TaskByEquipment-Filter-Settings"
                    />
                  </div>

                  <div
                    ref="queueTableContainer"
                    class="task-by-equipment__table-layout"
                  >
                    <ExecutiveEquipment
                      ref="automaticExecutiveEquipment"
                      class="task-by-equipment__table"
                      data-testid="TaskByEquipment-Content-List-AutomaticExecutiveEquipment"
                      tour-id-prefix="TaskByEquipment-AutomaticTable"
                      allow-operation-split
                      hours-minutes-format
                      manage-manual-start-time
                      resource-queue-enabled
                      :has-more-positions="
                        stateAutomatic.loader ||
                        stateAutomatic.tasks.length < stateAutomatic.itemsCount
                      "
                      :items="stateAutomatic.tasks"
                      :pagination-paused="
                        stateAutomatic.isRefreshing ||
                        isNavigatingQueueViolation
                      "
                      :queue-busy="
                        resourceQueue.busy.value ||
                        personalResourceQueue.busy.value
                      "
                      :queue-order="
                        personalResourceQueue.order.value ??
                        resourceQueue.order.value ??
                        (stateAutomatic.sort.length === 0
                          ? resourceQueue.displayOrder.value ??
                            resourceQueue.confirmedOrder.value
                          : null)
                      "
                      :queue-start="savedQueueStart"
                      :queue-start-before="resourceQueue.queueStartBefore.value"
                      :search-value="stateAutomatic.searchString"
                      :selected-columns="
                        isOpen
                          ? settingsState.selectedColumns
                          : printSelectionVisible.automatic
                            ? printSelection.automatic
                            : excelSelection.automatic
                      "
                      :sort-arr="visibleColumns"
                      :total-info="stateAutomatic.totalInfo"
                      @queue-operation-completed="
                        resourceQueue.refreshAfterCompletion
                      "
                      @queue-start-change="handleMoveQueueStart"
                      @reorder-production-tasks="handleReorderProductionTasks"
                      @resource-queue-move="moveLocalQueueByDrag"
                      @unmount-change-executer="
                        (operationPosId, equipmentId, _label, assignmentId) =>
                          handleChangeEquipment(
                            changeEquipmentAutomatic,
                            operationPosId,
                            equipmentId,
                            assignmentId
                          )
                      "
                      @unmount-change-idx="unmountChangeIndex"
                      @unmount-change-responsible="handleChangeResponsible"
                      @unmount-decompose="openDecompositionModal"
                      @unmount-edit-start-time="openManualStartTimeModal"
                      @unmount-paginate="paginateAutomatic"
                      @unmount-scroll="
                        !isNavigatingQueueViolation &&
                          callPaginationAutomatic($event)
                      "
                      @unmount-search="handleSearchAutomatic"
                      @unmount-sort="handleSortAutomatic"
                      @unmount-split-operation="openOperationSplitModal"
                    />
                    <div class="task-by-equipment__export-actions no-print">
                      <TableExcelExportControl
                        id="task-by-equipment-print-automatic"
                        ref="automaticPrintControl"
                        button-icon="printer"
                        button-label="Печать"
                        class="task-by-equipment__button"
                        data-testid="TaskByEquipment-Content-Automatic-ButtonPrint"
                        data-tour-id="TaskByEquipment-Automatic-Print"
                        selection-key="views/Production/ProductionTask/TaskByEquipment:print:2"
                        side-panel-container=".task-by-equipment__excel-layout"
                        submit-label="Печать"
                        side-panel
                        :column-definitions="automaticPrintColumnDefinitions"
                        :disabled="stateAutomatic.loader || isOpen || isSending"
                        :submit-selection="
                          columns =>
                            handlePrint(
                              'task-by-equipment-automatic-print-content',
                              columns
                            )
                        "
                        @selection-change="
                          printSelection.automatic =
                            $event as Set<tablesEnumConfig>
                        "
                        @selection-visibility-change="
                          printSelectionVisible.automatic = $event;
                          $event &&
                            automaticExcelExport?.closeColumnSelection();
                        "
                      />

                      <TableExcelExportControl
                        ref="automaticExcelExport"
                        data-testid="TaskByEquipment-automatic-ExcelExport"
                        data-tour-id="TaskByEquipment-automatic-ExcelExport"
                        disabled-reason="Дождитесь загрузки таблицы и закройте настройки видимости"
                        selection-key="views/Production/ProductionTask/TaskByEquipment:excel:2"
                        side-panel-container=".task-by-equipment__excel-layout"
                        side-panel
                        :column-definitions="
                          automaticExecutiveEquipment?.excelColumnDefinitions ??
                          {}
                        "
                        :create-request="createAutomaticExcelExportRequest"
                        :disabled="stateAutomatic.loader || isOpen"
                        @selection-change="
                          excelSelection.automatic =
                            $event as Set<tablesEnumConfig>
                        "
                        @selection-visibility-change="
                          $event &&
                            automaticPrintControl?.closeColumnSelection()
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
              class="task-by-equipment__select"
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
          :queue-snapshot="selectedResourceQueue.snapshot.value"
          :start-time="manualStartTimeModal.startTime"
          :submitting="selectedResourceQueue.busy.value"
          @make-automatic="makeSelectedWorkAutomatic"
          @queue-reset="resetSelectedOperation"
          @queue-submit="submitLocalQueue"
          @unmount-close="closeManualStartTimeModal"
          @unmount-submit="submitManualStartTime"
        />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import type {
  ResourceQueueDrag,
  ResourceQueueRef
} from '@/api/interface/resource-queue-snapshot';

import type { IManualStartTimeEditorState } from '@/components/ProductionTask/interface/manual-start-time-modal';
import type { ITaskByEquipmentPageProps } from './interface/task-resource-page';
import { isProductionTaskCompletionColumn } from '@/utils/production-task-completion-columns';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  nextTick,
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
import {
  createCorrectColumnConfig,
  getVisibleExcelColumnDefinitions,
  ProductionTaskEquipmentExcelExportColumnDefinitions,
  ProductionOperationType,
  ReorderProductionTasksDtoZodType,
  StockOrderType,
  type IWorkloadByOperationData,
  tablesEnumConfig,
  type ExcelExportColumnDefinition
} from '@pksep/zod-shared';
import ExecutiveEquipment from '@/components/ProductionTask/ExecutiveEquipment.vue';
import QueueViolationNotice from '@/components/ProductionTask/QueueViolationNotice.vue';
import ManualStartTimeModal from '@/components/ProductionTask/ManualStartTimeModal.vue';
import { useResourceProductionQueue } from '@/components/ProductionTask/composables/use-resource-production-queue';

import {
  Button as YButton,
  ButtonTypeEnum,
  Tooltip as YTooltip
} from '@pksep/yui';
import { usePermissionsStore } from '@/stores/permissions';
import { PRODUCTION_TASK_START_TIME_UPDATE_POLICY } from '@/utils/permissions/permission-policies';
import useCalendar from '@/extensions/use-calendar';
import useProductionTask from '@/api/production-task';
import { isClientError } from '@pksep/reqi';
import Accordion from '@/UI/Accordion/Accordion.vue';
import WorkloadExecuterTable from '@/components/ProductionTask/Workload/WorkloadExecuterTable.vue';
import useWorkloadExecuterTable from '@/components/ProductionTask/Workload/extension/use-workload-executer-table';
import {
  createTaskByEquipmentOrderedTourSelectors,
  taskByEquipmentColumnTourSelectors,
  taskByEquipmentTour
} from '@/views/Production/ProductionTask/task-by-equipment.tour';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import useSelectTablePrint from '@/UI/ExportTable/extensions/use-export-table';
import { ITableConfigItem } from '@/stores/interfaces/tables';
import SettingsChip from '@/UI/Chips/SettingsChip/SettingsChip.vue';
import TableSettings from '@/UI/Table/TableSettings.vue';
import { ITableSettingsItems } from '@/UI/Table/interface';
import { createOrderedTour } from '@/extensions/tour/create-ordered-tour';
import { useTour } from '@/extensions/use-tour';
import Loader from '@/UI/Loader.vue';
import useTaskByEquipmentTable from '@/views/Production/ProductionTask/extensions/use-task-by-equipment-table';
import FilterStartTime from '@/UI/Filters/FilterStartTime.vue';
import { useWorkStartCalcFilter } from './extensions/use-work-start-calc-filter';
import type { WorkStartCalcTypeFilter } from '@pksep/zod-shared';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import ViewportTableControls from './ViewportTableControls.vue';

const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);

const queueTableContainer = useTemplateRef<HTMLDivElement>(
  'queueTableContainer'
);

const isNavigatingQueueViolation = ref(false);
const isFormingQueue = ref(false);

const route = useRoute();
const permissionsStore = usePermissionsStore();
const resourceQueue = useResourceProductionQueue(
  () => ({
    entityType: StockOrderType.metall,
    resourceId: Number(route.params.equipmentId)
  }),
  async (): Promise<void> => {
    await handleProductionTaskUpdated();
  }
);
const personalQueueUserId = ref<number | null>(null);
const personalResourceQueue = useResourceProductionQueue(
  () => ({
    entityType: StockOrderType.ass,
    resourceId: personalQueueUserId.value ?? 0
  }),
  async (): Promise<void> => {
    await handleProductionTaskUpdated();
  }
);
/** Начало детали с ответственным редактируется в общей очереди сотрудника. */
const selectedResourceQueue = computed(() =>
  personalQueueUserId.value ? personalResourceQueue : resourceQueue
);
const router = useRouter();
const {
  fetchGetStartTimeDetalByEquipmentId,
  fetchReorderProductionTasks,
  fetchSetOperationPositionStartTime,
  fetchSetResponsibleToProductionTaskItem,
  fetchSetStartTimeDetalByEquipmentId
} = useProductionTask();
const { isOpen, handleOpen, handleClose } = useSelectTablePrint();
const { fetchWorkload, state: stateWorkload } = useWorkloadExecuterTable();

const excelSelection = reactive({
  automatic: new Set<tablesEnumConfig>()
});

// Выбор печати не сохраняется в configTable пользователя.
const printSelection = reactive({
  automatic: new Set<tablesEnumConfig>()
});

const printSelectionVisible = reactive({
  automatic: false
});

const automaticPrintControl = useTemplateRef<
  InstanceType<typeof TableExcelExportControl>
>('automaticPrintControl');

const automaticExcelExport = useTemplateRef<
  InstanceType<typeof TableExcelExportControl>
>('automaticExcelExport');
const taskByEquipmentDefaultColumnOrder: tablesEnumConfig[] = [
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
  tablesEnumConfig.material,
  tablesEnumConfig.workpieceParameters,
  tablesEnumConfig.startTime,
  tablesEnumConfig.workStartReadinessDelay,
  tablesEnumConfig.calculatedStartTimeDelay,
  tablesEnumConfig.calculatedCreateTime,
  tablesEnumConfig.entityCalculatedCreateTimeColumn,
  tablesEnumConfig.calculateNeedsTime,
  tablesEnumConfig.deltaTime,
  tablesEnumConfig.calculateAssembleTime,
  tablesEnumConfig.productionDelay,
  tablesEnumConfig.orderedByProduction,
  tablesEnumConfig.remainingByProductionTask,
  tablesEnumConfig.timeToProduction,
  tablesEnumConfig.prevOperation,
  tablesEnumConfig.currentOperation,
  tablesEnumConfig.nextOperation,
  tablesEnumConfig.totalTimePerItem,
  tablesEnumConfig.totalTime,
  tablesEnumConfig.totalRemainingTime
];

/** Настройка видимости и выбор Excel не должны занимать две боковые панели одновременно. */
watch(isOpen, opened => {
  if (opened) {
    automaticExcelExport.value?.closeColumnSelection();
    automaticPrintControl.value?.closeColumnSelection();
  }
});

/**
 * Печатает содержимое выбранного блока производственных заданий.
 * @param printTargetId Идентификатор блока для печати.
 */
const handlePrint = async (
  printTargetId: string,
  columns: string[]
): Promise<boolean> => {
  if (columns.length === 0) return false;

  if (!document.getElementById(printTargetId)) {
    showMessage('', 'Не удалось найти таблицу для печати', 'e');
    return false;
  }

  await printTableSafely({
    type: 'html',
    printable: printTargetId,
    columnSelection: new Set(columns),
    contextSelectors: [
      '.task-by-equipment .base-page__title .base-title__title',
      '.task-by-equipment__content > .task-by-equipment__label'
    ],
    targetStyles: ['*'],
    documentTitle: 'Производственное задание',
    ignoreElements: [
      'task-by-equipment-print-automatic',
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
        div.table__image-div img.table__image {
          object-fit: cover;
          width: 86px !important;
          height: 75px !important;
        }
        .executive-equipment__col_image,
        .executive-table__th_image {
          width: 140px !important;
        }
      }
    `
  });

  return true;
};

const tableStore = useTablesStore();
const { configTables, isSending } = storeToRefs(tableStore);
const accordionOpenState = reactive({
  automatic: true
});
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

const props = withDefaults(defineProps<ITaskByEquipmentPageProps>(), {
  automaticEndDate: null,
  automaticStartDate: null,
  endDate: null,
  equipmentId: null,
  operationsEndDate: null,
  operationsStartDate: null,
  q: '',
  qAutomatic: '',
  qOperations: '',
  startDate: null,
  taskId: null
});

const {
  selection: automaticCalcTypeSelection,
  filters: automaticCalcTypeFilters
} = useWorkStartCalcFilter('workStartCalcType');
const {
  range: rangeAutomatic,
  requiredReadyRange: requiredReadyRangeAutomatic,
  handleRequiredReadyRange: handleRequiredReadyRangeAutomatic,
  handleRange: handleRangeAutomatic,
  reset: resetAutomatic,
  createExcelExportRequest: createAutomaticExcelExportRequest,
  state: stateAutomatic,
  reload: reloadAutomatic,
  handleSearch: handleSearchAutomatic,
  handleSort: handleSortAutomatic,
  changeEquipment: changeEquipmentAutomatic,
  loadUntilQueueViolation: loadAutomaticQueueViolation,
  paginationFetch: paginateAutomatic,
  callPagination: callPaginationAutomatic
} = useTaskByEquipmentTable({
  filters: {
    /** Возвращает текущий фильтр основной таблицы и её Excel-экспорта. */
    get workStartCalcTypeFilter(): WorkStartCalcTypeFilter[] {
      return automaticCalcTypeFilters.value;
    },
    endDate: props.automaticEndDate ?? props.operationsEndDate ?? props.endDate,
    isShowCbed: false,
    // Все сущности проходят общую серверную сортировку, пагинацию и экспорт.
    includeAllEntityTypes: true,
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

watch(automaticCalcTypeSelection, async (): Promise<void> => {
  // Перезагружаем все типы сущностей с общим фильтром расчёта.
  await reloadAutomatic(Number(route.params.equipmentId));
});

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
  { label: 'Заготовка', field: tablesEnumConfig.material, position: 11 },
  {
    label: 'Параметры заготовки',
    field: tablesEnumConfig.workpieceParameters,
    position: 12
  },
  {
    label: 'Начало работ по операции',
    field: tablesEnumConfig.startTime,
    position: 13
  },
  {
    label: 'Просрочка готовности начала работ, чч:мм',
    field: tablesEnumConfig.workStartReadinessDelay,
    position: 14
  },
  {
    label: 'Просрочка расчетного начала работ, чч:мм',
    field: tablesEnumConfig.calculatedStartTimeDelay,
    position: 16
  },
  {
    label: 'Дата требуемой готовности на операцию',
    field: tablesEnumConfig.calculatedCreateTime,
    position: 17
  },
  {
    label: 'Требуемое время готовности',
    field: tablesEnumConfig.entityCalculatedCreateTimeColumn,
    position: 18
  },
  {
    label: 'Дата изготовления на операцию',
    field: tablesEnumConfig.calculateNeedsTime,
    position: 19
  },
  {
    label: 'Дельта по времени',
    field: tablesEnumConfig.deltaTime,
    position: 20
  },
  {
    label: 'Расчетное время выполнения чч:мм',
    field: tablesEnumConfig.calculateAssembleTime,
    position: 21
  },
  {
    label: 'Просрочка изготовления, чч:мм',
    field: tablesEnumConfig.productionDelay,
    position: 22
  },
  {
    label: 'Кол-во заказанное по ПЗ',
    field: tablesEnumConfig.orderedByProduction,
    position: 23
  },
  {
    label: 'Осталось сделать',
    field: tablesEnumConfig.remainingByProductionTask,
    position: 24
  },
  {
    label: 'Время на изготовление чч:мм',
    field: tablesEnumConfig.timeToProduction,
    position: 25
  },
  {
    label: 'Предыдущая операция',
    field: tablesEnumConfig.prevOperation,
    position: 26
  },
  {
    label: 'Текущая операция',
    field: tablesEnumConfig.currentOperation,
    position: 27
  },
  {
    label: 'Следующая операция',
    field: tablesEnumConfig.nextOperation,
    position: 28
  }
];

const settingsState = reactive<{
  exportColumns: ITableSettingsItems<tablesEnumConfig>[];
  selectedColumns: Set<tablesEnumConfig>;
}>({
  exportColumns: [],
  selectedColumns: new Set()
});

const automaticExecutiveEquipment = useTemplateRef<InstanceType<
  typeof ExecutiveEquipment
> | null>('automaticExecutiveEquipment');
/** Дополняет подписи Excel экранными полями, сохраняя порядок и группировку самой таблицы. */
const getPrintColumnDefinitions = (
  fields: readonly string[] = []
): Record<string, ExcelExportColumnDefinition> => {
  const definitions: Record<string, ExcelExportColumnDefinition> = {
    ...ProductionTaskEquipmentExcelExportColumnDefinitions
  };

  for (const column of settingsState.exportColumns) {
    if (column.field !== undefined && !definitions[column.field]) {
      definitions[column.field] = {
        header: column.label,
        // Общее описание требует ширину; печать использует стили исходной таблицы.
        width:
          ProductionTaskEquipmentExcelExportColumnDefinitions[
            tablesEnumConfig.workStartReadinessDelay
          ].width
      };
    }
  }

  // Общий алгоритм оставляет только реальные столбцы данного экземпляра в его порядке.
  return getVisibleExcelColumnDefinitions(definitions, fields);
};

const automaticPrintColumnDefinitions = computed<
  Record<string, ExcelExportColumnDefinition>
>(() =>
  getPrintColumnDefinitions(automaticExecutiveEquipment.value?.printColumnKeys)
);

const orderedTaskByEquipmentTour = computed(() =>
  createOrderedTour({
    columnSelectors: taskByEquipmentColumnTourSelectors,
    orderedColumns: visibleColumns.value,
    orderedSelectors: createTaskByEquipmentOrderedTourSelectors(
      visibleColumns.value
    ),
    tour: taskByEquipmentTour
  })
);

const { startThisTour: startTour } = useTour(
  'task-by-equipment',
  orderedTaskByEquipmentTour
);

/** Дожидается пересчёта станка и обновления таблицы под стандартным лоадером. */
const formEquipmentQueue = async (): Promise<void> => {
  if (isFormingQueue.value || resourceQueue.busy.value) return;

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

const isPageLoading = computed<boolean>(() => {
  // Загрузка относится к единой таблице всех типов сущностей.
  return (
    stateAutomatic.loader ||
    isFormingQueue.value ||
    resourceQueue.restoring.value
  );
});

const equipmentName = computed<string>(() => {
  // Заголовок использует оборудование из ответа единой таблицы.
  return stateAutomatic.data.equipment?.name || '';
});

/** Возвращает операции оборудования из общего источника таблицы загруженности. */
const resourceOperations = computed<IWorkloadByOperationData[]>(() => {
  // Выбираем текущий ресурс: ответ загруженности также содержит другое оборудование.
  const workload = stateWorkload.data.find(
    item => Number(item.responsibleInfo.id) === Number(route.params.equipmentId)
  );

  // Сохраняем названия и порядок API, исключая только некорректные ссылки.
  return (workload?.operationWorkload ?? []).filter(
    operation =>
      Number.isInteger(Number(operation.typeOperationId)) &&
      Number(operation.typeOperationId) > 0
  );
});

/**
 * Создает независимую копию дефолтных колонок настроек.
 * @returns Колонки настроек в базовом порядке.
 */
const cloneDefaultExportColumns =
  (): ITableSettingsItems<tablesEnumConfig>[] => {
    // Копия защищает базовый массив от мутаций внутри state.
    return defaultExportColumns.map(column => ({ ...column }));
  };

/**
 * Возвращает конфиг текущей таблицы с учетом поля position.
 * @returns Конфиг таблицы производственных заданий по оборудованию.
 */
const getTaskByEquipmentConfig = (): ITableConfigItem[] => {
  // Конфиг может быть еще не загружен, поэтому используем пустой массив.
  const columns = (
    configTables.value?.production_task_by_equipment ?? []
  ).filter(item => !isProductionTaskCompletionColumn(item.columnName));

  if (columns.length === 0) return [];

  // Уже загруженные настройки дополняем исполнителем, сохраняя порядок и скрытие.
  const savedFields = new Set(columns.map(column => column.columnName));
  const referenceColumns = taskByEquipmentDefaultColumnOrder.filter(
    field =>
      field === tablesEnumConfig.responsibleUserName || savedFields.has(field)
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
  // Индекс используется как fallback для старых записей без position.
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
  // Дефолтные колонки остаются источником label и rowspan.
  const columnsByField = new Map(
    cloneDefaultExportColumns().map(column => [column.field, column])
  );

  // Использованные поля нужны, чтобы не продублировать колонки.
  const usedFields = new Set<tablesEnumConfig>();

  // Сначала добавляем колонки, найденные в сохраненном конфиге.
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
          position: configItem.position ?? index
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
  config: ITableConfigItem[] = getTaskByEquipmentConfig()
): void => {
  // Если конфига нет, возвращаем дефолтный порядок колонок.
  settingsState.exportColumns =
    config.length > 0
      ? createExportColumnsByConfig(config)
      : cloneDefaultExportColumns();
};

const sortedColumns = computed<ITableConfigItem[]>(() => {
  // visibleColumns и настройки используют одинаковую сортировку конфига.
  return sortTableConfigByPosition(getTaskByEquipmentConfig());
});

const visibleColumns = computed<tablesEnumConfig[]>(() => {
  // Пока конфиг не загружен, используем дефолтный набор колонок.
  if (sortedColumns.value.length === 0) {
    return taskByEquipmentDefaultColumnOrder;
  }

  // Поля из сохраненного конфига нужны, чтобы найти новые дефолтные колонки.
  const savedColumnFields = new Set(
    sortedColumns.value.map(item => item.columnName)
  );

  // Новые дефолтные колонки показываем, даже если старый configTable их еще не знает.
  const missedDefaultColumns = taskByEquipmentDefaultColumnOrder.filter(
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
 * Меняет оборудование и обновляет все таблицы.
 * @param changeCallback - Метод изменения оборудования таблицы-источника.
 * @param operationPosId - Id позиции операции.
 * @param equipmentId - Id нового оборудования.
 */
const handleChangeEquipment = async (
  changeCallback: (
    operationPosId: number,
    equipmentId: number,
    assignmentId?: number | null
  ) => Promise<void>,
  operationPosId: number,
  equipmentId: number,
  assignmentId?: number | null
): Promise<void> => {
  // Сохраняем оборудование через таблицу-источник.
  await changeCallback(operationPosId, equipmentId, assignmentId);

  // После смены оборудования обновляем все таблицы страницы.
  await reloadTables(Number(route.params.equipmentId), true);

  // Последняя сущность с ручным началом могла перейти другому оборудованию.
  await resourceQueue.refreshResetAvailability();

  // Загрузка оборудования зависит от состава задач оборудования.
  reloadWorkload(Number(route.params.equipmentId));
};

/** Сохраняет сотрудника выбранной строки через штатный сценарий назначения. */
const handleChangeResponsible = async (
  operationPosId: number,
  userId: number,
  assignmentId?: number | null
): Promise<void> => {
  // Одинаковые позиции разных долей различаем по assignmentId.
  const task = stateAutomatic.tasks.find(
    item =>
      item.operationPosId === operationPosId &&
      (item.assignmentId ?? null) === (assignmentId ?? null)
  );

  if (!task || task.responsibleUser?.id === userId) return;

  try {
    await fetchSetResponsibleToProductionTaskItem(
      { productionPosId: operationPosId, userId },
      assignmentId
    );

    // Смена сотрудника может пересчитать даты и загрузку оборудования.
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
  await tableStore.setConfigTable('production_task_by_equipment', items);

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
  newDate: Date | null,
  preserveQueueDates = false,
  queueStartBefore?: ResourceQueueRef
): Promise<void> => {
  if (newDate) {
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

    // Повторный выбор тоже пересчитывает уже сохранённые даты операций.
    handleChange(formattedDate);
  } else {
    // Пустое значение сбрасывает дату в calendar composable.
    handleChange(null);
  }

  // Линия меняет границу поверх дат, календарь переносит всю очередь.
  await setTime(preserveQueueDates, queueStartBefore);

  // Верхняя таблица загрузки использует отдельный запрос и сразу должна получить пересчитанные интервалы.
  reloadWorkload(Number(route.params.equipmentId));

  // Изменение времени влияет на все загруженные таблицы.
  await reloadTables(Number(route.params.equipmentId), true);
  // Перечитываем также выбранный промежуток при одинаковых началах строк.
  await resourceQueue.refreshResetAvailability();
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

/**
 * Сохраняет время начала работ оборудования.
 */
const setTime = async (
  preserveQueueDates = false,
  queueStartBefore?: ResourceQueueRef
): Promise<void> => {
  const equipmentId = Number(route.params.equipmentId);
  const requestedTime = date.value?.getTime();

  try {
    // Сохраняем выбранное время для оборудования.
    const saved = await fetchSetStartTimeDetalByEquipmentId(
      equipmentId,
      date.value?.toISOString() || undefined,
      preserveQueueDates
        ? {
            preserveQueueDates: true,
            queueRevision: resourceQueue.confirmedRevision.value,
            ...(queueStartBefore ? { queueStartBefore } : {})
          }
        : {}
    );

    // Запоздалый ответ не меняет другое оборудование или более новый выбор.
    if (
      Number(route.params.equipmentId) !== equipmentId ||
      date.value?.getTime() !== requestedTime
    ) {
      return;
    }

    // Отображаем сохранённое начало с учётом рабочего календаря оборудования.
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
      Number(route.params.equipmentId) === equipmentId &&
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
 * @param equipmentId - Id оборудования из маршрута.
 */
const reloadWorkload = async (equipmentId: number): Promise<void> => {
  // Без оборудования запрос загрузки не нужен.
  if (!equipmentId) return;

  // Загрузка остается общей для страницы.
  await fetchWorkload(StockOrderType.metall, {
    equipmentId
  });
};

/** Показывает начало автоматической очереди или доступной смены оборудования. */
const reloadStartTime = async (equipmentId: number): Promise<void> => {
  const res = await fetchGetStartTimeDetalByEquipmentId(equipmentId);

  // Не применяем ответ старого оборудования после перехода на другую страницу.
  if (Number(route.params.equipmentId) !== equipmentId) return;

  // Сервер выбирает рабочее начало по календарю именно этого оборудования.
  if (res?.time) date.value = new Date(res.time);
  savedQueueStart.value = res?.id && res.time ? new Date(res.time) : null;
};

/** При открытии читаем строки только после завершения сохранённого переноса. */
const loadEquipmentPage = async (equipmentId: number): Promise<void> => {
  void reloadWorkload(equipmentId);
  await Promise.all([
    reloadStartTime(equipmentId),
    resourceQueue.waitForInitialCalculation()
  ]);
  if (Number(route.params.equipmentId) === equipmentId)
    await reloadTables(equipmentId);
};

watch(
  () => route.params.equipmentId,
  (equipmentId): void => {
    // При переходе между ресурсами убираем прежнюю границу до ответа по новому.
    savedQueueStart.value = null;
    if (equipmentId) void loadEquipmentPage(Number(equipmentId));
  }
);

/** Перечитывает календарь и задания после штатного пересчёта нормы дня. */
const refreshAfterWorkdayChange = async (): Promise<void> => {
  // Оба раздела операций используют пересчитанный график текущего оборудования.
  const equipmentId = Number(route.params.equipmentId);
  await Promise.all([
    reloadStartTime(equipmentId),
    reloadWorkload(equipmentId),
    reloadTables(equipmentId, true)
  ]);
};

/**
 * Перезагружает все таблицы страницы.
 * @param equipmentId - Id оборудования из маршрута.
 * @param preservePosition - Сохраняет строки, прокрутку и подгруженные страницы при обновлении.
 */
const reloadTables = async (
  equipmentId: number,
  preservePosition = false
): Promise<void> => {
  // Без оборудования таблицы не перезагружаем.
  if (!equipmentId) return;

  // Единый запрос возвращает детали, сборочные единицы и изделия.
  await reloadAutomatic(equipmentId, preservePosition);
};

/**
 * Открывает редактор ручного начала для выбранной automatic-операции.
 * @param operationPositionId - Id позиции операции.
 * @param startTime - Текущее начало работ.
 * @param isManualStartTime - Признак уже сохранённого переопределения.
 * @param assignmentId - Доля текущего оборудования для разделённой операции.
 * @param initialAdditionalHours - Положительная просрочка готовности, округлённая вверх до сотых часа.
 * @param queueEnabled - Разрешён ли выбор места в автоматической очереди оборудования.
 */
const openManualStartTimeModal = async (
  operationPositionId: number,
  startTime: Date | string | null,
  isManualStartTime: boolean,
  assignmentId: number | null = null,
  initialAdditionalHours?: number,
  queueEnabled = false
): Promise<void> => {
  // Сохраняем выбранную строку до открытия модального окна.
  const row = stateAutomatic.tasks.find(
    item =>
      item.operationPosId === operationPositionId &&
      (item.assignmentId ?? null) === assignmentId
  );

  if (
    !row ||
    (!row.isCnc &&
      row.productionOperationType === ProductionOperationType.assembly)
  )
    return;

  personalQueueUserId.value = row.isCnc
    ? null
    : row.responsibleUser?.id ?? null;
  manualStartTimeModal.operationPositionId = operationPositionId;
  manualStartTimeModal.assignmentId = assignmentId;
  manualStartTimeModal.startTime = startTime;
  manualStartTimeModal.isManualStartTime = isManualStartTime;
  manualStartTimeModal.initialAdditionalHours = initialAdditionalHours;
  manualStartTimeModal.queueEnabled = queueEnabled;
  manualStartTimeModal.isOpen = true;
  // Остальные типы используют только даты работ, без изменения порядка очереди.
  try {
    if (queueEnabled)
      await selectedResourceQueue.value.load({
        operationPositionId,
        assignmentId
      });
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
  const queue = selectedResourceQueue.value;
  if (!manualStartTimeModal.operationPositionId || queue.busy.value) return;
  const source: ResourceQueueRef = {
    operationPositionId: manualStartTimeModal.operationPositionId,
    assignmentId: manualStartTimeModal.assignmentId
  };
  try {
    await queue.makeAutomatic(source);
    if (
      manualStartTimeModal.operationPositionId !== source.operationPositionId ||
      manualStartTimeModal.assignmentId !== source.assignmentId
    )
      return;
    manualStartTimeModal.queueEnabled = true;
    manualStartTimeModal.isManualStartTime = false;
    await queue.load(source);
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

/** Сохраняет выбранную точку в локальной очереди оборудования. */
const submitLocalQueue = async (
  after: ResourceQueueRef | null
): Promise<void> => {
  if (!manualStartTimeModal.operationPositionId) return;
  const queue = selectedResourceQueue.value;
  try {
    await queue.move(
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
    await queue.load({
      operationPositionId: manualStartTimeModal.operationPositionId,
      assignmentId: manualStartTimeModal.assignmentId
    });
  }
};

/** Переставляет работу в её очереди по текущему назначению. */
const moveLocalQueueByDrag = async (
  change: ResourceQueueDrag
): Promise<void> => {
  try {
    if (resourceQueue.busy.value || personalResourceQueue.busy.value) return;
    const item = stateAutomatic.tasks.find(
      row =>
        row.operationPosId === change.source.operationPositionId &&
        (row.assignmentId ?? null) === change.source.assignmentId
    );
    if (
      !item ||
      (!item.isCnc &&
        item.productionOperationType === ProductionOperationType.assembly)
    )
      return;
    personalQueueUserId.value = item.isCnc
      ? null
      : item.responsibleUser?.id ?? null;
    await nextTick();
    await selectedResourceQueue.value.drag({
      ...change,
      ...(personalQueueUserId.value &&
      (change.externalTarget || change.windowTarget)
        ? { equipmentId: Number(route.params.equipmentId) }
        : {})
    });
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

/** Модальный сброс адресуется одной операции или доле выбранного оборудования. */
const resetSelectedOperation = async (): Promise<void> => {
  const queue = selectedResourceQueue.value;
  if (!manualStartTimeModal.operationPositionId || queue.busy.value) return;
  try {
    await queue.reset({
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

/** Снимает ручные настройки только очереди выбранного оборудования. */
const resetLocalQueue = async (): Promise<void> => {
  try {
    await resourceQueue.reset();
    closeManualStartTimeModal();
  } catch (error) {
    showMessage(
      '',
      isClientError(error) ? error.message : 'Не удалось сбросить очередь',
      'e'
    );
  }
};

/** Закрывает редактор и очищает выбранную строку. */
const closeManualStartTimeModal = (): void => {
  // Следующее открытие должно начинаться с нового контекста.
  manualStartTimeModal.isOpen = false;
  manualStartTimeModal.operationPositionId = null;
  manualStartTimeModal.assignmentId = null;
  manualStartTimeModal.startTime = null;
  manualStartTimeModal.isManualStartTime = false;
  manualStartTimeModal.initialAdditionalHours = undefined;
  manualStartTimeModal.queueEnabled = false;
  personalQueueUserId.value = null;
};

watch(
  () => route.params.equipmentId,
  (): void => {
    // Открытый редактор принадлежит прежнему оборудованию.
    closeManualStartTimeModal();
  }
);

/**
 * Сохраняет ручное начало либо сбрасывает его и перечитывает секции страницы.
 * @param time - Новая дата или null для возврата в automatic-очередь.
 */
const submitManualStartTime = async (
  time: Date | null,
  additionalMinutes?: number
): Promise<void> => {
  // Без id позиции серверный запрос не формируем.
  const queue = selectedResourceQueue.value;
  if (!manualStartTimeModal.operationPositionId || queue.busy.value) return;

  queue.busy.value = true;

  try {
    // Endpoint сохраняет дату и пересчитывает очередь оборудования атомарно.
    await fetchSetOperationPositionStartTime({
      equipmentId: Number(route.params.equipmentId),
      operationPositionId: manualStartTimeModal.operationPositionId,
      ...(manualStartTimeModal.assignmentId
        ? { assignmentId: manualStartTimeModal.assignmentId }
        : {}),
      time,
      ...(additionalMinutes ? { additionalMinutes } : {})
    });

    // Перечитываем общую очередь после изменения даты начала работ.
    closeManualStartTimeModal();
    await handleProductionTaskUpdated();
  } catch (error) {
    // Конфликт актуального типа операции показываем в контексте страницы.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестные ошибки остаются на глобальном обработчике приложения.
    throw error;
  } finally {
    queue.busy.value = false;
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

/** Закрывает модалку ПЗ и очищает выбранную строку оборудования. */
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

/** Обновляет очереди оборудования после успешного изменения ПЗ. */
const handleProductionTaskUpdated = async (): Promise<void> => {
  // Получаем актуальное оборудование из маршрута на момент завершения запроса.
  const equipmentId = Number(route.params.equipmentId);

  // Обновляем все видимые страницы без очистки строк и общего загрузчика.
  await reloadAutomatic(equipmentId, true);

  // Ручные даты и порядок могли измениться вне видимой страницы таблицы.
  await resourceQueue.refreshResetAvailability();

  // Первая работа могла закрыться: поле и загрузка читают пересчитанную очередь.
  await Promise.all([
    reloadStartTime(equipmentId),
    reloadWorkload(equipmentId)
  ]);
};

/** Сохраняет глобальную перестановку и перечитывает очереди оборудования. */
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
  // Смена ПЗ меняет данные всех таблиц.
  const taskChanged =
    normalizeRouteParam(toParams.taskId) !==
    normalizeRouteParam(fromParams.taskId);

  // Смена оборудования меняет заголовок, workload и все таблицы.
  const equipmentChanged =
    normalizeRouteParam(toParams.equipmentId) !==
    normalizeRouteParam(fromParams.equipmentId);

  // Полная перезагрузка нужна при изменении любой основной сущности.
  return taskChanged || equipmentChanged;
};

/**
 * Перезагружает только таблицы с изменившимся диапазоном дат.
 * @param equipmentId - Id оборудования из нового маршрута.
 * @param toQuery - Новые query-параметры маршрута.
 * @param fromQuery - Старые query-параметры маршрута.
 */
const reloadTablesByChangedDates = async (
  equipmentId: number,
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
    reloadPromises.push(reloadAutomatic(equipmentId));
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
  if (!isOpen) automaticPrintControl.value?.closeColumnSelection();
  // Синхронизируем локальное состояние открытия.
  accordionOpenState.automatic = isOpen;
};

/**
 * Сбрасывает состояние страницы.
 */
const reset = (): void => {
  // Закрываем мастер разделения и очищаем выбранные идентификаторы.
  closeDecompositionModal();

  // Закрываем модалки единой таблицы.
  automaticExecutiveEquipment.value?.unmountCloseModal();

  // Сбрасываем данные единой таблицы.
  resetAutomatic();
};

watch(
  () => configTables.value?.production_task_by_equipment,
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
  const equipmentId = Number(to.params.equipmentId);

  // При смене ПЗ или оборудования нужна полная перезагрузка страницы.
  if (isPageEntityChanged(to.params, from.params)) {
    // Сбрасываем данные старого оборудования.
    reset();
    // Новую очередь читаем после того, как маршрут переключится на её станок.
    if (to.params.equipmentId !== from.params.equipmentId) return;

    // Загружаем общую загрузку для нового оборудования.
    reloadWorkload(equipmentId);

    // Сразу загружаем таблицы нового оборудования.
    await reloadTables(equipmentId);
    return;
  }

  // При смене дат перезагружаем только таблицы, чьи даты реально изменились.
  await reloadTablesByChangedDates(equipmentId, to.query, from.query);
});

onMounted(async () => {
  const equipmentId = Number(route.params.equipmentId);

  // Без equipmentId возвращаем пользователя назад.
  if (!equipmentId || props.equipmentId === 'null') {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  try {
    await loadEquipmentPage(equipmentId);
  } catch (error) {
    // Клиентскую ошибку показываем пользователю.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку пробрасываем выше.
    throw error;
  }
});

onUnmounted(() => {
  // Сбрасываем данные таблиц при уходе со страницы.
  reset();
});
</script>

<style scoped>
.task-by-equipment__queue-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

.task-by-equipment__queue-heading h3 {
  margin: 0;
  color: var(--text-primary);
  font-size: 18px;
  font-weight: var(--accordion-title-font-weight, 700);
}

.task-by-equipment__table-layout {
  /* Перестановка строк не должна переносить прокрутку вслед за якорем браузера. */
  overflow-anchor: none;
}

@media screen {
  .task-by-equipment__table-layout {
    /* Вместе с полем аккордеона вмещает выступающую кнопку целиком. */
    padding-inline-start: 8px;
  }
}

.task-by-equipment__content,
.task-by-equipment__list {
  display: flex;
  flex-direction: column;
  gap: 15px;

  --accordion-title-font-weight: 400;
}

.task-by-equipment__list {
  width: 100%;
  overflow: auto;
}

.task-by-equipment__label {
  display: flex;
  gap: 10px;
  font-size: 18px;
}

.task-by-equipment__equipment {
  color: var(--text-brand);
  font-weight: 700;
}

.task-by-equipment__button {
  align-self: flex-end;
}

.task-by-equipment__table-filter {
  display: flex;
  font-size: 18px;
  gap: 10px;
  align-items: flex-end;
  flex-wrap: wrap;
}

.task-by-equipment__settings {
  flex-shrink: 0;
}

.task-by-equipment__reset-queue {
  flex-shrink: 0;
  min-height: 44px;
}

.task-by-equipment__queue-action-tooltip {
  display: inline-flex;
  flex-shrink: 0;
}

:global(
    .tooltip-yui-kit__hint[data-testid='TaskByEquipment-QueueActionTooltip']
  ) {
  border-radius: 8px;
}

.task-by-equipment__operations {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  min-width: 0;
}

.task-by-equipment__operation {
  color: var(--text-brand);
  font-weight: 700;
  text-decoration: underline;
  overflow-wrap: anywhere;
}

.task-by-equipment__print-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}

.task-by-equipment__accordion {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
}

.task-by-equipment__accordion-table {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
}

.task-by-equipment__row-table {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.task-by-equipment__row-table {
  align-items: flex-start;
}

.task-by-equipment__row-table > .task-by-equipment__list {
  flex: 1 1 auto;
  min-width: 0;
  width: auto;
}

.task-by-equipment__select {
  --task-by-equipment-select-top: 75px;

  position: sticky;
  top: var(--task-by-equipment-select-top);
  align-self: flex-start;
  box-sizing: border-box;
  flex: 0 0 312px;
  width: 312px;
  min-width: 312px;
  max-width: 312px;
  height: calc(100dvh - var(--task-by-equipment-select-top) - 15px);
  max-height: calc(100dvh - var(--task-by-equipment-select-top) - 15px);
  overflow: hidden;

  --export-table-offset: 0px;
}

.task-by-equipment__select :deep(.export-table__block) {
  flex-shrink: 0;
}

.task-by-equipment__select :deep(.export-table__table-wrapper) {
  flex: 1;
  min-height: 0;
  max-height: none;
  max-width: 100%;
  height: auto;
  overflow: hidden;
}

.task-by-equipment__select :deep(.export-table__table) {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  height: 100%;
  max-height: 100%;
  min-height: 0;
  overflow-x: hidden;
}

.task-by-equipment__select :deep(.scroll-wrapper),
.task-by-equipment__select :deep(.scroll-wrapper__vertical-wrapper),
.task-by-equipment__select :deep(.scroll-wrapper__horizont-wrapper),
.task-by-equipment__select :deep(.scroll-wrapper__slot) {
  min-width: 0;
  max-width: 100%;
}

.task-by-equipment__select :deep(.scroll-wrapper__slot) {
  overflow-x: hidden;
  overflow-y: auto;
  height: 100% !important;
  max-height: 100% !important;
}

.task-by-equipment__select :deep(.scroll-wrapper__track_horizont) {
  display: none;
}

.task-by-equipment__select :deep(.export-table__block:last-child) {
  flex-grow: 0;
}

.task-by-equipment__select :deep(.table-yui-kit),
.task-by-equipment__select :deep(.table-new-yui-kit),
.task-by-equipment__select :deep(.table-yui-kit__border) {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  overflow-x: hidden;
}

.task-by-equipment__chip {
  padding: 9px;
  color: var(--text-secondary);
}

.task-by-equipment__date
  :is(button button, .time-picker-select-content .time-picker-select-clear) {
  display: none;
}

.task-by-equipment__excel-layout,
.task-by-equipment__table-layout {
  position: relative;
  min-width: 0;
}
.task-by-equipment__export-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  min-height: 32px;
  margin-top: 20px;
}
.task-by-equipment__excel-layout:has(
    > .table-excel-export-control__column-selection_side-panel
  )
  > .task-by-equipment__accordion-table {
  width: calc(100% - 322px);
  margin-right: 322px;
  min-width: 0;
}
</style>

<style src="./production-task-column-selection.css"></style>
