<template>
  <BasePage class="task-by-user">
    <template #title> Производственные задания по операциям </template>

    <template #default>
      <div class="task-by-user__list">
        <ExecutiveBody
          v-for="(task, idx) in state.positions"
          :key="idx"
          v-bind="task"
        />
      </div>
    </template>
  </BasePage>

  <div v-if="!state.loader">
    <div id="print-content">
      <div v-if="state.tasks.length">
        <Executive
          v-for="task of state.tasks"
          :key="task.id"
          :task="task"
          :show-user="true"
        />
      </div>
    </div>

    <div class="btn-control" data-testid="TaskByUser-ButtonControl">
      <button
        class="btn-small"
        @click="router.go(-1)"
        data-testid="TaskByUser-Button-Back"
      >
        Назад
      </button>
      <button
        class="btn-small btn-add"
        @click="printPage"
        data-testid="TaskByUser-Button-Print"
      >
        Печать
      </button>
    </div>
  </div>
  <Loader v-else data-testid="TaskByUser-Loader" />
</template>

<script setup lang="ts">
import { useProductionTaskStore } from '@/stores/production-task';
import Executive from '@/views/Production/ProductionTask/Executive';
import { onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import print from 'print-js';
import { showMessage } from '@/utils';
import { useOperationStore } from '@/stores/operation';
import {
  dateToFormat,
  IzdType,
  ModelMarks,
  ModelOperation,
  moreMinusNum,
  ProductionOperationType,
  ProductionTaskByTypeOperationDtoZodType,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import ExecutiveBody from '@/components/ProductionTask/ExecutiveBody.vue';
import {
  IExecutiveBodyProps,
  IExecutiveMark,
  IExecutiveTableItem,
  IShortOperationItem
} from '@/components/ProductionTask/interface';

const route = useRoute();
const router = useRouter();
const productionTaskStore = useProductionTaskStore();
const operationStore = useOperationStore();

const state = reactive({
  loader: true,
  tasks: [],
  positions: []
});

const printPage = async (): Promise<void> => {
  let title = 'Производственное задание';

  if (route.query.tOperationId) {
    const typeOperations = await operationStore.getAllTypeOperations(true);

    const findOperation = typeOperations.find(
      el => el.id === Number(route.query.tOperationId)
    );

    if (findOperation) title += ` (${findOperation.name})`;
  }

  print({
    printable: 'print-content',
    type: 'html',
    targetStyles: ['*'],
    ignoreElements: ['add-marks'],
    documentTitle: title,
    font_size: '10pt'
  });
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

const getMark = (mark: ModelMarks): IExecutiveMark => {
  return {
    id: mark.id,
    countComplited: mark.kol,
    dateExecution: dateToFormat(mark.date_build),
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
    numberTask: `№ ${position.id} от ${dateToFormat(position.createdAt)}`,
    dateExecution: new Date(position.due_data),
    descripiton: position.description,
    executer: position?.user?.login
  };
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
.operation-table {
  width: 40%;
}

.btn-control {
  margin-top: 34px;
}

.add-time-btn {
  margin: 0px;
  padding: 0px;
  width: 200px;
  height: 25px;
}
</style>
