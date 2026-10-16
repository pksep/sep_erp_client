<template>
  <BasePage
    class="task-by-equipment"
    data-testid="TaskByEquipment"
    @unmount-support="startTour"
  >
    <template #title> Производственные задания по оборудованию </template>

    <template #default>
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

        <!-- Загрузка оборудования предшествует настройкам таблиц, как в макете. -->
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
              show-start-workload
              :executers="stateWorkload.items"
              :type="StockOrderType.metall"
            />
          </template>
        </SectionBlock>

        <div class="task-by-equipment__row">
          <div
            class="task-by-equipment__filter"
            data-testid="TaskByEquipment-Content-SettingsWrapper"
          >
            <SettingsChip
              v-model="isOpen"
              data-testid="TaskByEquipment-Content-Settings"
              data-tour-id="TaskByEquipment-Filter-Settings"
            />
          </div>
        </div>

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
                title="Остальные типы расчета"
                :open="accordionOpenState.operations"
                :type="AccordionTypeEnum.white"
                @unmount-toggle="handleOperationsAccordionToggle"
              >
                <div
                  id="task-by-equipment-operations-print-content"
                  class="task-by-equipment__print-content"
                >
                  <div class="task-by-equipment__table-filter">
                    <YTooltip
                      hint="Начало работ по операции"
                      position="top-center"
                      :data-testid="`TaskByEquipment-Content-Operations-RangeTooltip`"
                    >
                      <YCalendar
                        data-testid="TaskByEquipment-Content-Operations-Range"
                        data-tour-id="TaskByEquipment-Filter-Operations-Range"
                        is-range
                        :range="rangeOperations"
                        @change="handleRangeOperation"
                      />
                    </YTooltip>
                    <YTooltip
                      hint="Дата требуемой готовности на текущую операцию"
                      position="top-center"
                    >
                      <YCalendar
                        data-testid="TaskByEquipment-Content-Operations-ReadyRange"
                        data-tour-id="TaskByEquipment-Filter-Operations-ReadyRange"
                        is-range
                        :range="requiredReadyRangeOperation"
                        @change="handleRequiredReadyRangeOperation"
                      />
                    </YTooltip>
                  </div>

                  <div class="task-by-equipment__table-layout">
                    <ExecutiveEquipment
                      ref="operationExecutiveEquipment"
                      class="task-by-equipment__table"
                      data-testid="TaskByEquipment-Content-List-OperationsExecutiveEquipment"
                      tour-id-prefix="TaskByEquipment-OperationsTable"
                      allow-operation-split
                      manage-manual-start-time
                      :items="stateOperation.tasks"
                      :search-value="stateOperation.searchString"
                      :selected-columns="
                        isOpen
                          ? settingsState.selectedColumns
                          : printSelectionVisible.operations
                            ? printSelection.operations
                            : excelSelection.operations
                      "
                      :sort-arr="visibleColumns"
                      :total-info="stateOperation.totalInfo"
                      @reorder-production-tasks="handleReorderProductionTasks"
                      @unmount-change-executer="
                        (operationPosId, equipmentId, _label, assignmentId) =>
                          handleChangeEquipment(
                            changeEquipmentOperation,
                            operationPosId,
                            equipmentId,
                            assignmentId
                          )
                      "
                      @unmount-change-idx="unmountChangeIndex"
                      @unmount-decompose="openDecompositionModal"
                      @unmount-edit-start-time="openManualStartTimeModal"
                      @unmount-scroll="callPaginationOperation"
                      @unmount-search="handleSearchOperation"
                      @unmount-sort="handleSortOperation"
                      @unmount-split-operation="openOperationSplitModal"
                    />
                    <div class="task-by-equipment__export-actions no-print">
                      <TableExcelExportControl
                        id="task-by-equipment-print-operations"
                        ref="operationPrintControl"
                        button-icon="printer"
                        button-label="Печать"
                        class="task-by-equipment__button"
                        data-testid="TaskByEquipment-Content-Operations-ButtonPrint"
                        data-tour-id="TaskByEquipment-Operations-Print"
                        side-panel-container=".task-by-equipment__excel-layout"
                        submit-label="Печать"
                        side-panel
                        :column-definitions="operationPrintColumnDefinitions"
                        :disabled="stateOperation.loader || isOpen || isSending"
                        :submit-selection="
                          columns =>
                            handlePrint(
                              'task-by-equipment-operations-print-content',
                              columns
                            )
                        "
                        @selection-change="
                          printSelection.operations =
                            $event as Set<tablesEnumConfig>
                        "
                        @selection-visibility-change="
                          printSelectionVisible.operations = $event;
                          $event &&
                            operationExcelExport?.closeColumnSelection();
                        "
                      />

                      <TableExcelExportControl
                        ref="operationExcelExport"
                        data-testid="TaskByEquipment-operations-ExcelExport"
                        data-tour-id="TaskByEquipment-operations-ExcelExport"
                        disabled-reason="Дождитесь загрузки таблицы и закройте настройки видимости"
                        side-panel-container=".task-by-equipment__excel-layout"
                        side-panel
                        :column-definitions="
                          operationExecutiveEquipment?.excelColumnDefinitions ??
                          {}
                        "
                        :create-request="createOperationExcelExportRequest"
                        :disabled="stateOperation.loader || isOpen"
                        @selection-change="
                          excelSelection.operations =
                            $event as Set<tablesEnumConfig>
                        "
                        @selection-visibility-change="
                          $event &&
                            operationPrintControl?.closeColumnSelection()
                        "
                      />
                    </div>
                  </div>
                </div>
              </Accordion>
            </div>

            <div class="task-by-equipment__excel-layout">
              <Accordion
                class="task-by-equipment__accordion-table"
                title="Типа расчета “Автоматически”"
                :open="accordionOpenState.automatic"
                :type="AccordionTypeEnum.white"
                @unmount-toggle="handleAutomaticAccordionToggle"
              >
                <div
                  id="task-by-equipment-automatic-print-content"
                  class="task-by-equipment__print-content"
                >
                  <div class="task-by-equipment__table-filter">
                    <YCalendar
                      class="task-by-equipment__date"
                      data-testid="TaskByEquipment-Content-Automatic-DatePicter"
                      data-tour-id="TaskByEquipment-Filter-Automatic-Date"
                      is-select-time
                      is-small
                      :set-date="date"
                      @change="handleChangeDate"
                    />

                    <YTooltip
                      hint="Начало работ по операции"
                      position="top-center"
                      :data-testid="`TaskByEquipment-Content-Automatic-RangeTooltip`"
                    >
                      <YCalendar
                        data-testid="TaskByEquipment-Content-Automatic-Range"
                        data-tour-id="TaskByEquipment-Filter-Automatic-Range"
                        is-range
                        :range="rangeAutomatic"
                        @change="handleRangeAutomatic"
                      />
                    </YTooltip>
                    <YTooltip
                      hint="Дата требуемой готовности на текущую операцию"
                      position="top-center"
                    >
                      <YCalendar
                        data-testid="TaskByEquipment-Content-Automatic-ReadyRange"
                        data-tour-id="TaskByEquipment-Filter-Automatic-ReadyRange"
                        is-range
                        :range="requiredReadyRangeAutomatic"
                        @change="handleRequiredReadyRangeAutomatic"
                      />
                    </YTooltip>
                  </div>

                  <div class="task-by-equipment__table-layout">
                    <ExecutiveEquipment
                      ref="automaticExecutiveEquipment"
                      class="task-by-equipment__table"
                      data-testid="TaskByEquipment-Content-List-AutomaticExecutiveEquipment"
                      tour-id-prefix="TaskByEquipment-AutomaticTable"
                      allow-operation-split
                      manage-manual-start-time
                      :items="stateAutomatic.tasks"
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
                      @reorder-production-tasks="handleReorderProductionTasks"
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
                      @unmount-decompose="openDecompositionModal"
                      @unmount-edit-start-time="openManualStartTimeModal"
                      @unmount-scroll="callPaginationAutomatic"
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

            <div class="task-by-equipment__excel-layout">
              <Accordion
                class="task-by-equipment__accordion-table"
                title="Сборочные единицы и Изделия"
                :open="accordionOpenState.cbed"
                :type="AccordionTypeEnum.white"
                @unmount-toggle="handleCbedAccordionToggle"
              >
                <div
                  id="task-by-equipment-cbed-print-content"
                  class="task-by-equipment__print-content"
                >
                  <div class="task-by-equipment__table-filter">
                    <YCalendar
                      class="task-by-equipment__date"
                      data-testid="TaskByEquipment-Content-Cbed-DatePicter"
                      data-tour-id="TaskByEquipment-Filter-Cbed-Date"
                      is-select-time
                      is-small
                      :set-date="date"
                      @change="handleChangeDate"
                    />

                    <YTooltip
                      hint="Начало работ по операции"
                      position="top-center"
                      :data-testid="`TaskByEquipment-Content-Cbed-RangeTooltip`"
                    >
                      <YCalendar
                        data-testid="TaskByEquipment-Content-Cbed-Range"
                        data-tour-id="TaskByEquipment-Filter-Cbed-Range"
                        is-range
                        :range="rangeCbed"
                        @change="handleRangeCbed"
                      />
                    </YTooltip>
                    <YTooltip
                      hint="Дата требуемой готовности на текущую операцию"
                      position="top-center"
                    >
                      <YCalendar
                        data-testid="TaskByEquipment-Content-Cbed-ReadyRange"
                        data-tour-id="TaskByEquipment-Filter-Cbed-ReadyRange"
                        is-range
                        :range="requiredReadyRangeCbed"
                        @change="handleRequiredReadyRangeCbed"
                      />
                    </YTooltip>
                  </div>

                  <div class="task-by-equipment__table-layout">
                    <ExecutiveEquipment
                      ref="cbedExecutiveEquipment"
                      class="task-by-equipment__table"
                      data-testid="TaskByEquipment-Content-List-CbedExecutiveEquipment"
                      tour-id-prefix="TaskByEquipment-CbedTable"
                      allow-operation-split
                      :items="stateCbed.tasks"
                      :search-value="stateCbed.searchString"
                      :selected-columns="
                        isOpen
                          ? settingsState.selectedColumns
                          : printSelectionVisible.cbed
                            ? printSelection.cbed
                            : excelSelection.cbed
                      "
                      :sort-arr="visibleColumns"
                      :total-info="stateCbed.totalInfo"
                      @reorder-production-tasks="handleReorderProductionTasks"
                      @unmount-change-executer="
                        (operationPosId, equipmentId, _label, assignmentId) =>
                          handleChangeEquipment(
                            changeEquipmentCbed,
                            operationPosId,
                            equipmentId,
                            assignmentId
                          )
                      "
                      @unmount-change-idx="unmountChangeIndex"
                      @unmount-decompose="openDecompositionModal"
                      @unmount-scroll="callPaginationCbed"
                      @unmount-search="handleSearchCbed"
                      @unmount-sort="handleSortCbed"
                      @unmount-split-operation="openOperationSplitModal"
                    />
                    <div class="task-by-equipment__export-actions no-print">
                      <TableExcelExportControl
                        id="task-by-equipment-print-cbed"
                        ref="cbedPrintControl"
                        button-icon="printer"
                        button-label="Печать"
                        class="task-by-equipment__button"
                        data-testid="TaskByEquipment-Content-Cbed-ButtonPrint"
                        data-tour-id="TaskByEquipment-Cbed-Print"
                        side-panel-container=".task-by-equipment__excel-layout"
                        submit-label="Печать"
                        side-panel
                        :column-definitions="cbedPrintColumnDefinitions"
                        :disabled="stateCbed.loader || isOpen || isSending"
                        :submit-selection="
                          columns =>
                            handlePrint(
                              'task-by-equipment-cbed-print-content',
                              columns
                            )
                        "
                        @selection-change="
                          printSelection.cbed = $event as Set<tablesEnumConfig>
                        "
                        @selection-visibility-change="
                          printSelectionVisible.cbed = $event;
                          $event && cbedExcelExport?.closeColumnSelection();
                        "
                      />

                      <TableExcelExportControl
                        ref="cbedExcelExport"
                        data-testid="TaskByEquipment-cbed-ExcelExport"
                        data-tour-id="TaskByEquipment-cbed-ExcelExport"
                        disabled-reason="Дождитесь загрузки таблицы и закройте настройки видимости"
                        side-panel-container=".task-by-equipment__excel-layout"
                        side-panel
                        :column-definitions="
                          cbedExecutiveEquipment?.excelColumnDefinitions ?? {}
                        "
                        :create-request="createCbedExcelExportRequest"
                        :disabled="stateCbed.loader || isOpen"
                        @selection-change="
                          excelSelection.cbed = $event as Set<tablesEnumConfig>
                        "
                        @selection-visibility-change="
                          $event && cbedPrintControl?.closeColumnSelection()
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
          :is-manual-start-time="manualStartTimeModal.isManualStartTime"
          :open="manualStartTimeModal.isOpen"
          :start-time="manualStartTimeModal.startTime"
          @unmount-close="closeManualStartTimeModal"
          @unmount-submit="submitManualStartTime"
        />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { isProductionTaskCompletionColumn } from '@/utils/production-task-completion-columns';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  onUnmounted,
  reactive,
  useTemplateRef,
  watch
} from 'vue';
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import { printTableSafely } from '@/utils/print/print-html-safely';
import BasePage from '@/components/BasePage/BasePage.vue';
import {
  getVisibleExcelColumnDefinitions,
  ProductionTaskEquipmentExcelExportColumnDefinitions,
  ReorderProductionTasksDtoZodType,
  StockOrderType,
  tablesEnumConfig,
  WorkStartCalcTypeFilter,
  type ExcelExportColumnDefinition
} from '@pksep/zod-shared';
import ExecutiveEquipment from '@/components/ProductionTask/ExecutiveEquipment.vue';
import ManualStartTimeModal from '@/components/ProductionTask/ManualStartTimeModal.vue';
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
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';

const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);

const route = useRoute();
const router = useRouter();
const {
  fetchGetStartTimeDetalByEquipmentId,
  fetchReorderProductionTasks,
  fetchSetOperationPositionStartTime,
  fetchSetStartTimeDetalByEquipmentId
} = useProductionTask();
const { isOpen, handleOpen, handleClose } = useSelectTablePrint();
const { fetchWorkload, state: stateWorkload } = useWorkloadExecuterTable();

const excelSelection = reactive({
  operations: new Set<tablesEnumConfig>(),
  automatic: new Set<tablesEnumConfig>(),
  cbed: new Set<tablesEnumConfig>()
});

// Выбор печати независим для каждого блока и не сохраняется в configTable пользователя.
const printSelection = reactive({
  operations: new Set<tablesEnumConfig>(),
  automatic: new Set<tablesEnumConfig>(),
  cbed: new Set<tablesEnumConfig>()
});

const printSelectionVisible = reactive({
  operations: false,
  automatic: false,
  cbed: false
});

const operationPrintControl = useTemplateRef<
  InstanceType<typeof TableExcelExportControl>
>('operationPrintControl');

const automaticPrintControl = useTemplateRef<
  InstanceType<typeof TableExcelExportControl>
>('automaticPrintControl');

const cbedPrintControl =
  useTemplateRef<InstanceType<typeof TableExcelExportControl>>(
    'cbedPrintControl'
  );

const operationExcelExport = useTemplateRef<
  InstanceType<typeof TableExcelExportControl>
>('operationExcelExport');
const automaticExcelExport = useTemplateRef<
  InstanceType<typeof TableExcelExportControl>
>('automaticExcelExport');
const cbedExcelExport =
  useTemplateRef<InstanceType<typeof TableExcelExportControl>>(
    'cbedExcelExport'
  );

const taskByEquipmentDefaultColumnOrder: tablesEnumConfig[] = [
  tablesEnumConfig.number,
  tablesEnumConfig.productionTaskId,
  tablesEnumConfig.responsibleEquipment,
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
    operationExcelExport.value?.closeColumnSelection();
    automaticExcelExport.value?.closeColumnSelection();
    cbedExcelExport.value?.closeColumnSelection();
    operationPrintControl.value?.closeColumnSelection();
    automaticPrintControl.value?.closeColumnSelection();
    cbedPrintControl.value?.closeColumnSelection();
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
    targetStyles: ['*'],
    documentTitle: 'Производственное задание',
    ignoreElements: [
      'task-by-equipment-print-automatic',
      'task-by-equipment-print-operations',
      'task-by-equipment-print-cbed',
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
  automatic: true,
  cbed: true,
  operations: true
});
const decompositionModal = reactive({
  operationSplitOnly: false,
  operationPositionId: null as number | null,
  entityId: null as number | null,
  isOpen: false,
  productionTaskId: null as number | null
});
const manualStartTimeModal = reactive({
  assignmentId: null as number | null,
  isManualStartTime: false,
  isOpen: false,
  operationPositionId: null as number | null,
  startTime: null as Date | string | null
});

const { date, handleChange } = useCalendar({
  defaultDate: new Date()
});

const props = withDefaults(
  defineProps<{
    automaticEndDate?: string | null;
    automaticStartDate?: string | null;
    cbedEndDate?: string | null;
    cbedStartDate?: string | null;
    endDate?: string | null;
    readyStartDate?: string | null;
    readyEndDate?: string | null;
    automaticReadyStartDate?: string | null;
    automaticReadyEndDate?: string | null;
    operationsReadyStartDate?: string | null;
    operationsReadyEndDate?: string | null;
    cbedReadyStartDate?: string | null;
    cbedReadyEndDate?: string | null;
    equipmentId: string | null;
    operationsEndDate?: string | null;
    operationsStartDate?: string | null;
    q?: string;
    qAutomatic?: string;
    qCbed?: string;
    qOperations?: string;
    startDate?: string | null;
    taskId: string | null;
  }>(),
  {
    automaticEndDate: null,
    automaticStartDate: null,
    cbedEndDate: null,
    cbedStartDate: null,
    endDate: null,
    equipmentId: null,
    operationsEndDate: null,
    operationsStartDate: null,
    q: '',
    qAutomatic: '',
    qCbed: '',
    qOperations: '',
    startDate: null,
    taskId: null
  }
);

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
  callPagination: callPaginationAutomatic
} = useTaskByEquipmentTable({
  filters: {
    endDate: props.automaticEndDate ?? props.endDate,
    isShowCbed: false,
    q: props.qAutomatic || props.q,
    queryEndDateKey: 'automaticEndDate',
    querySearchKey: 'qAutomatic',
    queryStartDateKey: 'automaticStartDate',
    queryReadyStartDateKey: 'automaticReadyStartDate',
    queryReadyEndDateKey: 'automaticReadyEndDate',
    readyStartDate: props.automaticReadyStartDate ?? props.readyStartDate,
    readyEndDate: props.automaticReadyEndDate ?? props.readyEndDate,
    startDate: props.automaticStartDate ?? props.startDate,
    workStartCalcTypeFilter: [WorkStartCalcTypeFilter.automatic]
  }
});

const {
  changeEquipment: changeEquipmentOperation,
  handleRange: handleRangeOperation,
  handleSearch: handleSearchOperation,
  range: rangeOperations,
  requiredReadyRange: requiredReadyRangeOperation,
  handleRequiredReadyRange: handleRequiredReadyRangeOperation,
  reset: resetOperation,
  reload: reloadOperation,
  createExcelExportRequest: createOperationExcelExportRequest,
  state: stateOperation,
  handleSort: handleSortOperation,
  callPagination: callPaginationOperation
} = useTaskByEquipmentTable({
  filters: {
    endDate: props.operationsEndDate ?? props.endDate,
    isShowCbed: false,
    q: props.qOperations,
    queryEndDateKey: 'operationsEndDate',
    querySearchKey: 'qOperations',
    queryStartDateKey: 'operationsStartDate',
    queryReadyStartDateKey: 'operationsReadyStartDate',
    queryReadyEndDateKey: 'operationsReadyEndDate',
    readyStartDate: props.operationsReadyStartDate ?? props.readyStartDate,
    readyEndDate: props.operationsReadyEndDate ?? props.readyEndDate,
    startDate: props.operationsStartDate ?? props.startDate,
    workStartCalcTypeFilter: [
      WorkStartCalcTypeFilter.byNextOperation,
      WorkStartCalcTypeFilter.byPrevOperation
    ]
  }
});

const {
  changeEquipment: changeEquipmentCbed,
  handleRange: handleRangeCbed,
  handleSearch: handleSearchCbed,
  range: rangeCbed,
  requiredReadyRange: requiredReadyRangeCbed,
  handleRequiredReadyRange: handleRequiredReadyRangeCbed,
  reset: resetCbed,
  reload: reloadCbed,
  createExcelExportRequest: createCbedExcelExportRequest,
  state: stateCbed,
  handleSort: handleSortCbed,
  callPagination: callPaginationCbed
} = useTaskByEquipmentTable({
  filters: {
    endDate: props.cbedEndDate ?? props.endDate,
    isShowCbed: true,
    q: props.qCbed,
    queryEndDateKey: 'cbedEndDate',
    querySearchKey: 'qCbed',
    queryStartDateKey: 'cbedStartDate',
    queryReadyStartDateKey: 'cbedReadyStartDate',
    queryReadyEndDateKey: 'cbedReadyEndDate',
    readyStartDate: props.cbedReadyStartDate ?? props.readyStartDate,
    readyEndDate: props.cbedReadyEndDate ?? props.readyEndDate,
    startDate: props.cbedStartDate ?? props.startDate
  }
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
    label: 'Дата выполнения',
    field: tablesEnumConfig.productionTaskDueDate,
    position: 3
  },
  { label: 'Описание', field: tablesEnumConfig.description, position: 4 },
  {
    label: 'Создать отметку',
    field: tablesEnumConfig.createMarkLabel,
    position: 5
  },
  { label: 'Тип', field: tablesEnumConfig.entityType, position: 6 },
  { label: 'Изображение', field: tablesEnumConfig.image, position: 7 },
  { label: 'Обозначение', field: tablesEnumConfig.designation, position: 8 },
  { label: 'Наименование', field: tablesEnumConfig.name, position: 9 },
  { label: 'Заготовка', field: tablesEnumConfig.material, position: 10 },
  {
    label: 'Параметры заготовки',
    field: tablesEnumConfig.workpieceParameters,
    position: 11
  },
  {
    label: 'Начало работ по операции',
    field: tablesEnumConfig.startTime,
    position: 12
  },
  {
    label: 'Просрочка готовности начала работ, ч',
    field: tablesEnumConfig.workStartReadinessDelay,
    position: 13
  },
  {
    label: 'Просрочка расчетного начала работ, ч',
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
    label: 'Расчетное время выполнения ч/мин',
    field: tablesEnumConfig.calculateAssembleTime,
    position: 20
  },
  {
    label: 'Просрочка изготовления, ч',
    field: tablesEnumConfig.productionDelay,
    position: 21
  },
  {
    label: 'Кол-во заказанное по ПЗ',
    field: tablesEnumConfig.orderedByProduction,
    position: 22
  },
  {
    label: 'Осталось сделать',
    field: tablesEnumConfig.remainingByProductionTask,
    position: 23
  },
  {
    label: 'Время на изготовление ч/мин',
    field: tablesEnumConfig.timeToProduction,
    position: 24
  },
  {
    label: 'Предыдущая операция',
    field: tablesEnumConfig.prevOperation,
    position: 25
  },
  {
    label: 'Текущая операция',
    field: tablesEnumConfig.currentOperation,
    position: 26
  },
  {
    label: 'Следующая операция',
    field: tablesEnumConfig.nextOperation,
    position: 27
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
const operationExecutiveEquipment = useTemplateRef<InstanceType<
  typeof ExecutiveEquipment
> | null>('operationExecutiveEquipment');
const cbedExecutiveEquipment = useTemplateRef<InstanceType<
  typeof ExecutiveEquipment
> | null>('cbedExecutiveEquipment');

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

const operationPrintColumnDefinitions = computed<
  Record<string, ExcelExportColumnDefinition>
>(() =>
  getPrintColumnDefinitions(operationExecutiveEquipment.value?.printColumnKeys)
);

const automaticPrintColumnDefinitions = computed<
  Record<string, ExcelExportColumnDefinition>
>(() =>
  getPrintColumnDefinitions(automaticExecutiveEquipment.value?.printColumnKeys)
);

const cbedPrintColumnDefinitions = computed<
  Record<string, ExcelExportColumnDefinition>
>(() =>
  getPrintColumnDefinitions(cbedExecutiveEquipment.value?.printColumnKeys)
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

const isPageLoading = computed<boolean>(() => {
  // Общий loader виден, если грузится хотя бы одна таблица.
  return stateAutomatic.loader || stateOperation.loader || stateCbed.loader;
});

const equipmentName = computed<string>(() => {
  // Название оборудования одинаковое для всех таблиц, но любая может загрузиться первой.
  return (
    stateAutomatic.data.equipment?.name ||
    stateOperation.data.equipment?.name ||
    stateCbed.data.equipment?.name ||
    ''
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
  return (configTables.value?.production_task_by_equipment ?? []).filter(
    item => !isProductionTaskCompletionColumn(item.columnName)
  ) as ITableConfigItem[];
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
  await reloadTables(Number(route.params.equipmentId));

  // Загрузка оборудования зависит от состава задач оборудования.
  reloadWorkload(Number(route.params.equipmentId));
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
const handleChangeDate = async (newDate: Date | null): Promise<void> => {
  if (newDate) {
    // Берем часы из выбранной даты.
    const hours = newDate.getHours();

    // Берем минуты из выбранной даты.
    const minutes = newDate.getMinutes();

    // Создаем нормализованную дату без лишних секунд и миллисекунд.
    const formattedDate = new Date(
      newDate.getFullYear(),
      newDate.getMonth(),
      newDate.getDate(),
      hours,
      minutes
    );

    // Передаем дату в calendar composable.
    handleChange(formattedDate);
  } else {
    // Пустое значение сбрасывает дату в calendar composable.
    handleChange(null);
  }

  // Сохраняем новое время только после emit change от календаря.
  await setTime();

  // Верхняя таблица загрузки использует отдельный запрос и сразу должна получить пересчитанные интервалы.
  reloadWorkload(Number(route.params.equipmentId));

  // Изменение времени влияет на все загруженные таблицы.
  await reloadTables(Number(route.params.equipmentId));
};

/**
 * Сохраняет время начала работ оборудования.
 */
const setTime = async (): Promise<void> => {
  try {
    const equipmentId = Number(route.params.equipmentId);

    // Сохраняем выбранное время для оборудования.
    await fetchSetStartTimeDetalByEquipmentId(
      equipmentId,
      date.value?.toString() || undefined
    );
  } catch (error) {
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

/**
 * Перезагружает все таблицы страницы.
 * @param equipmentId - Id оборудования из маршрута.
 */
const reloadTables = async (equipmentId: number): Promise<void> => {
  // Без оборудования таблицы не перезагружаем.
  if (!equipmentId) return;

  // Все таблицы загружаются сразу при входе на страницу, независимо от accordion.
  await Promise.all([
    reloadAutomatic(equipmentId),
    reloadOperation(equipmentId),
    reloadCbed(equipmentId)
  ]);
};

/**
 * Открывает редактор ручного начала для выбранной automatic-операции.
 * @param operationPositionId - Id позиции операции.
 * @param startTime - Текущее начало работ.
 * @param isManualStartTime - Признак уже сохранённого переопределения.
 * @param assignmentId - Доля текущего оборудования для разделённой операции.
 */
const openManualStartTimeModal = (
  operationPositionId: number,
  startTime: Date | string | null,
  isManualStartTime: boolean,
  assignmentId: number | null = null
): void => {
  // Сохраняем выбранную строку до открытия модального окна.
  manualStartTimeModal.operationPositionId = operationPositionId;
  manualStartTimeModal.assignmentId = assignmentId;
  manualStartTimeModal.startTime = startTime;
  manualStartTimeModal.isManualStartTime = isManualStartTime;
  manualStartTimeModal.isOpen = true;
};

/** Закрывает редактор и очищает выбранную строку. */
const closeManualStartTimeModal = (): void => {
  // Следующее открытие должно начинаться с нового контекста.
  manualStartTimeModal.isOpen = false;
  manualStartTimeModal.operationPositionId = null;
  manualStartTimeModal.assignmentId = null;
  manualStartTimeModal.startTime = null;
  manualStartTimeModal.isManualStartTime = false;
};

/**
 * Сохраняет ручное начало либо сбрасывает его и перечитывает секции страницы.
 * @param time - Новая дата или null для возврата в automatic-очередь.
 */
const submitManualStartTime = async (time: Date | null): Promise<void> => {
  // Без id позиции серверный запрос не формируем.
  if (!manualStartTimeModal.operationPositionId) return;

  try {
    // Endpoint сохраняет дату и пересчитывает очередь оборудования атомарно.
    await fetchSetOperationPositionStartTime({
      operationPositionId: manualStartTimeModal.operationPositionId,
      ...(manualStartTimeModal.assignmentId
        ? { assignmentId: manualStartTimeModal.assignmentId }
        : {}),
      time
    });

    // После изменения строка может перейти между двумя секциями.
    closeManualStartTimeModal();
    await reloadTables(Number(route.params.equipmentId));
  } catch (error) {
    // Конфликт актуального типа операции показываем в контексте страницы.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестные ошибки остаются на глобальном обработчике приложения.
    throw error;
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

  // Повторно загружаем все три таблицы, поскольку операции могли перераспределиться.
  await reloadTables(equipmentId);

  // Обновляем агрегированную загрузку после получения актуального состава очередей.
  await reloadWorkload(equipmentId);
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

  // Автоматическую таблицу обновляем только при изменении ее дат.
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

  // Таблицу остальных типов обновляем только при изменении ее дат.
  if (
    isTableDateRangeChanged(
      toQuery,
      fromQuery,
      'operationsStartDate',
      'operationsEndDate'
    )
  ) {
    reloadPromises.push(reloadOperation(equipmentId));
  }

  // Таблицу сборок и изделий обновляем только при изменении ее дат.
  if (
    isTableDateRangeChanged(toQuery, fromQuery, 'cbedStartDate', 'cbedEndDate')
  ) {
    reloadPromises.push(reloadCbed(equipmentId));
  }

  // Если даты не менялись, запросы таблиц не нужны.
  await Promise.all(reloadPromises);
};

/**
 * Обрабатывает переключение accordion автоматического расчета.
 * @param isOpen - Текущее состояние accordion.
 */
const handleAutomaticAccordionToggle = (isOpen: boolean): void => {
  if (!isOpen) automaticExcelExport.value?.closeColumnSelection();
  if (!isOpen) automaticPrintControl.value?.closeColumnSelection();
  // Синхронизируем локальное состояние открытия.
  accordionOpenState.automatic = isOpen;
};

/**
 * Обрабатывает переключение accordion расчета по операциям.
 * @param isOpen - Текущее состояние accordion.
 */
const handleOperationsAccordionToggle = (isOpen: boolean): void => {
  if (!isOpen) operationExcelExport.value?.closeColumnSelection();
  if (!isOpen) operationPrintControl.value?.closeColumnSelection();
  // Синхронизируем локальное состояние открытия.
  accordionOpenState.operations = isOpen;
};

/**
 * Обрабатывает переключение accordion сборок и изделий.
 * @param isOpen - Текущее состояние accordion.
 */
const handleCbedAccordionToggle = (isOpen: boolean): void => {
  if (!isOpen) cbedExcelExport.value?.closeColumnSelection();
  if (!isOpen) cbedPrintControl.value?.closeColumnSelection();
  // Синхронизируем локальное состояние открытия.
  accordionOpenState.cbed = isOpen;
};

/**
 * Сбрасывает состояние страницы.
 */
const reset = (): void => {
  // Закрываем мастер разделения и очищаем выбранные идентификаторы.
  closeDecompositionModal();

  // Закрываем модалки первой таблицы.
  automaticExecutiveEquipment.value?.unmountCloseModal();

  // Закрываем модалки второй таблицы.
  operationExecutiveEquipment.value?.unmountCloseModal();

  // Закрываем модалки третьей таблицы.
  cbedExecutiveEquipment.value?.unmountCloseModal();

  // Сбрасываем данные первой таблицы.
  resetAutomatic();

  // Сбрасываем данные второй таблицы.
  resetOperation();

  // Сбрасываем данные третьей таблицы.
  resetCbed();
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
    // Получаем сохраненное время начала работ.
    const res = await fetchGetStartTimeDetalByEquipmentId(equipmentId);

    // Устанавливаем время в календарь планирования.
    date.value = new Date(res?.time || Date.now());

    // Загружаем общую загрузку оборудования без ожидания открытия таблиц.
    reloadWorkload(equipmentId);

    // Сразу загружаем все таблицы страницы.
    await reloadTables(equipmentId);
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

.task-by-equipment__table {
  max-height: calc(100vh - 344px);
}

.task-by-equipment__equipment {
  color: var(--text-brand);
  font-weight: 700;
}

.task-by-equipment__button {
  align-self: flex-end;
}

.task-by-equipment__filter,
.task-by-equipment__table-filter {
  display: flex;
  font-size: 18px;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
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
  width: 100%;
  min-width: 0;
  max-width: 980px;
}

.task-by-equipment__accordion-table {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
}

.task-by-equipment__row-table,
.task-by-equipment__row {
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

.task-by-equipment__row {
  align-items: flex-end;
  flex-wrap: wrap;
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
  margin-top: 10px;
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
