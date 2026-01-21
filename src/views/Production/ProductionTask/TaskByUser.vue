<template>
  <BasePage class="task-by-user">
    <template #title> Производственные задания для пользователя </template>

    <template #default>
      <div id="task-by-user-content" class="task-by-user__content">
        <div class="task-by-user__label">
          <div class="task-by-user__label-title">Сотрудник:</div>
          <div class="task-by-user__employee">{{ state.data.user?.login }}</div>
        </div>
        <div class="task-by-user__label">
          <div class="task-by-user__label-title">Дата:</div>

          <YCalendar is-small :set-date="date" @change="handleChangeDate" />

          <div class="task-by-user__label-title">Время:</div>

          <YTimePicker
            hide-clear-button
            :model-value="date"
            @update:model-value="handleChangeTime"
          />
        </div>
        <Loader v-if="state.loader" data-testid="TaskByUser-Loader" />

        <div class="task-by-user__list">
          <ExecutiveContent
            ref="executiveContent"
            :positions="state.positions"
            :total-info="state.totalInfo"
            @unmount-changed-idx="unmountChangeIndex"
          />
        </div>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { useProductionTaskStore } from '@/stores/production-task';
import { reactive, useTemplateRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import BasePage from '@/components/BasePage/BasePage.vue';
import ExecutiveContent from '@/components/ProductionTask/ExecutiveContent.vue';
import {
  IExecutiveBodyProps,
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
  worksHors
} from '@pksep/zod-shared';
import { getTimeFromMinute } from '@/utils/time';
import useCalendar from '@/extensions/use-calendar';
import Loader from '@/UI/Loader.vue';
import { isClientError } from '@pksep/reqi';
import { getTimeMinutes } from '@/utils/date/default-date';
import { getLocalDate } from '@/utils/date/date-to-locale';

const route = useRoute();
const router = useRouter();
const productionTaskStore = useProductionTaskStore();
const { date, handleChange } = useCalendar({
  defaultDate: await productionTaskStore
    .getStartTime(+route.params.userId)
    .then(res => new Date(res?.time || Date.now()))
});

const state = reactive<{
  positions: IExecutiveBodyProps[];
  loader: boolean;
  data: any;
  totalInfo: IExecutiveBodyTotalProps;
}>({
  loader: true,
  data: {
    positions: [],
    user: { login: '' }
  },
  positions: [],
  totalInfo: {
    deficitTime: 0,
    remaining: 0,
    remainingForPt: 0,
    timeToPrepare: 0
  }
});

const executiveContent = useTemplateRef('executiveContent');

const unmountChangeIndex = async (id: number, idx: number): Promise<void> => {
  const userId = Number(route.params.userId);
  const taskId = Number(route.params.taskId);

  try {
    state.loader = true;
    await productionTaskStore.setOrderIndex(idx, id);
    state.data = await productionTaskStore.fetchGetTaskByUser({
      userId,
      taskId
    });

    state.positions =
      state.data.positions?.map(item => getProductionTaskProps(item)) || [];

    setTotalTime();
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }

    // Если произошла ошибка изменения индекса, то устанавливаем уже переданные данные в компонент
    // чтобы вернуть позиции ошибки
    if (executiveContent) {
      executiveContent.value.init();
    }
  } finally {
    state.loader = false;
  }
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

  const currentOperation = item.userOperations?.current
    ? getOperation(item.userOperations.current, item.myQuantity)
    : null;

  console.log('item', item);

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
    currentOperation: currentOperation,
    prevOperation: item.userOperations?.before
      ? getOperation(item.userOperations.before, item.myQuantity)
      : null,
    nextOperation: item.userOperations?.after
      ? getOperation(item.userOperations.after, item.myQuantity)
      : null,
    marks: item.userOperations?.current?.marks?.map(getMark) || [],
    timeToPrepare: getTimeToProduction(item),
    productionTaskId,
    operationPosId: item.operationPosId,
    productionOperationType: operationTypeAssign[stockOrderType],
    responsibleUser: item.responsibleUser,
    startTime: item.startTime,
    remainingByProductionTask: item.remainingByProductionTask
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

  return getLocalDate(shipment?.date_shipments, '-');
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

const getProductionTaskProps = (position: any): IExecutiveBodyProps => {
  const task = getTaskByUserItem(
    position.workingPosition,
    position.id,
    position.working_type
  );

  console.log('position', position);

  return {
    id: position.id,
    task: task,
    numberTask: `№ ${position.id} от ${getLocalDate(position.createdAt, '-')}`,
    dateExecution: new Date(position.due_data),
    fabricationTime:
      position.workingPosition.metalloworkingTime +
      position.workingPosition.assembleTime,
    relativeTime: position.workingPosition.relativeTime,
    descripiton: position.description,
    idxByCurrentUser: position.idxByCurrentUser,
    quantityMax: position.quantityMax,
    createTimeMax: position.createTimeMax,
    endDate: position.endDate,
    operationPosId: position.workingPosition.operationPosId,
    productionOperationpositionId:
      position.workingPosition.productionOperationpositionId
  };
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
  const userId = Number(route.params.userId);

  await productionTaskStore.setStartTime({
    userId,
    time: date.value.toString()
  });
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

  state.positions =
    state.data.positions?.map(item => getProductionTaskProps(item)) || [];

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
  color: var(--primary-color);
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

:deep(.date-picker-close-yui-kit) {
  display: none !important;
}
</style>
