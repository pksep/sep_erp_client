<template>
  <BasePage class="task-by-user">
    <template #title> Производственные задания для пользователя </template>

    <template #default>
      <div class="task-by-user__content" id="task-by-user-content">
        <div class="task-by-user__label">
          <div class="task-by-user__label-title">Сотрудник:</div>
          <div class="task-by-user__employee">{{ state.data.user?.login }}</div>
        </div>
        <div class="task-by-user__label">
          <div class="task-by-user__label-title">Дата:</div>
          <YCalendar is-small :set-date="date" @change="handleChangeDate" />
          <div class="task-by-user__label-title">Время:</div>
          <YTimePicker v-model="date" />
        </div>
        <Loader v-if="state.loader" data-testid="TaskByUser-Loader" />

        <div v-else class="task-by-user__list">
          <ExecutiveContent
            :positions="state.positions"
            @unmount-handle-change-idx="init"
          />
        </div>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { useProductionTaskStore } from '@/stores/production-task';
import { reactive, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import BasePage from '@/components/BasePage/BasePage.vue';
import ExecutiveContent from '@/components/ProductionTask/ExecutiveContent.vue';
import {
  IExecutiveBodyProps,
  IExecutiveMark,
  IExecutiveTableItem,
  IShortOperationItem
} from '@/components/ProductionTask/interface';
import {
  dateToFormat,
  IzdType,
  ModelMarks,
  ModelOperation,
  moreMinusNum,
  ProductionOperationType,
  StockOrderType,
  worksHors
} from '@sep-erp-server/zod-shared';
import { getTimeFromHour, getTimeFromMinute } from '@/utils/time';
import useCalendar from '@/extensions/use-calendar';
import Loader from '@/UI/Loader.vue';

const route = useRoute();
const router = useRouter();
const productionTaskStore = useProductionTaskStore();
const { date, handleChange: handleChangeDate } = useCalendar({
  defaultDate: new Date()
});

const state = reactive<{
  positions: IExecutiveBodyProps[];
  loader: boolean;
  data: any;
}>({
  loader: true,
  data: {
    positions: [],
    user: { login: '' }
  },
  positions: []
});

// TODO взять функцию из zod
const calculateEndDate = (startDate: Date, totalMinutes: number): Date => {
  let currentDate = new Date(startDate);
  let remainingMinutes = totalMinutes;
  const workDayHours = 8;

  while (remainingMinutes > 0) {
    const dayOfWeek = currentDate.getUTCDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      currentDate.setUTCDate(currentDate.getUTCDate() + 1);
      currentDate.setUTCHours(5, 0, 0, 0);
      continue;
    }

    const workDayEnd = new Date(currentDate);
    workDayEnd.setUTCHours(5 + workDayHours, 0, 0, 0);

    const availableMinutesToday = Math.min(
      remainingMinutes,
      (workDayEnd.getTime() - currentDate.getTime()) / (1000 * 60)
    );

    if (availableMinutesToday > 0) {
      currentDate = new Date(
        currentDate.getTime() + availableMinutesToday * 60 * 1000
      );
      remainingMinutes -= availableMinutesToday;
    }

    if (remainingMinutes > 0) {
      currentDate.setUTCDate(currentDate.getUTCDate() + 1);
      currentDate.setUTCHours(5, 0, 0, 0);
    }
  }

  return currentDate;
};

const getTaskByUserItem = (
  item: any,
  productionTaskId: number,
  stockOrderType: StockOrderType
): IExecutiveTableItem => {
  const [type, typeLabel] = getType(item);

  const operationTypeAssign = {
    [StockOrderType.ass]: ProductionOperationType.assembly,
    [StockOrderType.metall]: ProductionOperationType.metalworking
  };

  return {
    type,
    typeLabel,
    id: item.id,
    entityId: item.cbed_id || item.detal_id || item.product_id,
    description: item.entity?.description,
    shipmentId: item.shipment_id,
    designation: item.entity?.designation,
    name: item.entity?.name,
    attention: item.entity?.attention || false,
    discontinued: item.entity?.discontinued || false,
    image: item.entity?.ava_path,
    dateShipment: returnFirstDate(item),
    countByProductionTask: item.myQuantity,
    operation: item.entity?.techProcesses?.operations?.length || 0,
    remaining: leftToDo(item, productionTaskId),
    currentOperation: item.userOperations?.current
      ? getOperation(item.userOperations.current, item.myQuantity)
      : null,
    prevOperation: item.userOperations?.before
      ? getOperation(item.userOperations.before, item.myQuantity)
      : null,
    nextOperation: item.userOperations?.after
      ? getOperation(item.userOperations.after, item.myQuantity)
      : null,
    marks: item.userOperations?.current?.marks?.map(getMark) || [],
    timeToPrepare: getTimeToProduction(item),
    productionTaskId,
    productionOperationType: operationTypeAssign[stockOrderType],
    responsibleUser: item.responsibleUser
  };
};

const getType = (item: any): [IzdType, string] => {
  if (item.detal_id) {
    return [IzdType.detal, 'Д'];
  }

  if (item.product_id) {
    return [IzdType.product, 'ИЗД'];
  }

  if (item.cbed_id) {
    return [IzdType.cbed, 'СБ'];
  }

  return [IzdType.detal, 'Д'];
};

const returnFirstDate = (entity: any): string => {
  const { shipment } = entity;

  return shipment?.date_shipments ? dateToFormat(shipment.date_shipments) : '-';
};

const leftToDo = (item: any, productionTaskId: number): number => {
  const marks = item?.userOperations?.current?.marks;
  if (!marks) return item.myQuantity;

  const createByMarks = marks.reduce(
    (curr, mark) =>
      mark.production_task_id === productionTaskId
        ? curr + Number(mark.kol)
        : curr,
    0
  );

  return moreMinusNum(item.myQuantity - createByMarks);
};

const getOperation = (
  dataOperation: ModelOperation & { createCount: number },
  myQuantity: number
): IShortOperationItem => {
  return {
    id: dataOperation.id,
    typeOperationId: dataOperation.tOperationId,
    name: dataOperation.full_name,
    complited: dataOperation.createCount,
    total: myQuantity
  };
};

const getTimeToProduction = (item: any): string => {
  const operation = item.userOperations?.current;
  if (!operation) return '0 / 0';
  const timeInMinute = worksHors(operation, item.myQuantity);

  return getTimeFromMinute(timeInMinute);
};

const getMark = (mark: ModelMarks): IExecutiveMark => {
  return {
    id: mark.id,
    countComplited: mark.kol,
    dateExecution: dateToFormat(mark.date_build),
    timeExecution: getTimeFromHour(mark.execution_time)
  };
};

const getProductionTaskProps = (position: any): any => {
  const task = getTaskByUserItem(
    position.workingPosition,
    position.id,
    position.working_type
  );

  return {
    id: position.id,
    task: task,
    numberTask: `№ ${position.id} от ${dateToFormat(position.createdAt)}`,
    dateExecution: new Date(position.due_data),
    fabricationTime:
      position.workingPosition.metalloworkingTime +
      position.workingPosition.assembleTime,
    relativeTime: position.workingPosition.relativeTime,
    descripiton: position.description,
    idxByCurrentUser: position.idxByCurrentUser
  };
};

const init = async () => {
  const userId = Number(route.params.userId);
  const taskId = Number(route.params.taskId);

  if (!userId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  state.loader = true;

  state.data = await productionTaskStore.fetchGetTaskByUser({
    userId,
    taskId
  });

  console.log(state.data);

  const timeForStart = await productionTaskStore.setStartTime({
    userId: +route.params.userId,
    time: date.value
  });

  state.positions =
    state.data.positions?.map(item => getProductionTaskProps(item)) || [];

  for (const _ of state.positions) {
    const i = state.positions.indexOf(_);

    state.positions[i].timeForStart =
      i === 0
        ? timeForStart.time
        : calculateEndDate(
            new Date(state.positions[i - 1].timeForStart),
            state.positions[i - 1].relativeTime
          );
  }

  state.loader = false;
};

watch(() => date.value, init, { immediate: true });
</script>

<style scoped>
.task-by-user__content,
.task-by-user__list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.task-by-user__label {
  display: flex;
  gap: 10px;
  font-size: 18px;
  max-height: 44px;
  align-items: center;
}

.task-by-user__employee {
  color: var(--blue1);
  font-weight: 700;
}

.task-by-user__button {
  align-self: flex-start;
}

:deep(.date-picker-yui-kit__header-btn_table-view) {
  padding: 9px 10px !important;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}
</style>
