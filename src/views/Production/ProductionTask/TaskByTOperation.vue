<template>
  <BasePage class="task-by-operation">
    <template #title> Производственные задания по операциям </template>

    <template #default>
      <div class="task-by-operation__content">
        <YButton
          class="task-by-operation__button"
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

        <div
          v-if="!state.loader"
          id="task-by-operation-list"
          class="task-by-operation__list"
        >
          <ExecutiveBody
            v-for="(task, idx) in state.positions"
            :key="idx"
            v-bind="task"
          />
        </div>

        <Loader v-else data-testid="TaskByUser-Loader" />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import {
  IzdType,
  ModelMarks,
  ModelOperation,
  moreMinusNum,
  ProductionOperationType,
  StockOrderType,
  worksHors
} from '@pksep/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import ExecutiveBody from '@/components/ProductionTask/ExecutiveBody.vue';
import {
  IExecutiveBodyProps,
  IExecutiveMark,
  IExecutiveTableItem,
  IShortOperationItem
} from '@/components/ProductionTask/interface';
import printJS from 'print-js';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import useProductionTask from '@/api/production-task';
import { getTimeFromMinute } from '@/utils/time';
import { ProductTypeEnum } from '@/utils/enums';

const route = useRoute();
const router = useRouter();

const { fetchProductionTaskByTOperation } = useProductionTask();

const state = reactive({
  loader: true,
  tasks: [],
  positions: []
});

const getTaskByUserItem = (item: any): IExecutiveTableItem => {
  const [type, typeLabel] = getType(item);

  const operationTypeAssign = {
    [StockOrderType.ass]: ProductionOperationType.assembly,
    [StockOrderType.metall]: ProductionOperationType.metalworking
  };

  const total = item.myQuantity;
  const currentOperation = item.currentOperation
    ? getOperation(item.currentOperation, total)
    : null;

  const prevOperation = item.prevOperation
    ? getOperation(item.prevOperation, total)
    : null;

  const nextOperation = item.nextOperation
    ? getOperation(item.nextOperation, total)
    : null;

  return {
    type,
    typeLabel,
    id: item.assembleId || item.metalloworkingId,
    entityId: item.entity?.id,
    description: item.entity?.description,
    shipmentId: item.shipment_id,
    designation: item.entity?.designation,
    name: item.entity?.name,
    attention: item.entity?.attention || false,
    discontinued: item.entity?.discontinued || false,
    image: item.entity?.ava_path,
    dateShipment: item.createTimeMax
      ? getTimeFromMinute(item.createTimeMax)
      : '-',
    countByProductionTask: total,
    operation: item.operationsLength || 0,
    currentOperation,
    prevOperation,
    nextOperation,
    startTime: item.startTime ? getLocalDateAndTime(item.startTime, true) : '-',
    operationPosId: item.operationPosId,
    marks: item.currentOperation?.marks?.map(getMark) || [],
    timeToPrepare: getTimeToProduction(item),
    remaining: leftToDo(item, item.productionTaskId),
    productionTaskId: item.productionTaskId,
    productionOperationType: operationTypeAssign[item.producitonTaskType],
    requiredTime: item.planReadyTime
      ? getLocalDateAndTime(item.planReadyTime, true)
      : '-',
    calculatedTime: item.calculatedCreateTime
      ? getLocalDateAndTime(item.calculatedCreateTime, true)
      : '-'
  };
};

const getTimeToProduction = (item: any): string => {
  const operation = item.currentOperation;
  if (!operation) getTimeFromMinute(0);
  const timeInMinute = worksHors(operation, item.myQuantity);

  return getTimeFromMinute(timeInMinute);
};

const getType = (item: any): [IzdType, string] => {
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

const getMark = (mark: ModelMarks): IExecutiveMark => {
  return {
    id: mark.id,
    countComplited: mark.kol,
    dateExecution: getLocalDate(mark.date_build, '-'),
    timeExecution: getTime(mark.execution_time)
  };
};

/**
 * Получаем строку времени по часу
 * @param hour
 */
const getTime = (hour: number): string => {
  const minuts = hour * 60;

  const hourLabel = Number(hour.toFixed(2));
  const minutsLabel = Number(minuts.toFixed(2));

  return `${hourLabel} / ${minutsLabel}`;
};

const getProductionTaskProps = (position: any[]): IExecutiveBodyProps[] => {
  const PTMap = new Map<number, IExecutiveTableItem[]>();
  const PTAdditional = {};

  position.forEach(item => {
    const task = getTaskByUserItem(item);
    const arr = PTMap.get(task.productionTaskId);

    if (arr) {
      arr.push(task);
    } else {
      PTMap.set(task.productionTaskId, [task]);
    }

    PTAdditional[task.productionTaskId] = {
      numberTask: `№ ${item.productionTaskId} от ${getLocalDate(item.createdAt, '-')}`,
      dateExecution: new Date(item.productionTaskDueData),
      descripiton: item.productionTaskDescription
    };
  });

  const tasks: IExecutiveBodyProps[] = [];

  for (const [productionTaskId, task] of PTMap.entries()) {
    tasks.push({
      tasks: task,
      numberTask: PTAdditional[productionTaskId].numberTask,
      dateExecution: PTAdditional[productionTaskId].dateExecution,
      descripiton: PTAdditional[productionTaskId].descripiton
    });
  }

  return tasks;
};

const handlePrint = (): void => {
  printJS({
    printable: 'task-by-operation-list',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственная задание',
    ignoreElements: ['executive-table__th_mark', 'executive-table__td_mark'],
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

onMounted(async () => {
  if (!route.query.productionOperationType || !route.query.tOperationId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  const responnse = await fetchProductionTaskByTOperation({
    operationTypeId: route?.query.tOperationId
      ? +route?.query.tOperationId
      : null,
    taskId: route?.query?.productionTaskIds
      ? +route?.query?.productionTaskIds
      : null,
    productionOperationType: route?.query?.productionOperationType
  });

  if (responnse.positions)
    state.positions = getProductionTaskProps(responnse.positions);

  state.loader = false;
});
</script>

<style scoped>
.task-by-operation__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.task-by-operation__button {
  align-self: flex-start;
}

.task-by-operation__list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
</style>
