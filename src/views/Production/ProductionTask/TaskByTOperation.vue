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
import { useProductionTaskStore } from '@/stores/production-task';
import { onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import {
  IzdType,
  ModelMarks,
  ModelOperation,
  moreMinusNum,
  ProductionOperationType,
  ProductionTaskByTypeOperationDtoZodType,
  StockOrderType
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
import { getLocalDate } from '@/utils/date/date-to-locale';

const route = useRoute();
const router = useRouter();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  loader: true,
  tasks: [],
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

  const total = item.myQuantity;
  const currentOperation = item.userOperations?.current
    ? getOperation(item.userOperations.current, total)
    : null;

  const prevOperation = item.userOperations?.before
    ? getOperation(item.userOperations.before, total)
    : null;

  const nextOperation = item.userOperations?.after
    ? getOperation(item.userOperations.after, total)
    : null;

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
    countByProductionTask: total,
    operation: item.entity?.techProcesses?.operations?.length || 0,
    currentOperation,
    prevOperation,
    nextOperation,
    marks: item.userOperations?.current?.marks?.map(getMark) || [],
    timeToPrepare: getTimeFromMinuts(item.operationExecutionTime * total),
    remaining: leftToDo(item, productionTaskId),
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

const getTimeFromMinuts = (minuts: number): string => {
  const hour = minuts / 60;
  return getTime(hour);
};

const getProductionTaskProps = (position: any): IExecutiveBodyProps => {
  const tasks = position.workingPosition.map(work =>
    getTaskByUserItem(work, position.id, position.working_type)
  );

  return {
    tasks,
    numberTask: `№ ${position.id} от ${getLocalDate(position.createdAt, '-')}`,
    dateExecution: new Date(position.due_data),
    descripiton: position.description,
    executer: position?.user?.login
  };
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

  const query: ProductionTaskByTypeOperationDtoZodType = route.query as any;
  state.tasks = await productionTaskStore.fetchGetTaskByTOperation(query);

  state.positions = state.tasks.map(getProductionTaskProps);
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
