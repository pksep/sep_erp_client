<template>
  <BasePage class="task-by-user">
    <template #title> Производственные задания для пользователя </template>

    <template #default>
      <div class="task-by-user__content">
        <div class="task-by-user__label">
          <div class="task-by-user__label-title">Сотрудник:</div>
          <div class="task-by-user__employee">{{ state.data.user?.login }}</div>
        </div>

        <div class="task-by-user__list">
          <ExecutiveBody
            v-for="(task, idx) in state.positions"
            :key="idx"
            v-bind="task"
          />
        </div>
      </div>
    </template>
  </BasePage>
  <div v-if="!state.loader" data-testid="TaskByUser-Loader">
    <div id="print-content" data-testid="TaskByUser-PrintContent">
      <h3 data-testid="TaskByUser-User-Login">
        Сотрудник: <span class="bold">{{ state.data.user?.login }}</span>
      </h3>

      <Executive
        v-for="task of state.data.positions"
        :task="task"
        :key="task.id"
      />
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
import Executive from '@/views/Production/ProductionTask/Executive.vue';
import { onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import print from 'print-js';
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
  StockOrderType
} from '@sep-erp-server/zod-shared';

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

const printPage = (): void => {
  print({
    printable: 'print-content',
    type: 'html',
    targetStyles: ['*'],
    ignoreElements: ['add-marks'],
    documentTitle: 'Производственное задание',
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
    timeToPrepare: getTimeFromMinuts(
      item.operationExecutionTime * item.myQuantity
    ),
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
    descripiton: position.description
  };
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

  state.positions = state.data.positions.map(item =>
    getProductionTaskProps(item)
  );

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

.task-by-user {
}

.task-by-user__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.task-by-user__label {
  display: flex;
  gap: 10px;
  font-size: 18px;
}

.task-by-user__label-title {
}

.task-by-user__employee {
  color: var(--blue1);
  font-weight: 700;
}
</style>
