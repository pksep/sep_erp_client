<template>
  <BasePage class="task-by-equipment">
    <template #title> Производственные задания по оборудованию </template>

    <template #default>
      <div id="task-by-equipment-content" class="task-by-equipment__content">
        <div class="task-by-equipment__label">
          <div class="task-by-equipment__label-title">Оборудование:</div>
          <div class="task-by-equipment__equipment">
            {{ state.data.equipment?.name }}
          </div>
        </div>

        <YButton
          id="task-by-equipment-print"
          class="task-by-equipment__button"
          size="small"
          @click="handlePrint"
        >
          <template #left-icon>
            <YIcon
              class="task-by-equipment__icon"
              height="16"
              name="printer"
              width="16"
            />
          </template>

          <template #default> Печать </template>
        </YButton>

        <div v-if="!state.loader" class="task-by-equipment__list">
          <ExecutiveBody
            v-for="(task, idx) in state.positions"
            :key="idx"
            v-bind="task"
            is-show-extension-time
          />
        </div>

        <Loader v-else data-testid="TaskByEquipment-Loader" />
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
  IzdType,
  ModelMarks,
  ModelOperation,
  moreMinusNum,
  ProductionOperationType,
  StockOrderType,
  worksHors
} from '@pksep/zod-shared';
import { getTimeFromHour, getTimeFromMinute } from '@/utils/time';
import printJS from 'print-js';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';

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
    equipment: { name: '' }
  },
  positions: []
});

const getTaskByEquipmentItem = (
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
    currentOperation: item.equipmentOperations?.current
      ? getOperation(item.equipmentOperations.current, item.myQuantity)
      : null,
    prevOperation: item.equipmentOperations?.before
      ? getOperation(item.equipmentOperations.before, item.myQuantity)
      : null,
    nextOperation: item.equipmentOperations?.after
      ? getOperation(item.equipmentOperations.after, item.myQuantity)
      : null,
    marks: item.equipmentOperations?.current?.marks?.map(getMark) || [],
    timeToPrepare: getTimeToProduction(item),
    productionTaskId,
    productionOperationType: operationTypeAssign[stockOrderType],
    requiredTime: item.calculateNeedsTime
      ? getLocalDateAndTime(item.calculateNeedsTime, true)
      : '-',
    calculatedTime: item.calculatedCreateTime
      ? getLocalDateAndTime(item.calculatedCreateTime, true)
      : '-'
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
  const marks = item?.equipmentOperations?.current?.marks;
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
  const operation = item.equipmentOperations?.current;
  if (!operation) getTimeFromMinute(0);
  const timeInMinute = worksHors(operation, item.myQuantity);

  return getTimeFromMinute(timeInMinute);
};

const getMark = (mark: ModelMarks): IExecutiveMark => {
  return {
    id: mark.id,
    countComplited: mark.kol,
    dateExecution: getLocalDate(mark.date_build, '-'),
    timeExecution: getTimeFromHour(mark.execution_time)
  };
};

const getProductionTaskProps = (position: any): IExecutiveBodyProps => {
  const tasks = position.workingPosition.map(work =>
    getTaskByEquipmentItem(work, position.id, position.working_type)
  );

  return {
    tasks,
    numberTask: `№ ${position.id} от ${getLocalDate(position.createdAt, '-')}`,
    dateExecution: new Date(position.due_data),
    descripiton: position.description
  };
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

onMounted(async () => {
  const equipmentId = Number(route.params.equipmentId);
  const taskId = Number(route.params.taskId);

  if (!equipmentId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  state.data = await productionTaskStore.fetchGetTaskByEquipment({
    equipmentId,
    taskId
  });

  state.positions =
    state.data.positions?.map(item => getProductionTaskProps(item)) || [];

  state.loader = false;
});
</script>

<style scoped>
.task-by-equipment__content,
.task-by-equipment__list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.task-by-equipment__label {
  display: flex;
  gap: 10px;
  font-size: 18px;
}

.task-by-equipment__equipment {
  color: var(--primary-color);
  font-weight: 700;
}

.task-by-equipment__button {
  align-self: flex-start;
}
</style>
