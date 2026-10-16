<template>
  <BasePage
    class="task-by-user"
    data-testid="TaskByUser"
    @unmount-support="startTour"
  >
    <template #title> Производственные задания по исполнителю </template>

    <template #default>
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

        <!-- Загрузка оборудования предшествует настройкам таблиц, как в макете. -->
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
              :executers="stateWorkload.items"
              :type="StockOrderType.ass"
            />
          </template>
        </SectionBlock>

        <div class="task-by-user__row">
          <div
            class="task-by-user__filter"
            data-testid="TaskByUser-Content-SettingsWrapper"
          >
            <SettingsChip
              v-model="isOpen"
              data-testid="TaskByUser-Content-Settings"
              data-tour-id="TaskByUser-Filter-Settings"
            />
          </div>
        </div>

        <Loader v-if="isPageLoading" data-testid="TaskByUser-Loader" />

        <div class="task-by-user__row-table">
          <div class="task-by-user__list" data-testid="TaskByUser-Content-List">
            <div class="task-by-user__excel-layout">
              <Accordion
                class="task-by-user__accordion task-by-user__accordion_main"
                title="Остальные типы расчета"
                :open="accordionOpenState.operations"
                :type="AccordionTypeEnum.white"
                @unmount-toggle="handleOperationsAccordionToggle"
              >
                <div
                  id="task-by-user-operations-print-content"
                  class="task-by-user__print-content"
                >
                  <div class="task-by-user__table-filter">
                    <YTooltip
                      hint="Начало работ по операции"
                      position="top-center"
                      :data-testid="`TaskByUser-Content-Operations-RangeTooltip`"
                    >
                      <YCalendar
                        data-testid="TaskByUser-Content-Operations-Range"
                        is-range
                        :range="operationsRange"
                        @change="operationTable.handleRange"
                      />
                    </YTooltip>
                    <YTooltip
                      hint="Дата требуемой готовности на текущую операцию"
                      position="top-center"
                    >
                      <YCalendar
                        data-testid="TaskByUser-Content-Operations-ReadyRange"
                        data-tour-id="TaskByUser-Filter-Operations-ReadyRange"
                        is-range
                        :range="operationTable.requiredReadyRange.value"
                        @change="operationTable.handleRequiredReadyRange"
                      />
                    </YTooltip>
                  </div>

                  <div class="task-by-user__table-layout">
                    <ExecutiveContent
                      ref="operationExecutiveContent"
                      class="task-by-user__executive-content"
                      data-testid="TaskByUser-Content-List-OperationsExecutiveContent"
                      allow-operation-split
                      manage-manual-start-time
                      :is-tour-enabled="false"
                      :positions="operationTable.state.positions"
                      :search-value="operationTable.state.searchString"
                      :selected-columns="
                        isOpen
                          ? settingsState.selectedColumns
                          : excelSelection.operations
                      "
                      :sort-arr="visibleColumns"
                      :total-info="operationTable.state.totalInfo"
                      @reorder-production-tasks="handleReorderProductionTasks"
                      @unmount-change-executer="
                        (operationPosId, userId, _label, assignmentId) =>
                          handleChangeResponsible(
                            operationTable,
                            operationPosId,
                            userId,
                            assignmentId
                          )
                      "
                      @unmount-changed-idx="unmountChangeIndex"
                      @unmount-decompose="openDecompositionModal"
                      @unmount-edit-start-time="openManualStartTimeModal"
                      @unmount-scroll="operationTable.callPagination"
                      @unmount-search="operationTable.handleSearch"
                      @unmount-sort="operationTable.handleSort"
                      @unmount-split-operation="openOperationSplitModal"
                    />
                    <div class="task-by-user__export-actions no-print">
                      <HtmlTablePrintControl
                        id="task-by-user-print-operations"
                        button-size="small"
                        class="task-by-user__button"
                        data-testid="TaskByUser-Content-List-OperationsExecutiveContent-PrintButton"
                        data-tour-id="TaskByUser-PrintButton"
                        print-target="#task-by-user-operations-print-content"
                        side-panel-container=".task-by-user__excel-layout"
                        :column-definitions="
                          operationExecutiveContent?.excelColumnDefinitions ??
                          {}
                        "
                        :disabled="operationTable.state.loader || isOpen"
                        :print-action="
                          columns =>
                            handlePrint(
                              columns,
                              'task-by-user-operations-print-content'
                            )
                        "
                      />

                      <TableExcelExportControl
                        ref="operationExcelExport"
                        data-testid="TaskByUser-operations-ExcelExport"
                        data-tour-id="TaskByUser-operations-ExcelExport"
                        disabled-reason="Дождитесь загрузки таблицы и закройте настройки видимости"
                        side-panel-container=".task-by-user__excel-layout"
                        side-panel
                        :column-definitions="
                          operationExecutiveContent?.excelColumnDefinitions ??
                          {}
                        "
                        :create-request="
                          operationTable.createExcelExportRequest
                        "
                        :disabled="operationTable.state.loader || isOpen"
                        @selection-change="
                          excelSelection.operations =
                            $event as Set<tablesEnumConfig>
                        "
                      />
                    </div>
                  </div>
                </div>
              </Accordion>
            </div>

            <div class="task-by-user__excel-layout">
              <Accordion
                class="task-by-user__accordion task-by-user__accordion_main"
                title="Типа расчета “Автоматически”"
                :open="accordionOpenState.automatic"
                :type="AccordionTypeEnum.white"
                @unmount-toggle="handleAutomaticAccordionToggle"
              >
                <div
                  id="task-by-user-automatic-print-content"
                  class="task-by-user__print-content"
                >
                  <div class="task-by-user__table-filter">
                    <YCalendar
                      class="task-by-user__date"
                      data-testid="TaskByUser-Content-Automatic-DatePicter"
                      data-tour-id="TaskByUser-Filter-Date"
                      is-select-time
                      is-small
                      :set-date="date"
                      @change="handleChangeDate"
                    />

                    <YTooltip
                      hint="Начало работ по операции"
                      position="top-center"
                      :data-testid="`TaskByUser-Content-Automatic-RangeTooltip`"
                    >
                      <YCalendar
                        data-testid="TaskByUser-Content-Automatic-Range"
                        data-tour-id="TaskByUser-Filter-Range"
                        is-range
                        :range="automaticRange"
                        @change="automaticTable.handleRange"
                      />
                    </YTooltip>
                    <YTooltip
                      hint="Дата требуемой готовности на текущую операцию"
                      position="top-center"
                    >
                      <YCalendar
                        data-testid="TaskByUser-Content-Automatic-ReadyRange"
                        data-tour-id="TaskByUser-Filter-Automatic-ReadyRange"
                        is-range
                        :range="automaticTable.requiredReadyRange.value"
                        @change="automaticTable.handleRequiredReadyRange"
                      />
                    </YTooltip>
                  </div>

                  <div class="task-by-user__table-layout">
                    <ExecutiveContent
                      ref="automaticExecutiveContent"
                      class="task-by-user__executive-content"
                      data-testid="TaskByUser-Content-List-AutomaticExecutiveContent"
                      allow-operation-split
                      manage-manual-start-time
                      :positions="automaticTable.state.positions"
                      :search-value="automaticTable.state.searchString"
                      :selected-columns="
                        isOpen
                          ? settingsState.selectedColumns
                          : excelSelection.automatic
                      "
                      :sort-arr="visibleColumns"
                      :total-info="automaticTable.state.totalInfo"
                      @reorder-production-tasks="handleReorderProductionTasks"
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
                      @unmount-scroll="automaticTable.callPagination"
                      @unmount-search="automaticTable.handleSearch"
                      @unmount-sort="automaticTable.handleSort"
                      @unmount-split-operation="openOperationSplitModal"
                    />
                    <div class="task-by-user__export-actions no-print">
                      <HtmlTablePrintControl
                        id="task-by-user-print-automatic"
                        button-size="small"
                        class="task-by-user__button"
                        data-testid="TaskByUser-Content-List-AutomaticExecutiveContent-PrintButton"
                        data-tour-id="TaskByUser-PrintButton"
                        print-target="#task-by-user-automatic-print-content"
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
                        disabled-reason="Дождитесь загрузки таблицы и закройте настройки видимости"
                        side-panel-container=".task-by-user__excel-layout"
                        side-panel
                        :column-definitions="
                          automaticExecutiveContent?.excelColumnDefinitions ??
                          {}
                        "
                        :create-request="
                          automaticTable.createExcelExportRequest
                        "
                        :disabled="automaticTable.state.loader || isOpen"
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
import { printTableSafely } from '@/utils/print/print-html-safely';
import BasePage from '@/components/BasePage/BasePage.vue';
import ExecutiveContent from '@/components/ProductionTask/ExecutiveContent.vue';
import ManualStartTimeModal from '@/components/ProductionTask/ManualStartTimeModal.vue';
import {
  ReorderProductionTasksDtoZodType,
  StockOrderType,
  tablesEnumConfig,
  WorkStartCalcTypeFilter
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
import { ITableSettingsItems } from '@/UI/Table/interface';
import { createOrderedTour } from '@/extensions/tour/create-ordered-tour';
import { useTour } from '@/extensions/use-tour';
import useTaskByUserTable from '@/views/Production/ProductionTask/extensions/use-task-by-user-table';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
type TaskByUserTable = ReturnType<typeof useTaskByUserTable>;

const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);

const route = useRoute();
const router = useRouter();
const {
  fetchGetStartTimeByUserID,
  fetchReorderProductionTasks,
  fetchSetOperationPositionStartTime,
  fetchSetStartTimeByUserId
} = useProductionTask();
const { isOpen, handleOpen, handleClose } = useSelectTablePrint();

const excelSelection = reactive({
  operations: new Set<tablesEnumConfig>(),
  automatic: new Set<tablesEnumConfig>()
});
const operationExcelExport = useTemplateRef<
  InstanceType<typeof TableExcelExportControl>
>('operationExcelExport');
const automaticExcelExport = useTemplateRef<
  InstanceType<typeof TableExcelExportControl>
>('automaticExcelExport');
/** Настройка видимости и выбор Excel не должны занимать две боковые панели одновременно. */
watch(isOpen, opened => {
  if (opened) {
    operationExcelExport.value?.closeColumnSelection();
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
    targetStyles: ['*'],
    documentTitle: 'Производственная задание',
    ignoreElements: [
      'task-by-user-print-operations',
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
const isStartTimeInitialized = ref(false);
const accordionOpenState = reactive({
  automatic: true,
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
    endDate?: string | null;
    readyStartDate?: string | null;
    readyEndDate?: string | null;
    automaticReadyStartDate?: string | null;
    automaticReadyEndDate?: string | null;
    operationsReadyStartDate?: string | null;
    operationsReadyEndDate?: string | null;
    operationsEndDate?: string | null;
    operationsStartDate?: string | null;
    q?: string;
    qAutomatic?: string;
    qOperations?: string;
    startDate?: string | null;
    taskId: string | null;
    userId: string | null;
  }>(),
  {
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
  }
);

const automaticTable = useTaskByUserTable({
  filters: {
    endDate: props.automaticEndDate ?? props.endDate,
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

const operationTable = useTaskByUserTable({
  filters: {
    endDate: props.operationsEndDate ?? props.endDate,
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

const automaticRange = automaticTable.range;
const operationsRange = operationTable.range;

const defaultExportColumns: ITableSettingsItems<tablesEnumConfig>[] = [
  { label: '№', field: tablesEnumConfig.number, position: 0 },
  { label: '№ ПЗ', field: tablesEnumConfig.productionTaskId, position: 1 },
  {
    label: 'Исполнитель',
    field: tablesEnumConfig.responsibleUserName,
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
  {
    label: 'Время изг. дефицитных Д/СБ',
    field: tablesEnumConfig.deficitChildCreateTime,
    position: 10
  },
  {
    label: 'Начало работ по операции',
    field: tablesEnumConfig.startTime,
    position: 11
  },
  {
    label: 'Просрочка готовности начала работ, ч',
    field: tablesEnumConfig.workStartReadinessDelay,
    position: 12
  },
  {
    label: 'Просрочка расчетного начала работ, ч',
    field: tablesEnumConfig.calculatedStartTimeDelay,
    position: 14
  },
  {
    label: 'Дата требуемой готовности на операцию',
    field: tablesEnumConfig.calculatedCreateTime,
    position: 15
  },
  {
    label: 'Требуемое время готовности',
    field: tablesEnumConfig.entityCalculatedCreateTimeColumn,
    position: 16
  },
  {
    label: 'Дата изготовления на операцию',
    field: tablesEnumConfig.calculateNeedsTime,
    position: 17
  },
  {
    label: 'Дельта по времени',
    field: tablesEnumConfig.deltaTime,
    position: 18
  },
  {
    label: 'Просрочка изготовления, ч',
    field: tablesEnumConfig.productionDelay,
    position: 19
  },
  {
    label: 'Кол-во заказанное по ПЗ',
    field: tablesEnumConfig.orderedByProduction,
    position: 20
  },
  {
    label: 'Осталось сделать',
    field: tablesEnumConfig.remainingByProductionTask,
    position: 21
  },
  {
    label: 'Время на изготовление ч/мин',
    field: tablesEnumConfig.timeToProduction,
    position: 22
  },
  {
    label: 'Предыдущая операция',
    field: tablesEnumConfig.prevOperation,
    position: 23
  },
  {
    label: 'Текущая операция',
    field: tablesEnumConfig.currentOperation,
    position: 24
  },
  {
    label: 'Следующая операция',
    field: tablesEnumConfig.nextOperation,
    position: 25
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
const operationExecutiveContent = useTemplateRef('operationExecutiveContent');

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

const isPageLoading = computed<boolean>(() => {
  // Общий loader виден, если грузится хотя бы одна таблица.
  return automaticTable.state.loader || operationTable.state.loader;
});

const userLogin = computed<string>(() => {
  // Логин одинаковый для обеих таблиц, но первая может загрузиться раньше.
  return (
    automaticTable.state.data.user?.login ||
    operationTable.state.data.user?.login ||
    ''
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
  // Конфиг может быть еще не загружен, поэтому используем пустой массив.
  return (configTables.value?.production_task_by_user ?? []).filter(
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
 * Меняет ответственного и обновляет обе таблицы.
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

  // После смены исполнителя обновляем обе таблицы страницы.
  await reloadTables(Number(route.params.userId));

  // Загрузка оборудования зависит от состава задач пользователя.
  reloadWorkload(Number(route.params.userId));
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
const handleChangeDate = (newDate: Date): void => {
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
  const formattedDate = new Date(
    newDate.getFullYear(),
    newDate.getMonth(),
    newDate.getDate(),
    hours,
    minutes
  );

  // Передаем дату в calendar composable.
  handleChange(formattedDate);
};

/**
 * Сохраняет время начала работ пользователя.
 */
const setTime = async (): Promise<void> => {
  const userId = Number(route.params.userId);

  try {
    // Сохраняем выбранное время для пользователя.
    await fetchSetStartTimeByUserId({
      userId,
      time: date.value.toString()
    });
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

/**
 * Перезагружает обе таблицы страницы.
 * @param userId - Id пользователя из маршрута.
 */
const reloadTables = async (userId: number): Promise<void> => {
  // Без пользователя таблицы не перезагружаем.
  if (!userId) return;

  // Обе таблицы загружаются сразу при входе на страницу, независимо от accordion.
  await Promise.all([
    automaticTable.reload(userId),
    operationTable.reload(userId)
  ]);
};

/**
 * Открывает редактор ручного начала для выбранной automatic-операции.
 * @param operationPositionId - Id позиции операции.
 * @param startTime - Текущее начало работ.
 * @param isManualStartTime - Признак уже сохранённого переопределения.
 * @param assignmentId - Доля текущего исполнителя для разделённой операции.
 */
const openManualStartTimeModal = (
  operationPositionId: number,
  startTime: Date | string | null,
  isManualStartTime: boolean,
  assignmentId: number | null = null
): void => {
  // Сохраняем контекст строки до открытия модального окна.
  manualStartTimeModal.operationPositionId = operationPositionId;
  manualStartTimeModal.assignmentId = assignmentId;
  manualStartTimeModal.startTime = startTime;
  manualStartTimeModal.isManualStartTime = isManualStartTime;
  manualStartTimeModal.isOpen = true;
};

/** Закрывает редактор и очищает контекст строки. */
const closeManualStartTimeModal = (): void => {
  // Следующее открытие не должно использовать данные предыдущей операции.
  manualStartTimeModal.isOpen = false;
  manualStartTimeModal.operationPositionId = null;
  manualStartTimeModal.assignmentId = null;
  manualStartTimeModal.startTime = null;
  manualStartTimeModal.isManualStartTime = false;
};

/**
 * Сохраняет ручное начало либо сбрасывает его и перечитывает обе секции.
 * @param time - Новая дата или null для возврата в automatic-очередь.
 */
const submitManualStartTime = async (time: Date | null): Promise<void> => {
  // Без выбранной позиции запрос нельзя связать со строкой.
  if (!manualStartTimeModal.operationPositionId) return;

  try {
    // Сервер сохраняет дату и завершает пересчёт очереди в одной транзакции.
    await fetchSetOperationPositionStartTime({
      operationPositionId: manualStartTimeModal.operationPositionId,
      ...(manualStartTimeModal.assignmentId
        ? { assignmentId: manualStartTimeModal.assignmentId }
        : {}),
      time
    });

    // После успеха строка может сменить секцию, поэтому перечитываем обе.
    closeManualStartTimeModal();
    await reloadTables(Number(route.params.userId));
  } catch (error) {
    // Ошибку валидации или конфликт типа операции показываем пользователю.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку передаём глобальному обработчику.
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

  // Повторно загружаем обе таблицы, поскольку операции могли перераспределиться.
  await reloadTables(userId);

  // Обновляем агрегированную загрузку после получения актуального состава очередей.
  await reloadWorkload(userId);
};

/** Сохраняет глобальную перестановку и перечитывает обе очереди пользователя. */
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
  // Смена ПЗ меняет данные обеих таблиц.
  const taskChanged =
    normalizeRouteParam(toParams.taskId) !==
    normalizeRouteParam(fromParams.taskId);

  // Смена пользователя меняет заголовок, workload и обе таблицы.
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

  // Автоматическую таблицу обновляем только при изменении ее дат.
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

  // Таблицу остальных типов обновляем только при изменении ее дат.
  if (
    isTableDateRangeChanged(
      toQuery,
      fromQuery,
      'operationsStartDate',
      'operationsEndDate'
    )
  ) {
    reloadPromises.push(operationTable.reload(userId));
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
  // Синхронизируем локальное состояние открытия.
  accordionOpenState.automatic = isOpen;
};

/**
 * Обрабатывает переключение accordion расчета по операциям.
 * @param isOpen - Текущее состояние accordion.
 */
const handleOperationsAccordionToggle = (isOpen: boolean): void => {
  if (!isOpen) operationExcelExport.value?.closeColumnSelection();
  // Синхронизируем локальное состояние открытия.
  accordionOpenState.operations = isOpen;
};

/**
 * Сбрасывает состояние страницы.
 */
const reset = (): void => {
  // Закрываем мастер разделения и очищаем выбранные идентификаторы.
  closeDecompositionModal();

  // Закрываем модалки первой таблицы.
  automaticExecutiveContent.value?.unmountCloseModal();

  // Закрываем модалки второй таблицы.
  operationExecutiveContent.value?.unmountCloseModal();

  // Сбрасываем данные первой таблицы.
  automaticTable.reset();

  // Сбрасываем данные второй таблицы.
  operationTable.reset();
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

watch(
  () => date.value,
  async (newVal, oldVal) => {
    // Первичная установка времени из API не должна сохраняться обратно.
    if (!isStartTimeInitialized.value) return;

    // Если дата не изменилась, ничего не делаем.
    if (oldVal && newVal.toString() === oldVal.toString()) return;

    // Сохраняем новое время пользователя.
    await setTime();

    // Верхняя таблица загрузки использует отдельный запрос и сразу должна получить пересчитанные интервалы.
    reloadWorkload(Number(route.params.userId));

    // Изменение времени влияет на обе загруженные таблицы.
    await reloadTables(Number(route.params.userId));
  }
);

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
  const res = await fetchGetStartTimeByUserID(userId);

  // Устанавливаем время в календарь первого accordion.
  date.value = new Date(res?.time || Date.now());

  // Загружаем общую загрузку оборудования без ожидания открытия таблиц.
  reloadWorkload(userId);

  // Сразу загружаем обе таблицы страницы.
  await reloadTables(userId);

  // После первичной загрузки пользовательские изменения времени можно сохранять.
  isStartTimeInitialized.value = true;
});

onUnmounted(() => {
  // Сбрасываем данные таблиц при уходе со страницы.
  reset();
});
</script>

<style scoped>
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

.task-by-user__filter,
.task-by-user__table-filter {
  display: flex;
  font-size: 18px;
  max-height: 44px;
  gap: 10px;
  align-items: center;
}

.task-by-user__table-filter {
  flex-wrap: wrap;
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
  width: 100%;
  min-width: 0;
  max-width: 980px;
}

.task-by-user__accordion_main {
  box-sizing: border-box;
  min-width: 0;
  max-width: none;
}

.task-by-user__row-table,
.task-by-user__row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.task-by-user__row-table {
  align-items: flex-start;
}

.task-by-user__row {
  align-items: flex-end;
  flex-wrap: wrap;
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
</style>
