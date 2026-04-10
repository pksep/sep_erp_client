<template>
  <BasePage
    class="task-by-operation"
    data-testid="TaskByOperationMetalloworking"
    @unmount-support="startTour"
  >
    <template #title> Производственные задания по операции </template>

    <template #default>
      <div
        id="task-by-operation-content"
        class="task-by-operation__content"
        data-testid="TaskByOperationMetalloworking-Content"
      >
        <div
          class="task-by-operation__label"
          data-testid="TaskByOperationMetalloworking-Content-OperationLabel"
        >
          <div
            class="task-by-operation__label-title"
            data-testid="TaskByOperationMetalloworking-Content-OperationLabel-Title"
          >
            Операция:
          </div>
          <div
            class="task-by-operation__equipment"
            data-testid="TaskByOperationMetalloworking-Content-OperationLabel-Name"
            data-tour-id="TaskByTOperation-Operation"
          >
            {{ state.data.operation?.name }}
          </div>
        </div>

        <div
          class="task-by-operation__row"
          data-testid="TaskByOperationMetalloworking-Content-Row"
        >
          <div
            class="task-by-operation__label"
            data-testid="TaskByOperationMetalloworking-Content-Row-Label"
          >
            <YCalendar
              data-testid="TaskByOperationMetalloworking-Content-Row-Label-DateRange"
              data-tour-id="TaskByTOperation-DateRange"
              is-range
              :range
              @change="handleChange"
            />

            <YBaseFilter
              v-model="stateEquipments.equipmentIds"
              class="task-by-operation__equipment-filter"
              data-testid="TaskByOperationMetalloworking-Content-Row-Label-EquipmentFilter"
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
              data-testid="TaskByOperationMetalloworking-Content-Row-Label-Settings"
              data-tour-id="TaskByTOperation-Settings"
            />
          </div>

          <Accordion
            class="task-by-operation__accordion"
            data-testid="TaskByEquipment-Content-Accordion"
            data-tour-id="TaskByTOperation-Accordion-Workload"
            title="Загрузка оборудования"
            open
            :type="AccordionTypeEnum.white"
          >
            <WorkloadExecuterTable
              class="task-by-operation__workload-table"
              data-testid="TaskByEquipment-Content-Accordion-WorkloadTable"
              :executers="stateWorkload.items"
              :type="StockOrderType.metall"
            />
          </Accordion>
        </div>

        <div
          class="task-by-operation__row-table"
          data-testid="TaskByOperationMetalloworking-Content-RowTable"
        >
          <div
            class="task-by-operation__list"
            data-testid="TaskByOperationMetalloworking-Content-RowTable-List"
          >
            <ExecutiveTableNew
              ref="table"
              class="task-by-operation__table"
              data-testid="TaskByOperationMetalloworking-Content-RowTable-List-Table"
              :executer-options="stateEquipments.options"
              :items="state.positions"
              :product-type="productionOperationType"
              :search-value="state.searchString"
              :selected-columns="state.selectedColumns"
              :total-info="state.totalInfo"
              :type="ExecutiveTypeEnum.equipment"
              @unmount-change-executer="unmountChangeExecuter"
              @unmount-change-idx="unmountChangePosition"
              @unmount-reset-executer="unmountResetExecuter"
              @unmount-search="unmountSearch"
            />
          </div>

          <ShiftTransition>
            <ExportTable
              v-if="isOpen"
              class="task-by-operation__select"
              data-testid="TaskByOperationMetalloworking-Content-RowTable-List-Select"
              :check-columns="state.selectedColumns"
              :columns="state.exportColumns"
              @unmount-cancel="handleCloseSelectColumns"
              @unmount-select="unmountSelectColumn"
            >
              <template #description>
                Укажите какие столбцы будут отображаться в таблице
              </template>

              <template #active-button>
                <YButton
                  data-testid="TaskByOperation-Content-List-Buttons-PrintButton"
                  data-tour-id="TaskByOperation-PrintButton"
                  size="small"
                  :disabled="isSending"
                  @click="handleSaveConfig"
                >
                  Сохранить
                </YButton>
              </template>
            </ExportTable>
          </ShiftTransition>
        </div>

        <YButton
          id="task-by-operation-print"
          class="task-by-operation__button"
          data-testid="TaskByOperationMetalloworking-Content-ButtonPrint"
          data-tour-id="TaskByTOperation-Print"
          size="small"
          @click="handlePrint"
        >
          <template #left-icon>
            <YIcon
              class="task-by-operation__icon"
              height="16"
              name="printer"
              width="16"
            />
          </template>

          <template #default> Печать </template>
        </YButton>
      </div>

      <Loader v-if="state.loader" data-testid="TaskByEquipment-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import { useRouter } from 'vue-router';
import { showMessage } from '@/utils';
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
  productionTaskByOperationTableConfig,
  StockOrderType,
  tablesEnumConfig,
  worksHors
} from '@pksep/zod-shared';
import { getTimeFromMinute } from '@/utils/time';
import printJS from 'print-js';
import ExecutiveTableNew from '@/components/ProductionTask/ExecutiveTableNew.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import { ProductTypeEnum } from '@/utils/enums';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import useProductionTask from '@/api/production-task';
import { isClientError } from '@pksep/reqi';
import useCalendar from '@/extensions/use-calendar';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import Loader from '@/UI/Loader.vue';
import { IRangeForDatePicker } from '@/utils/interface';
import useFilters from '@/extensions/filters/use-filter';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import Accordion from '@/UI/Accordion/Accordion.vue';
import WorkloadExecuterTable from '@/components/ProductionTask/Workload/WorkloadExecuterTable.vue';
import useWorkloadExecuterTable from '@/components/ProductionTask/Workload/extension/use-workload-executer-table';
import { useOnboardingStore } from '@/stores/onboarding';
import { taskByTOperationMetalloworkingTour } from '@/views/Production/ProductionTask/task-by-toperation-metalloworking.tour';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import useSelectTablePrint from '@/UI/ExportTable/extensions/use-export-table';
import useTablesStore from '@/stores/tables';
import { storeToRefs } from 'pinia';
import { IExportTableItems } from '@/UI/ExportTable/interface/interface';
import { ITableConfigItem } from '@/stores/interfaces/tables';
import SettingsChip from '@/UI/Chips/SettingsChip/SettingsChip.vue';

const router = useRouter();
const onboardingStore = useOnboardingStore();
const {
  fetchProductionTaskByTOperation,
  fetchSetEquipmentToProductionTaskItem
} = useProductionTask();

const { isOpen, handleOpen, handleClose } = useSelectTablePrint();
const tableStore = useTablesStore();
const { configTables, isSending } = storeToRefs(tableStore);

const { fetchWorkload, state: stateWorkload } = useWorkloadExecuterTable();

const props = defineProps<{
  productionOperationType?: StockOrderType;
  tOperationId?: string;
  productionTaskIds?: string | string[];
  equipmentIdsFilter?: string | string;
  startDate?: string | null;
  endDate?: string | null;
}>();
const { setQueries } = useFilters();

const defaultRange: IRangeForDatePicker = {
  start: props.startDate ? new Date(props.startDate) : null,
  end: props.endDate ? new Date(props.endDate) : null
};
const { range, handleChange } = useCalendar({
  defaultRange
});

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

const state = reactive<{
  loader: boolean;
  data: any;
  positions: IExecutiveTableItemNew[];
  currentEndTime: Date | null;
  totalInfo: IExecutiveBodyTotalProps;
  searchString: string;
  selectedColumns: Set<tablesEnumConfig>;
  exportColumns: IExportTableItems<tablesEnumConfig>[];
}>({
  loader: false,
  data: {
    positions: [],
    equipment: { name: '' }
  },
  positions: [],
  currentEndTime: null,
  totalInfo: {
    deficitTime: 0,
    remaining: 0,
    remainingForPt: 0,
    timeToPrepare: 0
  },
  searchString: '',
  selectedColumns: new Set(),
  exportColumns: [
    { label: '№', field: tablesEnumConfig.number },
    { label: '№ ПЗ', field: tablesEnumConfig.productionTaskId },
    { label: 'Оборудование', field: tablesEnumConfig.responsibleEquipment },
    { label: 'Дата выполнения', field: tablesEnumConfig.productionTaskDueDate },
    { label: 'Описание', field: tablesEnumConfig.description },
    { label: 'Создать отметку', field: tablesEnumConfig.createMarkLabel },
    { label: 'Тип', field: tablesEnumConfig.entityType },
    { label: 'Изображение', field: tablesEnumConfig.image },
    { label: 'Обозначение', field: tablesEnumConfig.designation },
    { label: 'Наименование', field: tablesEnumConfig.name },
    { label: 'Начало работ по операции', field: tablesEnumConfig.startTime },
    {
      label: 'Дата требуемой готовности на операцию',
      field: tablesEnumConfig.calculatedCreateTime
    },
    {
      label: 'Дата планируемой готовности на операцию',
      field: tablesEnumConfig.calculateNeedsTime
    },
    { label: 'Дельта по времени', field: tablesEnumConfig.deltaTime },
    {
      label: 'Расчётное время выполнения ч/мин',
      field: tablesEnumConfig.calculateAssembleTime
    },
    {
      label: 'Кол-во заказанное по ПЗ',
      field: tablesEnumConfig.orderedByProduction
    },
    {
      label: 'Осталось сделать',
      field: tablesEnumConfig.remainingByProductionTask
    },
    {
      label: 'Время на изготовление ч/мин',
      field: tablesEnumConfig.timeToProduction
    },
    { label: 'Операции', field: tablesEnumConfig.operationsLength },
    { label: 'Предыдущая операция', field: tablesEnumConfig.prevOperation },
    { label: 'Текущая операция', field: tablesEnumConfig.currentOperation },
    { label: 'Следующая операция', field: tablesEnumConfig.nextOperation },
    { label: 'Дата исполнения', field: tablesEnumConfig.totalTimePerItem },
    { label: 'Время ч/мин', field: tablesEnumConfig.totalTime },
    { label: 'Кол-во, собрано', field: tablesEnumConfig.totalRemainingTime }
  ]
});

const visibleColumns = computed<tablesEnumConfig[]>(
  () =>
    configTables.value?.production_task_by_operation
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || productionTaskByOperationTableConfig
);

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

const unmountSearch = (value: string): void => {
  state.searchString = value;
};

/**
 * Обрабатывает событие выбора из таблицы
 *
 * Заменяет значение исполнителя (оборудование) в задаче
 * @param idTask
 */
const unmountChangeExecuter = (
  operationPosId: number,
  executerId: number,
  executerLabel: string
): void => {
  const task = state.positions.find(
    item => item.operationPosId === operationPosId
  );

  if (!task) return;

  task.executerEntity = {
    id: executerId,
    label: executerLabel
  };

  changeEquipmentInPosition(task.operationPosId, executerId);
};

/**
 * Сбрасывает исполнителя задачи (оборудование)
 * @param idTask
 */
const unmountResetExecuter = async (operationPosId: number): Promise<void> => {
  // Находим позицию
  const task = state.positions.find(
    item => item.operationPosId === operationPosId
  );

  if (!task) return;

  // Сбрасываем позицию
  task.executerEntity = null;
  // Отправляем запрос на свервер на сброс
  changeEquipmentInPosition(task.operationPosId, null);
};

const unmountSelectColumn = (cols: Set<tablesEnumConfig>): void => {
  state.selectedColumns = cols;
};

const handleCloseSelectColumns = (): void => {
  state.selectedColumns = new Set();
  handleClose();
};

const handleSaveConfig = async (): Promise<void> => {
  const items: ITableConfigItem[] = [];

  state.exportColumns.forEach(item => {
    items.push({
      columnName: item.field,
      isShow: state.selectedColumns.has(item.field)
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
 * Изменяет оборудование в позиции задачи
 * @param operationPosId
 * @param equipmentId
 */
const changeEquipmentInPosition = async (
  operationPosId: number,
  equipmentId: number | null
): Promise<void> => {
  try {
    state.loader = true;
    await fetchSetEquipmentToProductionTaskItem(operationPosId, equipmentId);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }
  } finally {
    state.loader = false;
  }
};

const getTaskByEquipmentItem = (item: any): IExecutiveTableItemNew => {
  const [type, typeLabel] = getType(item.entityType);

  const timeToPrepareDeficit = item.metalloworkingTime + item.assembleTime;

  return {
    typeLabel,
    designation: item.entity.designation,
    entityId: item.entity.id,
    remaining: item.remainingByProductionTask,
    startTime: item.startTime ? getLocalDateAndTime(item.startTime, true) : '-',

    type,
    calculatedCreateTime: item.calculatedCreateTime,
    calculateNeedsTime: item.calculateNeedsTime
      ? getLocalDateAndTime(item.calculateNeedsTime, true)
      : '-',
    planReadyTime: item.planReadyTime,
    createTimeMax: item.createTimeMax,
    attention: item.entity.attention,
    description: item.entity.description,
    discontinued: item.entity.discontinued,
    id: item.productionTaskId,
    idx: item.operationPosId,
    operationPosId: item.operationPosId,
    deltaTime: getTimeHoursFromMinutes(item.deltaTime),
    calculatedTimeToPrepare: item.createTimeMax
      ? getTimeFromMinute(item.createTimeMax)
      : '-',
    dateExecution: item.productionTaskDueData
      ? getLocalDate(item.productionTaskDueData)
      : '-',
    executerType: ExecutiveTypeEnum.equipment,
    nameEntity: item.entity.name,
    operations: item.operationsLength || 0,
    quantityByPt: item.myQuantity,
    timeToPrepareDeficit: getTimeFromMinute(timeToPrepareDeficit),
    assembleId: item.assembleId,
    executerEntity: item.mainEquipment
      ? {
          id: item.mainEquipment.id,
          label: item.mainEquipment.name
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
          item.myQuantity,
          item.remainingByProductionTask,
          item.isHasMaterial
        )
      : null,
    nextOperation: item.nextOperation
      ? getOperation(
          item.nextOperation,
          item.myQuantity,
          item.remainingByProductionTask,
          item.isHasMaterial
        )
      : null,
    operationsArr:
      item?.techProcesses?.operations?.sort((a, b) => a.idx - b.idx) || [],
    marks:
      item.currentOperation?.marks?.filter(item => !item.ban).map(getMark) ||
      [],
    timeToPrepare: getTimeToProduction(item)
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
    id: dataOperation.id,
    typeOperationId: dataOperation.tOperationId,
    name: dataOperation.full_name,
    complited: dataOperation.countCreated,
    total: myQuantity,
    dateExecute: dataOperation.calculateNeedsTime,
    executionTime: worksHors(dataOperation, remaining),
    mainTime: dataOperation.mainTime,
    isCorrectDate: dataOperation.isCorrectDate,
    isHasMaterial,
    startTime: dataOperation.startTime
  };
};

const getTimeToProduction = (item: any): string => {
  const operation = item.currentOperation;
  if (!operation) getTimeFromMinute(0);
  const timeInMinute = worksHors(operation, item.remainingByProductionTask);

  return getTimeFromMinute(timeInMinute);
};

const getMark = (mark: ModelMarks): IExecutiveMark => {
  return {
    id: mark.id,
    countComplited: mark.kol,
    dateExecution: getLocalDate(mark.date_build, '-'),
    timeExecution: getTimeFromMinute(mark.execution_time)
  };
};

const handlePrint = (): void => {
  printJS({
    printable: 'task-by-operation-content',
    type: 'html',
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
          color: black !important;
          text-decoration:none !important;
        }

        .no-print{
          display: none !important;
        }
      }
    `
  });
};

const loadOperation = async (): Promise<void> => {
  state.loader = true;
  const tOperationId = Number(props.tOperationId);
  const productionOperationType = props.productionOperationType;
  const porudciontTaskId = +props.productionTaskIds;
  state.data = await fetchProductionTaskByTOperation({
    operationTypeId: tOperationId,
    taskId: porudciontTaskId,
    productionOperationType,
    equipmentIds: stateEquipments.equipmentIds.map(Number),
    range: range.value,
    searchString: state.searchString
  });

  state.positions =
    state.data.positions?.map(item => getTaskByEquipmentItem(item)) || [];

  setTotalTime();
  state.loader = false;
};

/**
 * Устанавливаем данные для фильтров, чтобы при обновление страницы они сохранились
 */
const setPath = (): void => {
  setQueries({
    startDate: range.value?.start ? range.value?.start.toString() : null,

    endDate: range.value?.end ? range.value?.end.toString() : null
  });
};

watch([() => range.value.start, () => range.value.end], () => {
  loadOperation();
  setPath();
});

watch(isOpen, () => {
  if (isOpen.value) {
    handleOpenSelectedVisible();
  } else {
    handleCloseSelectColumns();
  }
});

watch(
  [() => stateEquipments.equipmentIds, () => state.searchString],
  () => loadOperation(),
  {
    deep: true
  }
);
const init = async (): Promise<void> => {
  const tOperationId = Number(props.tOperationId);
  if (!tOperationId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  await Promise.all([
    loadEquipmentForFilter(),
    loadOperation(),
    fetchWorkload(StockOrderType.metall, {
      typeOperationId: tOperationId
    })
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

const startTour = () => {
  onboardingStore.registerTour(
    'task-by-toperation-metalloworking',
    taskByTOperationMetalloworkingTour
  );
  onboardingStore.runTour('task-by-toperation-metalloworking');
};

onMounted(async () => {
  init();
});
</script>

<style scoped>
.task-by-operation__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.task-by-operation__list {
  overflow: auto;
  background-color: var(--white);
  padding: 15px;
  border-radius: 10px;
  height: calc(100vh - 310px);
}

.task-by-operation__label {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
}

.task-by-operation__table {
  max-height: calc(100vh - 345px);
}

.task-by-operation__equipment {
  color: var(--primary-color);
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
  --filter-padding: 11px 10px;
}

.task-by-operation__accordion {
  width: 100%;
  min-width: 755px;
  max-width: 755px;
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

.task-by-operation__select {
  width: 312px;
  --export-table-offset: 509px;
}

.task-by-operation__chip {
  padding: 9px;
  color: var(--text-neutral-color);
}
</style>
