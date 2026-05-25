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
            {{ state.data.equipment?.name }}
          </div>
        </div>

        <div class="task-by-equipment__row">
          <div
            class="task-by-equipment__filter"
            data-testid="TaskByEquipment-Content-LabelDateTime"
          >
            <YCalendar
              class="task-by-equipment__date"
              data-testid="TaskByEquipment-Content-LabelDateTime-DatePicter"
              data-tour-id="TaskByEquipment-Filter-Date"
              is-select-time
              is-small
              :set-date="date"
              @change="handleChangeDate"
            />

            <YTooltip
              hint="Начало работ по операции"
              position="top-center"
              :data-testid="`TaskByEquipment-Filter-RangeTooltip`"
            >
              <YCalendar
                data-tour-id="TaskByEquipment-Filter-Range"
                is-range
                :range
                @change="handleChangeRange"
              />
            </YTooltip>

            <FilterStartTime
              v-model="state.startTimeType"
              data-testid="TaskByEquipment-Filter-StartTime"
              is-posible-to-clear
            />

            <SettingsChip
              v-model="isOpen"
              data-testid="TaskByEquipment-Content-LabelDateTime-Settings"
              data-tour-id="TaskByEquipment-Filter-Settings"
            />
          </div>

          <Accordion
            class="task-by-equipment__accordion"
            data-testid="TaskByEquipment-Content-Accordion"
            data-tour-id="TaskByEquipment-Accordion-Workload"
            title="Загрузка оборудования"
            open
            :type="AccordionTypeEnum.white"
          >
            <WorkloadExecuterTable
              class="task-by-equipment__workload-table"
              data-testid="TaskByEquipment-Content-Accordion-WorkloadTable"
              :executers="stateWorkload.items"
              :type="StockOrderType.metall"
            />
          </Accordion>
        </div>

        <div class="task-by-equipment__row-table">
          <div
            class="task-by-equipment__list"
            data-testid="TaskByEquipment-Content-List"
          >
            <ExecutiveEquipment
              ref="table"
              class="task-by-equipment__table"
              data-testid="TaskByEquipment-Content-List-Equipments"
              :items="state.tasks"
              :search-value="state.searchString"
              :selected-columns="state.selectedColumns"
              :sort-arr="visibleColumns"
              :total-info="state.totalInfo"
              @unmount-change-executer="unmountChangeExecuter"
              @unmount-change-idx="unmountChangeIndex"
              @unmount-search="unmountSearch"
            />
          </div>

          <ShiftTransition>
            <TableSettings
              v-if="isOpen"
              class="task-by-equipment__select"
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

        <Loader
          v-if="state.loader"
          class="task-by-equipment__loader"
          data-testid="TaskByEquipment-Loader"
        />

        <YButton
          id="task-by-equipment-print"
          class="task-by-equipment__button"
          data-testid="TaskByEquipment-Content-ButtonPrint"
          data-tour-id="TaskByEquipment-Print"
          size="small"
          :disabled="isSending"
          @click="handlePrint"
        >
          <template #left-icon>
            <YIcon
              class="task-by-equipment__icon"
              data-testid="TaskByEquipment-Content-ButtonPrint-Icon"
              height="16"
              name="printer"
              width="16"
            />
          </template>

          <template #default> Печать </template>
        </YButton>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, useTemplateRef, watch } from 'vue';
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import BasePage from '@/components/BasePage/BasePage.vue';
import {
  IExecutiveBodyTotalProps,
  IExecutiveMark,
  IExecutiveTableItem,
  IShortOperationItem
} from '@/components/ProductionTask/interface';
import {
  IzdType,
  ModelMarks,
  ModelOperation,
  ProductionOperationType,
  StockOrderType,
  worksHors,
  IGetByEquipment,
  ModelEquipment,
  tablesEnumConfig,
  productionTaskByEquipmentTableConfig,
  WorkStartCalcTypeFilter
} from '@pksep/zod-shared';
import { getTimeFromHour, getTimeFromMinute } from '@/utils/time';
import printJS from 'print-js';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import ExecutiveEquipment from '@/components/ProductionTask/ExecutiveEquipment.vue';
import useCalendar from '@/extensions/use-calendar';
import useProductionTask from '@/api/production-task';
import { isClientError } from '@pksep/reqi';
import useFilters from '@/extensions/filters/use-filter';
import { IRangeForDatePicker } from '@/utils/interface';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import Accordion from '@/UI/Accordion/Accordion.vue';
import WorkloadExecuterTable from '@/components/ProductionTask/Workload/WorkloadExecuterTable.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import useWorkloadExecuterTable from '@/components/ProductionTask/Workload/extension/use-workload-executer-table';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import {
  taskByEquipmentColumnTourSelectors,
  taskByEquipmentFooterTourSelectors,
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
import FilterStartTime from '@/UI/Filters/FilterStartTime.vue';
import { createOrderedTour } from '@/extensions/tour/create-ordered-tour';
import { useTour } from '@/extensions/use-tour';

const route = useRoute();
const router = useRouter();

const {
  fetchGetStartTimeDetalByEquipmentId,
  fetchSetStartTimeDetalByEquipmentId,
  fetchGetTaskByEquipment
} = useProductionTask();

const { isOpen, handleOpen, handleClose } = useSelectTablePrint();
const { fetchWorkload, state: stateWorkload } = useWorkloadExecuterTable();
const tableStore = useTablesStore();
const { configTables, isSending } = storeToRefs(tableStore);
const { fetchSetEquipmentToProductionTaskItem } = useProductionTask();

const { date, handleChange } = useCalendar({
  defaultDate: new Date()
});

const { setQueries } = useFilters();

const props = withDefaults(
  defineProps<{
    startDate?: string | null;
    endDate?: string | null;
    taskId: string | null;
    equipmentId: string | null;
    q?: string;
    startTimeType?: WorkStartCalcTypeFilter;
  }>(),
  {
    startDate: null,
    endDate: null,
    taskId: null,
    equipmentId: null,
    q: '',
    startTimeType: null
  }
);

const defaultRange: IRangeForDatePicker = {
  start: props.startDate ? new Date(props.startDate) : null,
  end: props.endDate ? new Date(props.endDate) : null
};

const { range, handleChange: handleChangeRange } = useCalendar({
  defaultRange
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
  {
    label: 'Начало работ по операции',
    field: tablesEnumConfig.startTime,
    position: 10
  },
  {
    label: 'Дата Требуемой готовности на операцию',
    field: tablesEnumConfig.calculatedCreateTime,
    position: 11
  },
  {
    label: 'Дата планируемой готовности на операцию',
    field: tablesEnumConfig.calculateNeedsTime,
    position: 12
  },
  {
    label: 'Дельта по времени',
    field: tablesEnumConfig.deltaTime,
    position: 13
  },
  {
    label: 'Расчетное время выполнения ч/мин',
    field: tablesEnumConfig.calculateAssembleTime,
    position: 14
  },
  {
    label: 'Осталось сделать',
    field: tablesEnumConfig.remainingByProductionTask,
    position: 15
  },
  {
    label: 'Кол-во заказанное по ПЗ',
    field: tablesEnumConfig.orderedByProduction,
    position: 16
  },
  {
    label: 'Время на изготовление ч/мин',
    field: tablesEnumConfig.timeToProduction,
    position: 17
  },
  { label: 'Операции', field: tablesEnumConfig.operationsLength, position: 18 },
  {
    label: 'Предыдущая операция',
    field: tablesEnumConfig.prevOperation,
    position: 19
  },
  {
    label: 'Текущая операция',
    field: tablesEnumConfig.currentOperation,
    position: 20
  },
  {
    label: 'Следующая операция',
    field: tablesEnumConfig.nextOperation,
    position: 21
  },
  {
    label: 'Дата исполнения',
    field: tablesEnumConfig.totalTimePerItem,
    position: 22,
    rowspan: 3
  },
  { label: 'Время ч/мин', field: tablesEnumConfig.totalTime, position: 23 },
  {
    label: 'Кол-во, собрано',
    field: tablesEnumConfig.totalRemainingTime,
    position: 24
  }
];

/**
 * Создает независимую копию дефолтных колонок настроек.
 * @returns Колонки настроек в базовом порядке.
 */
const cloneDefaultExportColumns =
  (): ITableSettingsItems<tablesEnumConfig>[] => {
    // Копия защищает базовый массив от мутаций внутри state.
    return defaultExportColumns.map(column => ({ ...column }));
  };

const state = reactive<{
  loader: boolean;
  data: any;
  tasks: IExecutiveTableItem[];
  totalInfo: IExecutiveBodyTotalProps;
  searchString: string;
  startTimeType: WorkStartCalcTypeFilter | null;
  selectedColumns: Set<tablesEnumConfig>;
  exportColumns: ITableSettingsItems<tablesEnumConfig>[];
}>({
  loader: true,
  startTimeType: props.startTimeType,
  data: {
    positions: [],
    equipment: { name: '' },
    totalData: {
      totalProductionTaskOrdered: 0,
      totalProductionTime: 0,
      totalRemaining: 0,
      calculatedProductionTime: 0
    }
  },
  tasks: [],
  totalInfo: {
    deficitTime: 0,
    remaining: 0,
    remainingForPt: 0,
    timeToPrepare: 0
  },
  searchString: props.q,
  selectedColumns: new Set(),
  exportColumns: cloneDefaultExportColumns()
});

const executiveTable = useTemplateRef<InstanceType<
  typeof ExecutiveEquipment
> | null>('table');

const orderedTaskByEquipmentTour = computed(() =>
  createOrderedTour({
    columnSelectors: taskByEquipmentColumnTourSelectors,
    footerSelectors: taskByEquipmentFooterTourSelectors,
    orderedColumns: visibleColumns.value,
    tour: taskByEquipmentTour
  })
);

const { startThisTour: startTour } = useTour(
  'task-by-equipment',
  orderedTaskByEquipmentTour
);

/**
 * Возвращает конфиг текущей таблицы с учетом поля position.
 * @returns Конфиг таблицы производственных заданий по оборудованию.
 */
const getTaskByEquipmentConfig = (): ITableConfigItem[] => {
  // Конфиг может быть еще не загружен, поэтому используем пустой массив.
  return (configTables.value?.production_task_by_equipment ??
    []) as ITableConfigItem[];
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
  state.exportColumns =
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
  if (sortedColumns.value.length === 0)
    return productionTaskByEquipmentTableConfig;

  // Отображаем только включенные пользователем колонки.
  return sortedColumns.value
    .filter(item => item.isShow)
    .map(item => item.columnName);
});

const unmountChangeIndex = async (): Promise<void> => {
  showMessage('', 'Компонент перемещен успешно', 's');
};

const unmountSearch = (value: string): void => {
  state.searchString = value;
};

const handleChangeDate = async (newDate: Date): Promise<void> => {
  if (!newDate) {
    return handleChange(null);
  } else {
    const hours = newDate.getHours();
    const minuts = newDate.getMinutes();

    const formatedDate = new Date(
      newDate.getFullYear(),
      newDate.getMonth(),
      newDate.getDate(),
      hours,
      minuts
    );
    handleChange(formatedDate);
  }

  await setTime();

  const equipmentId = Number(route.params.equipmentId);

  init(equipmentId);
};

/**
 * Обрабатывает событие выбора из таблицы
 *
 * Заменяет значение исполнителя (оборудование) в задаче
 * @param idTask
 */
const unmountChangeExecuter = (
  operationPosId: number,
  executerId: number
): void => {
  const task = state.tasks.find(item => item.operationPosId === operationPosId);

  if (!task) return;

  if (executerId === task?.executerEntity?.id) return;

  try {
    fetchSetEquipmentToProductionTaskItem(task.operationPosId, executerId);

    state.tasks = state.tasks.filter(
      item => item.operationPosId !== operationPosId
    );

    if (executiveTable.value) {
      executiveTable.value.init();
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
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

  await tableStore.setConfigTable('production_task_by_equipment', items);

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

const setTime = async (): Promise<void> => {
  try {
    const equipmentId = Number(route.params.equipmentId);
    await fetchSetStartTimeDetalByEquipmentId(
      equipmentId,
      date.value?.toString() || undefined
    );
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

/**
 * Преобразует позицию из API в строку таблицы задач по оборудованию.
 * @param item - Позиция производственного задания из API.
 * @param equipment - Текущее оборудование страницы.
 * @returns Строка для компонента ExecutiveEquipment.
 */
const getTaskByEquipmentItem = (
  item: IGetByEquipment & {
    equipmentIds?: number[];
  },
  equipment: ModelEquipment
): IExecutiveTableItem => {
  const [type, typeLabel] = getType(item);

  const operationTypeAssign = {
    [StockOrderType.ass]: ProductionOperationType.assembly,
    [StockOrderType.metall]: ProductionOperationType.metalworking
  };

  return {
    type,
    typeLabel,
    id: item.productionEntityId,
    entityId: item.mainEntity.id,
    description: item.mainEntity?.description,
    positionDescription: item?.productionTaskDescription,
    shipmentId: item.mainShipment?.id,
    designation: item.mainEntity?.designation,
    name: item.mainEntity?.name,
    attention: item.mainEntity?.attention || false,
    discontinued: item.mainEntity?.discontinued || false,
    image: item.mainEntity?.avaPath,
    operationPosId: item?.operationPostionsId,
    idxByCurrentEquipment: item?.detalIdx,
    executerType: ExecutiveTypeEnum.equipment,
    executerEntity: {
      id: equipment.id,
      label: equipment.name
    },
    dateShipment: item.timeToPrepare
      ? getTimeFromMinute(item.timeToPrepare)
      : '-',
    dateExecution: getLocalDate(item?.productionTaskDueData, '-'),
    countByProductionTask: item.orderedByCurrentTask,
    operation: item.operationQuantity || 0,
    operationArr:
      item?.techProcess?.operations?.sort((a, b) => a.idx - b.idx) || [],
    remaining: item.remainingByProductionTask,
    currentOperation: item.mainOperation
      ? getOperation(
          item.mainOperation,
          item.orderedByCurrentTask,
          item.remainingByProductionTask,
          item.isHasMaterial
        )
      : null,
    prevOperation: item.prevOperation
      ? getOperation(
          item.prevOperation,
          item.orderedByCurrentTask,
          item.remainingByProductionTask,
          item.isHasMaterial
        )
      : null,
    nextOperation: item.nextOperation
      ? getOperation(
          item.nextOperation,
          item.orderedByCurrentTask,
          item.remainingByProductionTask,
          item.isHasMaterial
        )
      : null,
    marks: item.mainOperation?.marks?.map(getMark) || [],
    timeToPrepare: getTimeFromMinute(item.timeToPrepare),
    productionTaskId: item.productionTaskId,
    productionOperationType: operationTypeAssign[item.operationPosType],
    requiredTime: item?.planReadyTime?.toString() || '',
    calculatedTime: item?.calculatedCreateTime?.toString() || '',
    startTime: item?.startTime
      ? getLocalDateAndTime(item.startTime, true)
      : '-',
    deltaTime: getTimeHoursFromMinutes(item.deltaTime),
    usedEquipmentsId: item.equipmentIds || []
  };
};

const getTotalInfo = (): IExecutiveBodyTotalProps => {
  const totalInfo: IExecutiveBodyTotalProps = {
    deficitTime: 0,
    remaining: 0,
    remainingForPt: 0,
    timeToPrepare: 0
  };

  totalInfo.remainingForPt = state.data.totalData.totalProductionTaskOrdered;
  totalInfo.timeToPrepare = state.data.totalData.totalProductionTime;
  totalInfo.remaining = state.data.totalData.totalRemaining;
  totalInfo.deficitTime = state.data.totalData.calculatedProductionTime;
  return totalInfo;
};

const setTotalTime = (): void => {
  state.totalInfo = getTotalInfo();
};

const getType = (item: any): [IzdType, string] => {
  switch (item.entityType) {
    case IzdType.detal:
      return [IzdType.detal, 'Д'];

    case IzdType.product:
      return [IzdType.product, 'ИЗД'];

    case IzdType.cbed:
      return [IzdType.cbed, 'СБ'];

    default:
      break;
  }

  return [IzdType.detal, 'Д'];
};

const getOperation = (
  dataOperation: ModelOperation & {
    countCreated: number;
    calculateNeedsTime: string;
    isCorrectDate: boolean;
    startTime: string;
    fullName: string;
  },
  myQuantity: number,
  remaining: number,
  isHasMaterial: boolean
): IShortOperationItem => {
  return {
    id: dataOperation.id,
    typeOperationId: dataOperation.name,
    name: dataOperation.fullName,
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

const getMark = (mark: ModelMarks): IExecutiveMark => {
  return {
    id: mark.id,
    countComplited: mark.kol,
    dateExecution: getLocalDate(mark.date_build, '-'),
    timeExecution: getTimeFromHour(mark.execution_time)
  };
};

/**
 * Получаем блоки по ПЗ
 * @param positions
 */
const getProductionTaskBody = (
  positions: IGetByEquipment[],
  equipment: ModelEquipment
): IExecutiveTableItem[] => {
  let tasks: IExecutiveTableItem[] = [];
  tasks = positions.map(item => getTaskByEquipmentItem(item, equipment));

  return tasks;
};

const handlePrint = (): void => {
  printJS({
    printable: 'task-by-equipment-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственная задание',
    ignoreElements: [
      'task-by-equipment-print',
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
};

const getData = async (equipmentId: number): Promise<void> => {
  const taskId =
    route.params.taskId === 'null' ? null : Number(route.params.taskId);
  state.data = await fetchGetTaskByEquipment({
    equipmentId,
    taskId,
    range: range.value,
    searchString: state.searchString,
    workStartCalcTypeFilter: state.startTimeType || WorkStartCalcTypeFilter.all
  });
};

const setData = async (equipmentId: number): Promise<void> => {
  await getData(equipmentId);
  state.tasks = getProductionTaskBody(
    state.data.positions,
    state.data.equipment
  );
};

/**
 * Инициализация данных
 */
const init = async (equipmentId: number): Promise<void> => {
  try {
    state.loader = true;

    fetchWorkload(StockOrderType.metall, { equipmentId });

    await setData(equipmentId);
    setTotalTime();
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    state.loader = false;
  }
};

const reset = (): void => {
  state.data = {
    positions: [],
    equipment: { name: '' },
    totalData: {
      totalProductionTaskOrdered: 0,
      totalProductionTime: 0,
      totalRemaining: 0,
      totalTimeToPrepare: 0
    }
  };
  state.tasks = [];
  executiveTable.value?.unmountCloseModal();
};

/**
 * Устанавливаем данные для фильтров, чтобы при обновление страницы они сохранились
 */
const setPath = (): void => {
  setQueries({
    startDate: range.value?.start ? range.value?.start.toString() : null,

    endDate: range.value?.end ? range.value?.end.toString() : null,

    startTimeType: state.startTimeType,
    q: state.searchString
  });
};

watch([() => state.searchString, () => state.startTimeType], async () => {
  state.loader = true;

  const equipmentId = Number(route.params.equipmentId);
  setPath();
  await setData(equipmentId);
  state.loader = false;
});

watch(
  () => configTables.value?.production_task_by_equipment,
  config => {
    // При загрузке или сохранении настроек пересобираем порядок exportColumns.
    syncExportColumnsByConfig((config ?? []) as ITableConfigItem[]);
  },
  { deep: true, immediate: true }
);

watch(isOpen, () => {
  if (isOpen.value) {
    handleOpenSelectedVisible();
  } else {
    handleCloseSelectColumns();
  }
});

watch([() => range.value.start, () => range.value.end], () => {
  const equipmentId = Number(route.params.equipmentId);
  init(equipmentId);
  setPath();
});

onBeforeRouteUpdate(to => {
  const equipmentId = Number(to.params.equipmentId);
  reset();
  init(equipmentId);
});

onMounted(async () => {
  if (!props.equipmentId || props.equipmentId === 'null') {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  try {
    const equipmentId = Number(route.params.equipmentId);
    const res = await fetchGetStartTimeDetalByEquipmentId(equipmentId);

    date.value = new Date(res?.time || Date.now());

    init(equipmentId);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
});
</script>

<style scoped>
.task-by-equipment__content {
  display: flex;
  flex-direction: column;
  gap: 15px;

  --accordion-title-font-weight: 400;
}

.task-by-equipment__list {
  overflow: auto;
  padding: 15px;
  border-radius: 10px;
  background-color: var(--white);
  height: calc(100vh - 310px);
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
  color: var(--primary-color);
  font-weight: 700;
}

.task-by-equipment__button {
  align-self: flex-end;
}

.task-by-equipment__filter {
  display: flex;
  font-size: 18px;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}

.task-by-equipment__accordion {
  width: 100%;
  min-width: 755px;
  max-width: 755px;
}

.task-by-equipment__row-table,
.task-by-equipment__row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.task-by-equipment__row {
  align-items: flex-end;
  flex-wrap: wrap;
}

.task-by-equipment__select {
  width: 312px;
  --export-table-offset: 489px;
}

.task-by-equipment__chip {
  padding: 9px;
  color: var(--text-neutral-color);
}

.task-by-equipment__date
  :is(button button, .time-picker-select-content .time-picker-select-clear) {
  display: none;
}
</style>
