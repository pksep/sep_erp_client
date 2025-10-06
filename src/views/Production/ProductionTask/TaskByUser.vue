<template>
  <BasePage class="task-by-user">
    <template #title> Производственные задания для пользователя </template>

    <template #default>
      <div class="task-by-user__content" id="task-by-user-content">
        <div class="task-by-user__label">
          <div class="task-by-user__label-title">Сотрудник:</div>
          <div class="task-by-user__employee">{{ state.data.user?.login }}</div>
        </div>

        <YButton
          class="task-by-user__button"
          id="task-by-user-print"
          size="small"
          @click="handlePrint"
        >
          <template #left-icon>
            <YIcon
              class="task-by-user__icon"
              name="printer"
              width="16"
              height="16"
            />
          </template>

          <template #default> Печать </template>
        </YButton>

        <div v-if="!state.loader" class="task-by-user__list">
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
import { useProductionTaskStore } from '@/stores/production-task';
import { onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import BasePage from '@/components/BasePage/BasePage.vue';
import ExecutiveBody from '@/components/ProductionTask/ExecutiveBody.vue';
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
import printJS from 'print-js';

const route = useRoute();
const router = useRouter();
const productionTaskStore = useProductionTaskStore();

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
    productionOperationType: operationTypeAssign[stockOrderType]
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

const getProductionTaskProps = (position: any): IExecutiveBodyProps => {
  const tasks = position.workingPosition.map(work =>
    getTaskByUserItem(work, position.id, position.working_type)
  );

  return {
    tasks,
    numberTask: `№ ${position.id} от ${dateToFormat(position.createdAt)}`,
    dateExecution: new Date(position.due_data),
    descripiton: position.description
  };
};

const handlePrint = (): void => {
  printJS({
    printable: 'task-by-user-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственная задание',
    ignoreElements: [
      'task-by-user-print',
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

onMounted(async () => {
  const userId = Number(route.params.userId);
  const taskId = Number(route.params.taskId);

  if (!userId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  state.data = await productionTaskStore.fetchGetTaskByUser({
    userId,
    taskId
  });

  state.positions =
    state.data.positions?.map(item => getProductionTaskProps(item)) || [];

  console.log(state.positions);

  state.loader = false;
});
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
}

.task-by-user__employee {
  color: var(--blue1);
  font-weight: 700;
}

.task-by-user__button {
  align-self: flex-start;
}
</style>
