<template>
  <BasePage
    class="task-by-user"
    data-testid="TaskByUser"
    @unmount-support="startTour"
  >
    <template #title> Производственные задания для пользователя </template>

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
            Сотрудник:
          </div>

          <div
            class="task-by-user__employee"
            data-testid="TaskByUser-Content-LabelEmployee-Login"
            data-tour-id="TaskByUser-Label"
          >
            {{ state.data.user?.login }}
          </div>
        </div>

        <div class="task-by-user__row">
          <div
            class="task-by-user__filter"
            data-testid="TaskByUser-Content-LabelDateTime"
          >
            <YCalendar
              class="task-by-user__date"
              data-testid="TaskByUser-Content-LabelDateTime-DatePicter"
              data-tour-id="TaskByUser-Filter-Date"
              is-select-time
              is-small
              :set-date="date"
              @change="handleChangeDate"
            />

            <YTooltip
              hint="Начало работ по операции"
              position="top-center"
              :data-testid="`TaskByUser-Content-LabelDateTime-Tooltip`"
            >
              <YCalendar
                data-tour-id="TaskByUser-Filter-Range"
                is-range
                :range
                @change="handleChangeRange"
              />
            </YTooltip>

            <FilterStartTime
              v-model="state.startTimeType"
              data-testid="TaskByUser-Filter-StartTime"
              is-posible-to-clear
            />

            <SettingsChip
              v-model="isOpen"
              data-testid="TaskByUser-Content-Settings"
              data-tour-id="TaskByUser-Filter-Settings"
            />
          </div>

          <Accordion
            class="task-by-user__accordion"
            data-testid="TaskByUser-Content-Accordion"
            data-tour-id="TaskByUser-Accordion-Workload"
            title="Загрузка оборудования"
            open
            :type="AccordionTypeEnum.white"
          >
            <WorkloadExecuterTable
              class="task-by-user__workload-table"
              data-testid="TaskByUser-Content-Accordion-WorkloadTable"
              :executers="stateWorkload.items"
              :type="StockOrderType.ass"
            />
          </Accordion>
        </div>

        <Loader v-if="state.loader" data-testid="TaskByUser-Loader" />

        <div class="task-by-user__row-table">
          <div class="task-by-user__list" data-testid="TaskByUser-Content-List">
            <ExecutiveContent
              ref="executiveContent"
              class="task-by-user__executive-content"
              :data-testid="`TaskByUser-Content-List-ExecutiveContent`"
              :positions="state.positions"
              :search-value="state.searchString"
              :selected-columns="state.selectedColumns"
              :sort-arr="visibleColumns"
              :total-info="state.totalInfo"
              @unmount-change-executer="unmountChangeResponsible"
              @unmount-changed-idx="unmountChangeIndex"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
            />
          </div>

          <ShiftTransition>
            <TableSettings
              v-if="isOpen"
              class="task-by-user__select"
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
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import {
  computed,
  onMounted,
  onUnmounted,
  reactive,
  useTemplateRef,
  watch
} from 'vue';
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import BasePage from '@/components/BasePage/BasePage.vue';
import ExecutiveContent from '@/components/ProductionTask/ExecutiveContent.vue';
import {
  IExecutiveBodyTotalProps,
  IExecutiveContentItem,
  IExecutiveMark,
  IShortOperationItem
} from '@/components/ProductionTask/interface';
import {
  IzdType,
  ModelMarks,
  ModelOperation,
  ProductionOperationType,
  productionTaskByUserTableConfig,
  StockOrderType,
  tablesEnumConfig,
  worksHors,
  WorkStartCalcTypeFilter
} from '@pksep/zod-shared';
import { getTimeFromMinute } from '@/utils/time';
import useCalendar from '@/extensions/use-calendar';
import Loader from '@/UI/Loader.vue';
import { isClientError } from '@pksep/reqi';
import { getTimeMinutes } from '@/utils/date/default-date';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { ProductTypeEnum } from '@/utils/enums';
import { IRangeForDatePicker } from '@/utils/interface';
import useProductionTask from '@/api/production-task';
import useFilters from '@/extensions/filters/use-filter';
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
import { handleScroll } from '@/utils/pagination';
import TableSettings from '@/UI/Table/TableSettings.vue';
import { ITableSettingsItems } from '@/UI/Table/interface';
import FilterStartTime from '@/UI/Filters/FilterStartTime.vue';
import { createOrderedTour } from '@/extensions/tour/create-ordered-tour';
import { useTour } from '@/extensions/use-tour';

const route = useRoute();
const router = useRouter();
const {
  fetchGetTaskByUser,
  fetchGetStartTimeByUserID,
  fetchSetStartTimeByUserId,
  fetchSetResponsibleToProductionTaskItem
} = useProductionTask();
const { isOpen, handleOpen, handleClose } = useSelectTablePrint();
const tableStore = useTablesStore();
const { configTables, isSending } = storeToRefs(tableStore);

const { fetchWorkload, state: stateWorkload } = useWorkloadExecuterTable();

const { date, handleChange } = useCalendar({
  defaultDate: new Date()
});

const { setQueries } = useFilters();

const props = withDefaults(
  defineProps<{
    startDate?: string | null;
    endDate?: string | null;
    taskId: string | null;
    userId: string | null;
    q?: string;
    startTimeType?: WorkStartCalcTypeFilter;
  }>(),
  {
    startDate: null,
    endDate: null,
    taskId: null,
    userId: null,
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
    label: 'Дата требуемой готовности на операцию',
    field: tablesEnumConfig.calculatedCreateTime,
    position: 12
  },
  {
    label: 'Дата планируемой готовности на операцию',
    field: tablesEnumConfig.calculateNeedsTime,
    position: 13
  },
  {
    label: 'Дельта по времени',
    field: tablesEnumConfig.deltaTime,
    position: 14
  },
  {
    label: 'Кол-во заказанное по ПЗ',
    field: tablesEnumConfig.orderedByProduction,
    position: 15
  },
  {
    label: 'Осталось сделать',
    field: tablesEnumConfig.remainingByProductionTask,
    position: 16
  },
  {
    label: 'Время на изготовление ч/мин',
    field: tablesEnumConfig.timeToProduction,
    position: 17
  },
  {
    label: 'Операции (кол-во)',
    field: tablesEnumConfig.operationsLength,
    position: 18
  },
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
  {
    label: 'Время ч/мин',
    field: tablesEnumConfig.totalTime,
    position: 23
  },
  {
    label: 'Кол-во, собрано',
    field: tablesEnumConfig.totalRemainingTime,
    position: 24
  }
];

/**
 * Создает независимую копию дефолтных колонок экспорта.
 * @returns Колонки в базовом порядке.
 */
const cloneDefaultExportColumns =
  (): ITableSettingsItems<tablesEnumConfig>[] => {
    // Копия нужна, чтобы state не мутировал общий дефолтный массив.
    return defaultExportColumns.map(column => ({ ...column }));
  };

const state = reactive<{
  positions: IExecutiveContentItem[];
  loader: boolean;
  data: any;
  totalInfo: IExecutiveBodyTotalProps;
  searchString: string;
  startTimeType: WorkStartCalcTypeFilter | null;
  selectedColumns: Set<tablesEnumConfig>;
  page: number;
  itemsCount: number;
  exportColumns: ITableSettingsItems<tablesEnumConfig>[];
}>({
  loader: true,
  data: {
    positions: [],
    user: { login: '' }
  },
  startTimeType: props.startTimeType,
  positions: [],
  totalInfo: {
    deficitTime: 0,
    remaining: 0,
    remainingForPt: 0,
    timeToPrepare: 0
  },
  page: 0,
  searchString: props.q,
  itemsCount: 0,
  exportColumns: cloneDefaultExportColumns(),
  selectedColumns: new Set()
});

const executiveContent = useTemplateRef('executiveContent');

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

/**
 * Возвращает конфиг текущей таблицы с учетом поля position.
 * @returns Конфиг таблицы производственных заданий по пользователю.
 */
const getTaskByUserConfig = (): ITableConfigItem[] => {
  // Конфиг может быть еще не загружен, поэтому используем пустой массив.
  return (configTables.value?.production_task_by_user ??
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
  state.exportColumns =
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
  if (sortedColumns.value.length === 0) return productionTaskByUserTableConfig;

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

const unmountChangeResponsible = async (
  operationPosId: number,
  userId: number
): Promise<void> => {
  try {
    state.loader = true;

    const task = state.positions.find(
      item => item.operationPositionId === operationPosId
    );

    if (!task) return;

    if (task.responsibleUser.id === userId) return;

    await fetchSetResponsibleToProductionTaskItem({
      productionPosId: operationPosId,
      userId
    });

    state.positions = state.positions.filter(
      item => item.operationPositionId !== operationPosId
    );

    const userIdpage = Number(route.params.userId);
    init(userIdpage);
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

  await tableStore.setConfigTable('production_task_by_user', items);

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

const getType = (item: any): [IzdType, ProductTypeEnum] => {
  switch (item.entityType) {
    case IzdType.detal:
      return [IzdType.detal, ProductTypeEnum.detal];

    case IzdType.cbed:
      return [IzdType.cbed, ProductTypeEnum.cbed];

    case IzdType.product:
      return [IzdType.product, ProductTypeEnum.product];

    default:
      return [IzdType.detal, ProductTypeEnum.detal];
  }
};

const returnFirstDate = (entity: any): string => {
  const { shipment } = entity;

  return getLocalDate(shipment?.date_shipments, '-');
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

const getTimeToProduction = (item: any): string => {
  const operation = item.mainOperation;

  if (!operation) return getTimeFromMinute(0);
  const timeInMinute = worksHors(operation, item.myQuantity);

  return getTimeFromMinute(timeInMinute);
};

const getMark = (mark: ModelMarks): IExecutiveMark => {
  return {
    id: mark.id,
    countComplited: mark.kol,
    dateExecution: getLocalDate(mark.date_build),
    timeExecution: getTimeMinutes(mark.execution_time)
  };
};

const getProductionTaskProps = (position: any): IExecutiveContentItem => {
  const [type, typeLabel] = getType(position);

  const operationTypeAssign = {
    [StockOrderType.ass]: ProductionOperationType.assembly,
    [StockOrderType.metall]: ProductionOperationType.metalworking
  };

  return {
    id: position.productionItemId,
    numberTask: `№ ${position.productionTaskId} от ${getLocalDate(position.productionTaskCreatedAt, '-')}`,
    dateExecution: getLocalDate(position.productionTaskDueData, '-'),
    fabricationTime: position.metalloworkingTime + position.assembleTime,
    productionTaskId: position.productionTaskId,
    idxByCurrentUser: position.idxByCurrentUser,
    createTimeMax: position.timeToPrepare,
    productionOperationpositionId: position.productionOperationPositionId,
    productionTaskDescription: position.productionTaskDescription,
    operationPositionId: position.operationPositionId,
    type,
    typeLabel,
    entityId: position.entity.id,
    description: position.entity?.description,
    shipmentId: position.shipment_id,
    designation: position.entity?.designation,
    name: position.entity?.name,
    attention: position.entity?.attention || false,
    isOrderedByStockOrder: position?.isOrderedByStockOrder,
    discontinued: position.entity?.discontinued || false,
    image: position.entity?.avaPath,
    dateShipment: returnFirstDate(position),
    countByProductionTask: position.myQuantity,
    operation: position.operationQuantity || 0,
    operationArr:
      position?.techProcess?.operations?.sort((a, b) => a.idx - b.idx) || [],
    remaining: position.remainingByProductionTask,
    currentOperation: position.mainOperation
      ? getOperation(
          position.mainOperation,
          position.myQuantity,
          position.myQuantity,
          false
        )
      : null,
    prevOperation: position.prevOperation
      ? getOperation(
          position.prevOperation,
          position.myQuantity,
          position.myQuantity,
          false
        )
      : null,
    nextOperation: position.nextOperation
      ? getOperation(
          position.nextOperation,
          position.myQuantity,
          position.myQuantity,
          false
        )
      : null,
    marks: position.mainOperation?.marks?.map(getMark) || [],
    timeToPrepare: getTimeToProduction(position),
    operationPosId: position.operationPosId,
    productionOperationType: operationTypeAssign[position.operationPosType],
    responsibleUser: position.responsibleUser,
    startTime: position.startTime
      ? getLocalDateAndTime(position.startTime, true)
      : '-',
    calculatedTime: position.planReadyTime,
    requiredTime: position.calculatedCreateTime,
    deltaTime: position.deltaTime
  };
};

const handleChangeDate = (newDate: Date): void => {
  if (!newDate) return handleChange(null);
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
};

const paginationFetch = async (): Promise<void> => {
  try {
    const userId = Number(route.params.userId);
    state.page = state.page + 1;
    await setData(userId);
  } catch {
    state.page--;
  }
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.itemsCount,
    itemsLength: state.positions.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const setTime = async (): Promise<void> => {
  const userId = Number(route.params.userId);
  try {
    await fetchSetStartTimeByUserId({
      userId,
      time: date.value.toString()
    });
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
  }
};

const getData = async (userId: number): Promise<void> => {
  const taskId =
    route.params.taskId === 'null' ? null : Number(route.params.taskId);

  if (!userId) return;

  state.data = await fetchGetTaskByUser({
    userId,
    taskId,
    range: range.value,
    page: state.page,
    searchString: state.searchString,
    workStartCalcTypeFilter: state.startTimeType || WorkStartCalcTypeFilter.all
  });

  state.itemsCount = state.data.count;
};

const setData = async (userId: number): Promise<void> => {
  await getData(userId);

  state.positions = state.positions.concat(
    state.data.positions?.map(item => getProductionTaskProps(item)) || []
  );
};

const clearPagination = (): void => {
  state.positions = [];
  state.itemsCount = 0;
  state.page = 0;
};

watch([() => state.searchString, () => state.startTimeType], async () => {
  state.page = 0;
  state.positions = [];
  setPath();
});

watch(
  () => configTables.value?.production_task_by_user,
  config => {
    // При загрузке или сохранении настроек пересобираем порядок exportColumns.
    syncExportColumnsByConfig((config ?? []) as ITableConfigItem[]);
  },
  { deep: true, immediate: true }
);

const init = async (userId: number) => {
  state.loader = true;
  if (!userId) return;

  fetchWorkload(StockOrderType.ass, {
    userId
  });
  await setData(userId);

  setTotalTime();

  state.loader = false;
};

const setTotalTime = (): void => {
  state.totalInfo = {
    deficitTime: state?.data?.totalData?.totalChildDeficit || 0,
    remaining: state?.data?.totalData?.totalRemaining || 0,
    remainingForPt: state?.data?.totalData?.totalProductionTaskOrdered || 0,
    timeToPrepare: state?.data?.totalData?.totalProductionTime || 0
  };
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

const reset = (): void => {
  state.data = {
    positions: [],
    user: { login: '' }
  };
  state.positions = [];
  executiveContent.value?.unmountCloseModal();
  clearPagination();
};

watch([() => range.value.start, () => range.value.end], () => {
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
  () => date.value,
  async (newVal, oldVal) => {
    if (oldVal && newVal.toString() !== oldVal.toString()) {
      await setTime();
    }
    const userId = Number(route.params.userId);

    reset();
    init(userId);
  }
);

onBeforeRouteUpdate(to => {
  reset();

  const userId = Number(to.params.userId);
  init(userId);
});

onMounted(async () => {
  const userId = Number(route.params.userId);
  if (!userId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  const res = await fetchGetStartTimeByUserID(userId);

  date.value = new Date(res?.time || Date.now());
});

onUnmounted(() => {
  clearPagination();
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

.task-by-user__label {
  display: flex;
  font-size: 18px;
  gap: 10px;
  align-items: center;
}

.task-by-user__filter {
  display: flex;
  font-size: 18px;
  max-height: 44px;
  gap: 10px;
  align-items: center;
}

.task-by-user__employee {
  color: var(--primary-color);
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
  min-width: 755px;
  max-width: 755px;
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
  color: var(--text-neutral-color);
}

.task-by-user__date
  :is(button button, .time-picker-select-content .time-picker-select-clear) {
  display: none;
}
</style>
