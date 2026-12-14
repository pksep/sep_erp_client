<template>
  <BasePage
    class="task-by-operation"
    data-testid="TaskByOperation"
    @unmount-support="startTour"
  >
    <template #title> Производственные задания по операции </template>

    <template #default>
      <ViewportTableControls :container="queueTableContainer" />
      <div
        id="task-by-operation-content"
        class="task-by-operation__content"
        data-testid="TaskByOperation-Content"
      >
        <div
          class="task-by-operation__label"
          data-testid="TaskByOperation-Content-OperationLabel"
        >
          <div
            class="task-by-operation__label-title"
            data-testid="TaskByOperation-Content-OperationLabel-Title"
          >
            Операция:
          </div>
          <div
            class="task-by-operation__equipment"
            data-testid="TaskByOperation-Content-OperationLabel-Name"
            data-tour-id="TaskByTOperation-Operation"
          >
            {{ state.data.operation?.name }}
          </div>
        </div>

        <!-- Загрузка оборудования предшествует фильтрам, как в макете. -->
        <SectionBlock
          class="task-by-operation__accordion no-print"
          data-testid="TaskByOperation-Content-Accordion"
          data-tour-id="TaskByTOperation-Accordion-Workload"
        >
          <template #title>Загрузка оборудования</template>

          <template #default>
            <YSwitch
              class="task-by-operation__workload-switch"
              data-testid="TaskByOperation-WorkloadSwitch"
              theme="contrast"
              :disabled="isWorkloadLoading"
              :items="workloadTypes"
              @change="handleWorkloadTypeChange"
            />
            <WorkloadExecuterTable
              class="task-by-operation__workload-table"
              data-testid="TaskByOperation-Content-Accordion-WorkloadTable"
              :executers="stateWorkload.items"
              :is-loading="isWorkloadLoading"
              :type="workloadType"
              @task-created="refreshAfterWorkdayChange"
              @workday-updated="refreshAfterWorkdayChange"
            />
          </template>
        </SectionBlock>

        <div class="task-by-operation__excel-layout">
          <Accordion
            class="task-by-operation__accordion-table"
            data-testid="TaskByTOperation-Tasks"
            title="Производственные задания"
            keep-mounted
            :open="isTasksAccordionOpen"
            :type="AccordionTypeEnum.white"
            @unmount-toggle="handleTasksAccordionToggle"
          >
            <template #title>
              <div class="task-by-operation__queue-heading">
                <h3>Производственные задания</h3>
                <QueueViolationNotice
                  data-testid="TaskByTOperation-QueueViolation"
                  :container="queueTableContainer"
                  :disabled="state.isLoading || state.loader"
                  :load-target="loadQueueViolation"
                  :open-table="() => handleTasksAccordionToggle(true)"
                  :violation="state.data.queueViolation"
                  @busy-change="isNavigatingQueueViolation = $event"
                />
              </div>
            </template>
            <div
              class="task-by-operation__row"
              data-testid="TaskByOperation-Content-Row"
            >
              <div
                class="task-by-operation__label"
                data-testid="TaskByOperation-Content-Label"
              >
                <YCalendar
                  data-tour-id="TaskByTOperation-DateRange"
                  title="Начало работ по операции (фильтр)"
                  is-range
                  :range
                  @change="handleChange"
                />
                <YCalendar
                  data-testid="TaskByTOperation-ReadyRange"
                  data-tour-id="TaskByTOperation-ReadyDateRange"
                  title="Дата требуемой готовности на операцию"
                  is-range
                  :range="requiredReadyRange"
                  @change="handleRequiredReadyRange"
                />

                <YBaseFilter
                  v-model="stateEquipments.equipmentIds"
                  class="task-by-operation__equipment-filter"
                  data-testid="TaskByOperation-Content-Label-EquipmentFilter"
                  data-tour-id="TaskByTOperation-EquipmentFilter"
                  default-option="Не выбрано"
                  title="Оборудование:"
                  is-posible-to-clear
                  is-search
                  :options="stateEquipments.options"
                  @unmount-pagination="paginateEquipment"
                />

                <SettingsChip
                  v-model="isOpen"
                  data-testid="TaskByOperation-Content-Label-Settings"
                  data-tour-id="TaskByTOperation-Settings"
                />
              </div>
            </div>

            <div
              ref="queueTableContainer"
              class="task-by-operation__row-table"
              data-testid="TaskByOperation-Content-RowTable"
            >
              <div
                class="task-by-operation__list"
                data-testid="TaskByOperation-Content-RowTable-List"
              >
                <ExecutiveTableNew
                  ref="table"
                  class="task-by-operation__table"
                  data-testid="TaskByOperation-Content-RowTable-List-Table"
                  manage-manual-start-time
                  :executer-options="stateEquipments.options"
                  :is-loading="state.isLoading"
                  :is-paginating="state.isPaginating"
                  :items="state.positions"
                  :product-type="StockOrderType.ass"
                  :search-value="state.searchString"
                  :selected-columns="
                    isOpen ? state.selectedColumns : selectedExcelColumns
                  "
                  :sort-arr="visibleColumns"
                  :total-info="state.totalInfo"
                  :type="ExecutiveTypeEnum.user"
                  @unmount-change-executer="unmountChangeExecuter"
                  @unmount-change-idx="unmountChangePosition"
                  @unmount-change-resource="unmountChangeExecuter"
                  @unmount-scroll="callPagination"
                  @unmount-search="unmountSearch"
                  @unmount-sort="handleSort"
                  @unmount-updated="init(true)"
                />
              </div>

              <ShiftTransition>
                <TableSettings
                  v-if="isOpen"
                  class="task-by-operation__select"
                  :check-columns="state.selectedColumns"
                  :columns="state.exportColumns"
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

            <div class="task-by-operation__export-actions no-print">
              <HtmlTablePrintControl
                id="task-by-operation-print"
                button-size="small"
                class="task-by-operation__button"
                data-testid="TaskByOperation-Content-ButtonPrint"
                data-tour-id="TaskByTOperation-Print"
                print-target="#task-by-operation-content"
                selection-key="views/Production/ProductionTask/TaskByTOperation:print"
                side-panel-target=".task-by-operation__list"
                :column-definitions="table?.excelColumnDefinitions ?? {}"
                :disabled="
                  !isTasksAccordionOpen ||
                  isOpen ||
                  state.isLoading ||
                  state.loader
                "
                :print-action="handlePrint"
              />

              <TableExcelExportControl
                ref="excelExport"
                data-testid="TaskByTOperation-ExcelExport"
                data-tour-id="TaskByTOperation-ExcelExport"
                disabled-reason="Дождитесь загрузки таблицы и закройте настройки видимости"
                selection-key="views/Production/ProductionTask/TaskByTOperation:excel"
                side-panel-target=".task-by-operation__list"
                side-panel
                :column-definitions="table?.excelColumnDefinitions ?? {}"
                :create-request="createExcelExportRequest"
                :disabled="
                  !isTasksAccordionOpen ||
                  isOpen ||
                  state.isLoading ||
                  state.loader
                "
                @selection-change="
                  selectedExcelColumns = $event as Set<tablesEnumConfig>
                "
              />
            </div>
          </Accordion>
        </div>
      </div>

      <Loader v-if="state.loader" data-testid="TaskByOperation-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { getManualStartTimeAdditionalHours } from '@/utils/date/get-manual-start-time-editor-value';
import type { ITaskByOperationPageProps } from './interface/task-resource-page';
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import { isProductionTaskCompletionColumn } from '@/utils/production-task-completion-columns';
import {
  CreateProductionTaskAssemblyOperationExcelExportSchema,
  ExcelExportReportType,
  type CreateProductionTaskAssemblyOperationExcelExport
} from '@pksep/zod-shared';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import { computed, onMounted, reactive, ref, useTemplateRef, watch } from 'vue';
import { useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import { printTableSafely } from '@/utils/print/print-html-safely';
import BasePage from '@/components/BasePage/BasePage.vue';
import {
  IExecutiveBodyTotalProps,
  IExecutiveMark,
  IExecutiveTableItemNew,
  IShortOperationItem
} from '@/components/ProductionTask/interface';
import {
  IzdType,
  ModelMarks,
  ModelOperation,
  ProductionTaskResourceSortField,
  StockOrderType,
  createCorrectColumnConfig,
  tablesEnumConfig,
  worksHors
} from '@pksep/zod-shared';
import { defaultExecutiveSort } from '@/components/ProductionTask/composables/use-executive-sorting';
import { getTimeFromMinute } from '@/utils/time';
import ExecutiveTableNew from '@/components/ProductionTask/ExecutiveTableNew.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import { ProductTypeEnum } from '@/utils/enums';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import useProductionTask from '@/api/production-task';
import type { IGetProductionTaskByOperationPayload } from '@/api/interface/interface';
import { isClientError } from '@pksep/reqi';
import useCalendar from '@/extensions/use-calendar';
import useSwitch from '@/extensions/use-switch';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import Loader from '@/UI/Loader.vue';
import { IRangeForDatePicker } from '@/utils/interface';
import { useOperationTaskPagination } from './extensions/use-operation-task-pagination';
import type { IProductionTaskOperationResponse } from '@/api/interface/production-task-operation-response';
import QueueViolationNotice from '@/components/ProductionTask/QueueViolationNotice.vue';
import useFilters from '@/extensions/filters/use-filter';
import {
  getOptionalTimeForRequest,
  getTimeHoursFromMinutes
} from '@/utils/date/default-date';
import WorkloadExecuterTable from '@/components/ProductionTask/Workload/WorkloadExecuterTable.vue';
import useWorkloadExecuterTable from '@/components/ProductionTask/Workload/extension/use-workload-executer-table';
import useSelectTablePrint from '@/UI/ExportTable/extensions/use-export-table';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import { ITableConfigItem } from '@/stores/interfaces/tables';
import SettingsChip from '@/UI/Chips/SettingsChip/SettingsChip.vue';
import { ITableSettingsItems } from '@/UI/Table/interface';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import TableSettings from '@/UI/Table/TableSettings.vue';
import {
  taskByTOperationColumnTourSelectors,
  taskByTOperationFooterTourSelectors,
  taskByTOperationTour
} from '@/views/Production/ProductionTask/task-by-toperation.tour';
import { createOrderedTour } from '@/extensions/tour/create-ordered-tour';
import { useTour } from '@/extensions/use-tour';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import ViewportTableControls from './ViewportTableControls.vue';

const queueTableContainer = useTemplateRef<HTMLDivElement>(
  'queueTableContainer'
);

const isNavigatingQueueViolation = ref(false);
const isTasksAccordionOpen = ref(true);

const router = useRouter();
const {
  fetchProductionTaskByTOperation,
  fetchSetEquipmentToProductionTaskItem,
  fetchSetResponsibleToProductionTaskItem
} = useProductionTask();

const { isOpen, handleOpen, handleClose } = useSelectTablePrint();

const table = useTemplateRef<InstanceType<typeof ExecutiveTableNew>>('table');
const excelExport =
  useTemplateRef<InstanceType<typeof TableExcelExportControl>>('excelExport');

/** Сворачивает задания и закрывает выбор столбцов, сохраняя загруженные строки. */
const handleTasksAccordionToggle = (opened: boolean): void => {
  // Выбор для Excel не должен оставаться открытым у свёрнутой таблицы.
  if (!opened) excelExport.value?.closeColumnSelection();
  isTasksAccordionOpen.value = opened;
};

const selectedExcelColumns = ref<Set<tablesEnumConfig>>(new Set());
watch(isOpen, opened => {
  if (opened) excelExport.value?.closeColumnSelection();
});

/** Печатает производственные задания по технологической операции. */
const handlePrint = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  await printTableSafely({
    type: 'html',
    columnSelection,
    printable: 'task-by-operation-content',
    contextSelectors: [
      '.task-by-operation .base-page__title .base-title__title'
    ],
    targetStyles: ['*'],
    documentTitle: 'Производственная задание',
    ignoreElements: [
      'task-by-operation-print',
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

const props = defineProps<ITaskByOperationPageProps>();
const { setQueries } = useFilters();

const defaultRange: IRangeForDatePicker = {
  start: props.startDate ? new Date(props.startDate) : null,
  end: props.endDate ? new Date(props.endDate) : null
};
const { range, handleChange } = useCalendar({
  defaultRange
});

// Независимый календарь готовности располагается после календаря начала работ.
const { range: requiredReadyRange, handleChange: handleRequiredReadyRange } =
  useCalendar({
    defaultRange: {
      start: props.readyStartDate ? new Date(props.readyStartDate) : null,
      end: props.readyEndDate ? new Date(props.readyEndDate) : null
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
    label: 'Начало работ по операции',
    field: tablesEnumConfig.startTime,
    position: 11
  },
  {
    label: 'Просрочка готовности начала работ, чч:мм',
    field: tablesEnumConfig.workStartReadinessDelay,
    position: 12
  },
  {
    label: 'Просрочка расчетного начала работ, чч:мм',
    field: tablesEnumConfig.calculatedStartTimeDelay,
    position: 13
  },
  {
    label: 'Дата изготовления на операцию',
    field: tablesEnumConfig.calculateNeedsTime,
    position: 14
  },
  {
    label: 'Просрочка изготовления, чч:мм',
    field: tablesEnumConfig.productionDelay,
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
    label: 'Дельта по времени',
    field: tablesEnumConfig.deltaTime,
    position: 18
  },
  {
    label: 'Расчетное время выполнения чч:мм',
    field: tablesEnumConfig.calculateAssembleTime,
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
    label: 'Время на изготовление чч:мм',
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

const taskByOperationDefaultColumnOrder = defaultExportColumns
  .map(column => column.field)
  .filter((field): field is tablesEnumConfig => field !== undefined);

/**
 * Создает независимую копию дефолтных колонок экспорта.
 * @returns Колонки таблицы в базовом порядке.
 */
const cloneDefaultExportColumns =
  (): ITableSettingsItems<tablesEnumConfig>[] => {
    // Копия защищает defaultExportColumns от мутаций через state.exportColumns.
    return defaultExportColumns.map(column => ({ ...column }));
  };

const {
  loadEquipmentForFilter,
  paginate: paginateEquipment,
  state: stateEquipments
} = useEquipemntesFilter(
  props.tOperationId ? Number(props.tOperationId) : null,
  {
    equipmentIds: props.equipmentIdsFilter
      ? Array.isArray(props.equipmentIdsFilter)
        ? props.equipmentIdsFilter
        : [props.equipmentIdsFilter]
      : []
  }
);
const { fetchWorkload, state: stateWorkload } = useWorkloadExecuterTable();
const workloadType = ref<StockOrderType>(StockOrderType.ass);
const isWorkloadLoading = ref(true);
const { types: workloadTypes, handleSwitch: getWorkloadType } = useSwitch([
  { label: 'По исполнителю', value: StockOrderType.ass },
  { label: 'По оборудованию', value: StockOrderType.metall }
]);

/** Загружает мини-таблицу ресурсов именно выбранной операции. */
const loadOperationWorkload = async (preserveItems = false): Promise<void> => {
  // Блокируем повторное переключение до получения актуальных строк.
  isWorkloadLoading.value = true;
  if (!preserveItems) {
    // При смене вида ресурсов старые строки больше не соответствуют выбору.
    stateWorkload.items = [];
  }

  try {
    await fetchWorkload(workloadType.value, {
      typeOperationId: Number(props.tOperationId)
    });
  } finally {
    isWorkloadLoading.value = false;
  }
};

/** Меняет вид ресурсов, сохраняя общий список ПЗ и его фильтры. */
const handleWorkloadTypeChange = async (
  value: ISwitchEmitItem<StockOrderType>
): Promise<void> => {
  // Переключатель влияет только на сводку загрузки над основной таблицей.
  const type = getWorkloadType(value);

  if (!type || type === workloadType.value) return;

  workloadType.value = type;
  await loadOperationWorkload();
};

const state = reactive<{
  loader: boolean;
  isLoading: boolean;
  isPaginating: boolean;
  data: IProductionTaskOperationResponse;
  positions: IExecutiveTableItemNew[];
  currentEndTime: Date | null;
  isScrolling: boolean;
  itemsCount: number;
  page: number;
  totalInfo: IExecutiveBodyTotalProps;
  searchString: string;
  sort: ITableSortThItem<ProductionTaskResourceSortField>[];
  selectedColumns: Set<tablesEnumConfig>;
  exportColumns: ITableSettingsItems<tablesEnumConfig>[];
}>({
  loader: false,
  isLoading: false,
  isPaginating: false,
  data: {
    positions: [],
    operation: undefined
  },
  positions: [],
  currentEndTime: null,
  isScrolling: false,
  itemsCount: 0,
  page: 0,
  totalInfo: {
    deficitTime: 0,
    remaining: 0,
    remainingForPt: 0,
    timeToPrepare: 0
  },
  searchString: '',
  sort: [{ ...defaultExecutiveSort }],
  selectedColumns: new Set(),
  exportColumns: cloneDefaultExportColumns()
});

const orderedTaskByTOperationTour = computed(() =>
  createOrderedTour({
    columnSelectors: taskByTOperationColumnTourSelectors,
    footerSelectors: taskByTOperationFooterTourSelectors,
    orderedColumns: visibleColumns.value,
    tour: taskByTOperationTour
  })
);

const { startThisTour: startTour } = useTour(
  'task-by-toperation',
  orderedTaskByTOperationTour
);

/**
 * Возвращает конфиг текущей таблицы с учетом поля position.
 * @returns Конфиг таблицы производственных заданий по операции.
 */
const getTaskByOperationConfig = (): ITableConfigItem[] => {
  const columns = (
    configTables.value?.production_task_by_operation ?? []
  ).filter(item => !isProductionTaskCompletionColumn(item.columnName));

  if (columns.length === 0) return [];

  // Добавляем новую колонку рядом с ресурсом, сохраняя скрытие и порядок старых полей.
  const savedFields = new Set(columns.map(column => column.columnName));
  const referenceColumns = taskByOperationDefaultColumnOrder.filter(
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
  config: ITableConfigItem[] = getTaskByOperationConfig()
): void => {
  // Если конфига нет, возвращаем дефолтный порядок колонок.
  state.exportColumns =
    config.length > 0
      ? createExportColumnsByConfig(config)
      : cloneDefaultExportColumns();
};

const sortedColumns = computed<ITableConfigItem[]>(() => {
  // visibleColumns и настройки используют одинаковую сортировку конфига.
  return sortTableConfigByPosition(getTaskByOperationConfig());
});

const visibleColumns = computed<tablesEnumConfig[]>(() => {
  // Пока конфиг не загружен, используем дефолтный набор колонок.
  if (sortedColumns.value.length === 0) {
    return taskByOperationDefaultColumnOrder;
  }

  // Поля из сохраненного конфига нужны, чтобы найти новые дефолтные колонки.
  const savedColumnFields = new Set(
    sortedColumns.value.map(item => item.columnName)
  );

  // Новые дефолтные колонки показываем, даже если старый configTable их еще не знает.
  const missedDefaultColumns = taskByOperationDefaultColumnOrder.filter(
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
 * Обрабатывает изменение позиции задачи
 *
 * Отправляет запрос на изменение очереди позиции задачи, сбрасывает очердь если запрос возвращает ошибку
 * @param id
 * @param idx
 */
const unmountChangePosition = async (): Promise<void> => {
  showMessage('', 'Компонент перемещен успешно', 's');
};

/**
 * Обрабатывает событие выбора из таблицы
 *
 * Заменяет значение исполнителя в задаче
 * @param operationPosId - Id позиции операции.
 * @param executerId - Id выбранного пользователя или оборудования.
 * @param executerLabel - Подпись выбранного пользователя или оборудования.
 */
const unmountChangeExecuter = async (
  operationPosId: number,
  executerId: number,
  executerLabel: string,
  assignmentId?: number | null,
  executerType: ExecutiveTypeEnum = ExecutiveTypeEnum.user
): Promise<void> => {
  const task = state.positions.find(
    item =>
      item.operationPosId === operationPosId &&
      (item.assignmentId ?? null) === (assignmentId ?? null)
  );

  // Если строка не найдена, сохранять нечего.
  if (!task) return;

  // Повторный выбор текущего исполнителя не отправляем на сервер.
  const currentResourceId =
    executerType === ExecutiveTypeEnum.user
      ? task.responsibleUser?.id
      : task.responsibleEquipment?.id;

  if (
    (currentResourceId ??
      (executerType === task.executerType ? task.executerEntity?.id : null)) ===
    executerId
  )
    return;

  await saveExecuterInPosition(task, executerId, executerType);
  // Перечитываем показанные страницы без очистки после назначения ресурса.
  await reloadOperation(true);
};

const unmountSearch = (value: string): void => {
  state.searchString = value;
};

/**
 * Обновляет сортировку таблицы и перезагружает первую страницу.
 * @param sort - Активные правила сортировки в порядке приоритета.
 */
const handleSort = async (
  sort: ITableSortThItem<ProductionTaskResourceSortField>[]
): Promise<void> => {
  // Сохраняем правила сортировки текущей таблицы.
  state.sort = sort;

  // Новая сортировка должна загрузить первую страницу.
  await reloadOperation();
};

const unmountSelectColumn = (cols: Set<tablesEnumConfig>): void => {
  state.selectedColumns = cols;
};

const handleCloseSelectColumns = (): void => {
  state.selectedColumns = new Set();
  handleClose();
};

const handleSaveConfig = async (
  results: ITableSettingsItems<tablesEnumConfig>[]
): Promise<void> => {
  const items: ITableConfigItem[] = [];

  results.forEach(item => {
    // Колонки без field не сохраняются в пользовательский configTable.
    if (item.field === undefined) return;

    items.push({
      columnName: item.field,
      isShow: state.selectedColumns.has(item.field),
      position: item.position
    });
  });

  await tableStore.setConfigTable('production_task_by_operation', items);

  handleCloseSelectColumns();
};

const handleOpenSelectedVisible = (): void => {
  visibleColumns.value.forEach(item => {
    const existinsColumn = state.exportColumns.map(item => item.field);
    if (existinsColumn.includes(item)) {
      state.selectedColumns.add(item);
    }
  });

  handleOpen();
};

/**
 * Сохраняет выбранного исполнителя в позиции задачи.
 * @param task - Строка производственного задания.
 * @param executerId - Id выбранного пользователя или оборудования.
 */
const saveExecuterInPosition = async (
  task: IExecutiveTableItemNew,
  executerId: number,
  executerType: ExecutiveTypeEnum = task.executerType
): Promise<void> => {
  try {
    // Показываем загрузчик на время сохранения исполнителя.
    state.loader = true;

    if (executerType === ExecutiveTypeEnum.equipment) {
      // Для оборудования используем  API назначения оборудования.
      await fetchSetEquipmentToProductionTaskItem(
        task.operationPosId,
        executerId,
        task.assignmentId
      );
      return;
    }

    // Для пользователя используем API назначения ответственного.
    await fetchSetResponsibleToProductionTaskItem(
      {
        productionPosId: task.operationPosId,
        userId: executerId
      },
      task.assignmentId
    );
  } catch (error) {
    if (isClientError(error)) {
      // Ошибки API показываем пользователю.
      showMessage('', error.message, 'e');
    }
  } finally {
    // Загрузчик нужно снять и при успехе, и при ошибке.
    state.loader = false;
  }
};

const getTaskByEquipmentItem = (item: any): IExecutiveTableItemNew => {
  const [type, typeLabel] = getType(item.entityType);

  const timeToPrepareDeficit = item.metalloworkingTime + item.assembleTime;

  return {
    typeLabel,
    designation: item.entity.designation,
    entity: item.entity,
    material: item.entity?.mat_za_obj,
    // Если в таблице есть деталь, выводим параметры её заготовки из карточки.
    workpieceCharacteristics:
      type === IzdType.detal
        ? item.entity.workpiece_characterization ?? null
        : undefined,
    entityId: item.entity.id,
    remaining: item.remainingByProductionTask,
    // При отсутствии новых полей API разделение остаётся недоступным.
    parentProductionTaskId: item.parentProductionTaskId ?? null,
    transferableQuantity: item.transferableQuantity ?? 0,
    startTime: item.startTime ? getLocalDateAndTime(item.startTime, true) : '-',
    // Исходная дата нужна для сравнения; локализованная строка остаётся для вывода.
    startTimeValue: item.startTime,
    calculatedStartTimeValue: item.calculatedStartTime,
    isManualStartTime: item.isManualStartTime,
    workStartCalcType: item.workStartCalcType,

    type,
    calculatedCreateTime: item.calculatedCreateTime,
    calculateNeedsTime: item.calculateNeedsTime
      ? getLocalDateAndTime(item.calculateNeedsTime, true)
      : '-',
    planReadyTime: item.planReadyTime,
    attention: item.entity.attention,
    isOrderedByStockOrder: item?.isOrderedByStockOrder,
    description: item.entity.description,
    discontinued: item.entity.discontinued,
    id: item.productionTaskId,
    idx: item.operationPosId,
    isCnc: item.isCnc === true,
    operationPosId: item.operationPosId,
    assignmentId: item.assignmentId ?? null,
    dateExecution: item.productionTaskDueData
      ? getLocalDate(item.productionTaskDueData)
      : '-',
    executerType: ExecutiveTypeEnum.user,
    nameEntity: item.entity.name,
    operations: item.operationsLength || 0,
    quantityByPt: item.myQuantity,
    timeToPrepareDeficit: getTimeFromMinute(timeToPrepareDeficit),
    // Прибавка рассчитывается до округления просрочки для столбца таблицы.
    initialAdditionalHours: getManualStartTimeAdditionalHours(
      item.workStartReadinessDelay
    ),
    workStartReadinessDelay:
      item.workStartReadinessDelay == null
        ? '-'
        : getTimeHoursFromMinutes(item.workStartReadinessDelay),
    startTimeDelay:
      item.startTimeDelay == null
        ? '-'
        : getTimeHoursFromMinutes(item.startTimeDelay),
    calculatedStartTimeDelay:
      item.calculatedStartTimeDelay == null
        ? '-'
        : getTimeHoursFromMinutes(item.calculatedStartTimeDelay),
    productionDelay:
      item.productionDelay == null
        ? '-'
        : getTimeHoursFromMinutes(item.productionDelay),
    deltaTime: getTimeHoursFromMinutes(item.deltaTime),
    entityCalculatedCreateTime: item.entityCalculatedCreateTime?.toString(),
    assembleId: item.assembleId,
    responsibleEquipment: item.mainEquipment ?? null,
    responsibleUser: item.responsibleUser ?? null,
    executerEntity: item.responsibleUser
      ? {
          id: item.responsibleUser.id,
          label: item.responsibleUser.login
        }
      : null,

    imageName: item.entity?.ava_path,
    imageUrl: item.entity?.ava_path,
    metalloworkinId: item.metalloworkingId,
    positionDescription: item.productionTaskDescription,

    currentOperation: item.currentOperation
      ? getOperation(
          item.currentOperation,
          item.myQuantity,
          item.remainingByProductionTask,
          item.isHasMaterial
        )
      : null,
    prevOperation: item.prevOperation
      ? getOperation(
          item.prevOperation,
          item.productionPositionQuantity ?? item.myQuantity,
          Math.max(
            0,
            (item.productionPositionQuantity ?? item.myQuantity) -
              (item.prevOperation.countCreated || 0)
          ),
          item.isHasMaterial
        )
      : null,
    nextOperation: item.nextOperation
      ? getOperation(
          item.nextOperation,
          item.productionPositionQuantity ?? item.myQuantity,
          Math.max(
            0,
            (item.productionPositionQuantity ?? item.myQuantity) -
              (item.nextOperation.countCreated || 0)
          ),
          item.isHasMaterial
        )
      : null,
    operationsArr:
      item?.techProcesses?.operations?.sort((a, b) => a.idx - b.idx) || [],
    marks:
      item.currentOperation?.marks?.filter(item => !item.ban).map(getMark) ||
      [],
    timeToPrepare: item.timeToPrepare,
    usedEquipmentsId: item.equipmentIds || []
  };
};

const getType = (type: IzdType): [IzdType, ProductTypeEnum] => {
  let productType: ProductTypeEnum = ProductTypeEnum.cbed;
  switch (type) {
    case IzdType.detal:
      productType = ProductTypeEnum.detal;
      break;

    case IzdType.cbed:
      productType = ProductTypeEnum.cbed;
      break;

    case IzdType.product:
      productType = ProductTypeEnum.product;
      break;
  }

  return [type, productType];
};

const getOperation = (
  dataOperation: ModelOperation & {
    countCreated: number;
    calculateNeedsTime: string;
    isCorrectDate: boolean;
    startTime: string;
  },
  myQuantity: number,
  remaining: number,
  isHasMaterial: boolean
): IShortOperationItem => {
  return {
    operationDelays: dataOperation,
    id: dataOperation.id,
    typeOperationId: dataOperation.tOperationId,
    name: dataOperation.full_name,
    // Ограничиваем представление счётчика, не изменяя сохранённые отметки.
    complited: Math.min(dataOperation.countCreated || 0, myQuantity),
    total: myQuantity,
    dateExecute: dataOperation.calculateNeedsTime,
    executionTime: worksHors(dataOperation, remaining),
    mainTime: dataOperation.mainTime,
    isCorrectDate: dataOperation.isCorrectDate,
    isHasMaterial,
    startTime: dataOperation.startTime
  };
};

const getMark = (mark: ModelMarks): IExecutiveMark => {
  return {
    id: mark.id,
    countComplited: mark.kol,
    dateExecution: getLocalDate(mark.date_build, '-'),
    timeExecution: getTimeFromMinute(mark.execution_time)
  };
};

/** Общие фильтры отображения и экспорта по выбранной операции. */
const getTableFilters = (): Omit<
  IGetProductionTaskByOperationPayload,
  'page'
> => ({
  operationTypeId: Number(props.tOperationId),
  taskId: Number(props.productionTaskIds) || null,
  // Тип ресурса исходной ссылки не делит список операции на сборку и МО.
  productionOperationType: null,
  equipmentIds: stateEquipments.equipmentIds.map(Number),
  range: range.value,
  requiredReadyRange: requiredReadyRange.value,
  sort: state.sort.length ? state.sort : undefined,
  searchString: state.searchString
});

/** Экспортирует весь отфильтрованный список, а не только видимую порцию. */
const createExcelExportRequest = (
  columns: string[]
): CreateProductionTaskAssemblyOperationExcelExport =>
  CreateProductionTaskAssemblyOperationExcelExportSchema.parse({
    reportType: ExcelExportReportType.productionTaskAssemblyOperationList,
    columns,
    filters: {
      ...getTableFilters(),
      range: getOptionalTimeForRequest(range.value),
      requiredReadyRange: getOptionalTimeForRequest(requiredReadyRange.value)
    }
  });

const {
  reload: reloadOperation,
  callPagination,
  loadTarget: loadQueueViolation
} = useOperationTaskPagination({
  state,
  getPage: page =>
    fetchProductionTaskByTOperation({ ...getTableFilters(), page }),
  mapPosition: getTaskByEquipmentItem,
  setTotalTime: () => setTotalTime(),
  isNavigating: () => isNavigatingQueueViolation.value,
  getContext: () =>
    JSON.stringify([props.tOperationId, props.productionTaskIds])
});

/**
 * Устанавливаем данные для фильтров, чтобы при обновление страницы они сохранились
 */
const setPath = (): void => {
  setQueries({
    readyStartDate: requiredReadyRange.value?.start?.toString() || null,
    readyEndDate: requiredReadyRange.value?.end?.toString() || null,
    startDate: range.value?.start ? range.value?.start.toString() : null,

    endDate: range.value?.end ? range.value?.end.toString() : null
  });
};

watch(
  [
    () => range.value.start,
    () => range.value.end,
    () => requiredReadyRange.value.start,
    () => requiredReadyRange.value.end
  ],
  () => {
    reloadOperation();
    setPath();
  }
);

watch(isOpen, () => {
  if (isOpen.value) {
    handleOpenSelectedVisible();
  } else {
    handleCloseSelectColumns();
  }
});

watch(
  () => configTables.value?.production_task_by_operation,
  config => {
    // При загрузке или сохранении настроек пересобираем порядок exportColumns.
    syncExportColumnsByConfig((config ?? []) as ITableConfigItem[]);
  },
  { deep: true, immediate: true }
);

watch(
  [() => stateEquipments.equipmentIds, () => state.searchString],
  () => reloadOperation(),
  {
    deep: true
  }
);

/** Перечитывает загрузку и позиции после смены нормы или создания задачи. */
const refreshAfterWorkdayChange = async (): Promise<void> => {
  // Сохраняем фильтр типа операции для обеих таблиц.
  await Promise.all([reloadOperation(true), loadOperationWorkload(true)]);
};

/** Загружает операцию, сохраняя строки при обновлении после изменения задания. */
const init = async (preservePosition = false): Promise<void> => {
  const tOperationId = Number(props.tOperationId);
  if (!tOperationId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  await Promise.all([
    loadEquipmentForFilter(),
    reloadOperation(preservePosition),
    loadOperationWorkload(preservePosition)
  ]);
};

const setTotalTime = (): void => {
  state.totalInfo = {
    deficitTime: state?.data?.totalData?.calculatedProductionTime || 0,
    remaining: state?.data?.totalData?.totalRemaining || 0,
    remainingForPt: state?.data?.totalData?.totalProductionTaskOrdered || 0,
    timeToPrepare: state?.data?.totalData?.totalProductionTime || 0
  };
};

onMounted(async () => {
  init();
});
</script>

<style scoped>
.task-by-operation__queue-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

.task-by-operation__queue-heading h3 {
  margin: 0;
  color: var(--text-primary);
  font-size: 18px;
  font-weight: 400;
}

.task-by-operation__workload-switch {
  width: max-content;
  margin-bottom: 10px;
}

.task-by-operation__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
  --accordion-title-font-weight: 400;
}
.task-by-operation__list {
  background-color: var(--surface-overlay);
  padding: 15px;
  border-radius: 10px;
}

.task-by-operation__label {
  width: 100%;
  min-width: 0;
  flex-wrap: wrap;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
}

.task-by-operation__equipment {
  color: var(--text-brand);
  font-weight: 700;
}

.task-by-operation__button {
  align-self: flex-end;
}

:deep(.date-picker-yui-kit__header-btn_table-view) {
  padding: 9px 10px !important;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}

.task-by-operation__equipment-filter {
  width: auto;
  --filter-padding: 11px 10px;
}

.task-by-operation__accordion {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
}

.task-by-operation__row-table,
.task-by-operation__row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.task-by-operation__row {
  align-items: flex-end;
  flex-wrap: wrap;
}

.task-by-operation__row > .task-by-operation__label {
  align-items: flex-end;
}

.task-by-operation__select {
  width: 312px;
  --export-table-offset: 489px;
}

.task-by-operation__chip {
  padding: 9px;
  color: var(--text-secondary);
}

.task-by-operation__accordion-table {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
}

.task-by-operation__excel-layout {
  position: relative;
  min-width: 0;
}
.task-by-operation__list {
  flex: 1 1 auto;
  min-width: 0;
}
.task-by-operation__export-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  min-height: 32px;
  margin-top: 10px;
}
.task-by-operation__excel-layout:has(
    .table-excel-export-control__column-selection_side-panel
  )
  > .task-by-operation__accordion-table {
  width: calc(100% - 322px);
  margin-right: 322px;
}
</style>

<style src="./production-task-column-selection.css"></style>
