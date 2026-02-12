<template>
  <BasePage class="task-by-equipment" data-testid="TaskByEquipment">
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
          >
            {{ state.data.equipment?.name }}
          </div>
        </div>

        <div
          class="task-by-equipment__filter"
          data-testid="TaskByUser-Content-LabelDateTime"
        >
          <div
            class="task-by-equipment__label-title"
            data-testid="TaskByUser-Content-LabelDateTime-Title"
          >
            Дата:
          </div>

          <YCalendar
            class="task-by-equipment__date"
            data-testid="TaskByUser-Content-LabelDateTime-DatePicter"
            is-small
            :set-date="date"
            @change="handleChangeDate"
          />

          <div
            class="task-by-equipment__label-title"
            data-testid="TaskByUser-Content-LabelDateTime-Time"
          >
            Время:
          </div>

          <YTimePicker
            data-testid="TaskByUser-Content-LabelDateTime-TimePicter"
            hide-clear-button
            :model-value="date"
            @update:model-value="handleChangeTime"
          />

          <YCalendar is-range :range @change="handleChangeRange" />
        </div>

        <div
          v-if="!state.loader"
          class="task-by-equipment__list"
          data-testid="TaskByEquipment-Content-List"
        >
          <ExecutiveEquipment
            ref="table"
            class="task-by-equipment__table"
            :items="state.tasks"
            :total-info="state.totalInfo"
            @unmount-change-idx="unmountChangeIndex"
          />
        </div>

        <Loader
          v-else
          class="task-by-equipment__loader"
          data-testid="TaskByEquipment-Loader"
        />

        <YButton
          id="task-by-equipment-print"
          class="task-by-equipment__button"
          data-testid="TaskByEquipment-Content-ButtonPrint"
          size="small"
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
import { useProductionTaskStore } from '@/stores/production-task';
import { onMounted, reactive, useTemplateRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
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
  moreMinusNum,
  ProductionOperationType,
  StockOrderType,
  worksHors,
  IGetByEquipment
} from '@pksep/zod-shared';
import { getTimeFromHour, getTimeFromMinute } from '@/utils/time';
import printJS from 'print-js';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import ExecutiveEquipment from '@/components/ProductionTask/ExecutiveEquipment.vue';
import useCalendar from '@/extensions/use-calendar';
import { IRangeForDatePicker } from 'local-packages/sep-yui/dist';
import useProductionTask from '@/api/production-task';
import { isClientError } from '@pksep/reqi';

const route = useRoute();
const router = useRouter();
const productionTaskStore = useProductionTaskStore();
const {
  fetchGetStartTimeDetalByEquipmentId,
  fetchSetStartTimeDetalByEquipmentId,
  fetchChangeDetalIdxByOperationPosId
} = useProductionTask();
const { date, handleChange } = useCalendar({
  defaultDate: await fetchGetStartTimeDetalByEquipmentId(
    +route.params.equipmentId
  ).then(res => new Date(res?.time || Date.now()))
});

const defaultRange: IRangeForDatePicker = {
  start: new Date(),
  end: new Date()
};

const { range, handleChange: handleChangeRange } = useCalendar({
  defaultRange
});

const equipmentId = Number(route.params.equipmentId);
const taskId = Number(route.params.taskId);
const state = reactive<{
  loader: boolean;
  data: any;
  tasks: IExecutiveTableItem[];
  totalInfo: IExecutiveBodyTotalProps;
}>({
  loader: true,
  data: {
    positions: [],
    equipment: { name: '' }
  },
  tasks: [],
  totalInfo: {
    deficitTime: 0,
    remaining: 0,
    remainingForPt: 0,
    timeToPrepare: 0
  }
});

const executiveTable = useTemplateRef<InstanceType<
  typeof ExecutiveEquipment
> | null>('table');

const unmountChangeIndex = async (id: number, idx: number): Promise<void> => {
  const userId = Number(route.params.userId);
  const taskId = Number(route.params.taskId);

  try {
    state.loader = true;
    await fetchChangeDetalIdxByOperationPosId(idx, id);
    state.data = await productionTaskStore.fetchGetTaskByUser({
      userId,
      taskId
    });

    state.tasks =
      state.data.positions?.map(item => getProductionTaskProps(item)) || [];

    setTotalTime();
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }

    // Если произошла ошибка изменения индекса, то устанавливаем уже переданные данные в компонент
    // чтобы вернуть позиции ошибки
    if (executiveTable.value) {
      executiveTable.value.init();
    }
  } finally {
    state.loader = false;
  }
};

const handleChangeTime = (newDate: Date): void => {
  date.value = new Date(newDate);
};

const handleChangeDate = (newDate: Date): void => {
  const hours = date.value.getHours();
  const minuts = date.value.getMinutes();

  const formatedDate = new Date(
    newDate.getFullYear(),
    newDate.getMonth(),
    newDate.getDate(),
    hours,
    minuts
  );
  handleChange(formatedDate);
};

const setTime = async (): Promise<void> => {
  const equipmentId = Number(route.params.equipmentId);
  try {
    await fetchSetStartTimeDetalByEquipmentId(
      equipmentId,
      date.value.toString()
    );
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

const getTaskByEquipmentItem = (item: IGetByEquipment): IExecutiveTableItem => {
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
    dateShipment: item.timeToPrepare
      ? getTimeFromMinute(item.timeToPrepare)
      : '-',
    dateExecution: getLocalDate(item?.productionTaskDueData, '-'),
    countByProductionTask: item.orderedByCurrentTask,
    operation: item.operationQuantity || 0,
    remaining: leftToDo(item),
    currentOperation: item.mainOperation
      ? getOperation(item.mainOperation, item.orderedByCurrentTask)
      : null,
    prevOperation: item.prevOperation
      ? getOperation(item.prevOperation, item.orderedByCurrentTask)
      : null,
    nextOperation: item.nextOperation
      ? getOperation(item.nextOperation, item.orderedByCurrentTask)
      : null,
    marks: item.mainOperation?.marks?.map(getMark) || [],
    timeToPrepare: getTimeFromMinute(getTimeToProduction(item)),
    productionTaskId: item.productionTaskId,
    productionOperationType: operationTypeAssign[item.operationPosType],
    requiredTime: item.planReadyTime,
    calculatedTime: item.calculatedCreateTime,
    startTime: item?.startTime ? getLocalDateAndTime(item.startTime, true) : '-'
  };
};

const getTotalInfo = (positions: IGetByEquipment): IExecutiveBodyTotalProps => {
  const totalInfo: IExecutiveBodyTotalProps = {
    deficitTime: 0,
    remaining: 0,
    remainingForPt: 0,
    timeToPrepare: 0
  };

  positions.forEach(item => {
    totalInfo.deficitTime += item.timeToPrepare;
    totalInfo.remaining += leftToDo(item);
    totalInfo.remainingForPt += item.orderedByCurrentTask;
    totalInfo.timeToPrepare += getTimeToProduction(item);
  });

  return totalInfo;
};

const setTotalTime = (): void => {
  state.totalInfo = getTotalInfo(state.data.positions);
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

const leftToDo = (item: any): number => {
  const marks = item?.mainOperation?.marks;

  if (!marks) return item.orderedByCurrentTask;

  const createByMarks = marks.reduce((curr, mark) => curr + mark.kol, 0);

  return moreMinusNum(item.orderedByCurrentTask - createByMarks);
};

const getOperation = (
  dataOperation: ModelOperation & { countCreated: number; fullName: string },
  orderedByCurrentTask: number
): IShortOperationItem => {
  return {
    id: dataOperation.id,
    typeOperationId: dataOperation.tOperationId,
    name: dataOperation.fullName,
    complited: dataOperation.countCreated,
    total: orderedByCurrentTask
  };
};

const getTimeToProduction = (item: any): number => {
  const operation = item.mainOperation;
  if (!operation) getTimeFromMinute(0);
  const timeInMinute = worksHors(operation, item.remainingByProductionTask);

  return timeInMinute;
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
  positions: IGetByEquipment[]
): IExecutiveTableItem[] => {
  let tasks: IExecutiveTableItem[] = [];
  tasks = positions.map(getTaskByEquipmentItem);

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
      }
    `
  });
};

const init = async (): Promise<void> => {
  if (!equipmentId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  try {
    state.data = await productionTaskStore.fetchGetTaskByEquipment({
      equipmentId,
      taskId
    });

    state.tasks = getProductionTaskBody(state.data.positions);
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

watch(
  () => date.value,
  async (newVal, oldVal) => {
    if (oldVal && newVal.toString() !== oldVal.toString()) {
      await setTime();
    }

    init();
  },
  { immediate: true }
);

onMounted(async () => {
  // init();
});
</script>

<style scoped>
.task-by-equipment__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.task-by-equipment__list {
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
  max-height: 44px;
  gap: 10px;
  align-items: center;
}

:deep(.date-picker-yui-kit__header-btn_table-view) {
  padding: 9px 10px !important;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}

.task-by-equipment__date:deep(.date-picker-close-yui-kit) {
  display: none !important;
}
</style>
