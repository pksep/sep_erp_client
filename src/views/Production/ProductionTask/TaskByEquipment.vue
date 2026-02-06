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

        <div
          v-if="!state.loader"
          class="task-by-equipment__list"
          data-testid="TaskByEquipment-Content-List"
        >
          <ExecutiveBody
            v-for="(task, idx) in state.positions"
            :key="idx"
            v-bind="task"
            is-show-extension-time
            :data-testid="`TaskByEquipment-Content-List-ExecutiveBody${idx}`"
          />
        </div>

        <Loader
          v-else
          class="task-by-equipment__loader"
          data-testid="TaskByEquipment-Loader"
        />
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
  worksHors,
  IGetByEquipment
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

const getTaskByEquipmentItem = (item: any): IExecutiveTableItem => {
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
    shipmentId: item.mainShipment?.id,
    designation: item.mainEntity?.designation,
    name: item.mainEntity?.name,
    attention: item.mainEntity?.attention || false,
    discontinued: item.mainEntity?.discontinued || false,
    image: item.mainEntity?.avaPath,
    dateShipment: returnFirstDate(item),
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
    timeToPrepare: getTimeToProduction(item),
    productionTaskId: item.productionTaskId,
    productionOperationType: operationTypeAssign[item.operationPosType],
    requiredTime: item.calculateNeedsTime
      ? getLocalDateAndTime(item.calculateNeedsTime, true)
      : '-',
    calculatedTime: item.calculatedCreateTime
      ? getLocalDateAndTime(item.calculatedCreateTime, true)
      : '-',
    startTime: ''
  };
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

const returnFirstDate = (entity: any): string => {
  const { shipment } = entity;

  return getLocalDate(shipment?.date_shipments, '-');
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

const getTimeToProduction = (item: any): string => {
  const operation = item.mainOperation;
  if (!operation) getTimeFromMinute(0);
  const timeInMinute = worksHors(operation, item.orderedByCurrentTask);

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

/**
 * Получаем блоки по ПЗ
 * @param positions
 */
const getProductionTaskBody = (
  positions: IGetByEquipment[]
): IExecutiveBodyProps[] => {
  // map для группировки по ПЗ
  const mapByPt = new Map<number, IGetByEquipment[]>();

  // Группируем по id ПЗ
  positions.forEach(item => {
    const arr = mapByPt.get(item.productionTaskId);
    if (arr) {
      arr.push(item);
    } else {
      mapByPt.set(item.productionTaskId, [item]);
    }
  });

  const tasks: IExecutiveBodyProps[] = [];
  // Проходимся по каждой группировке
  for (const [ptId, items] of mapByPt.entries()) {
    // Формируем блок
    const task: IExecutiveBodyProps = {
      numberTask: `№ ${ptId} от ${getLocalDate(items[0].productionTaskCreatedAt, '-')}`,
      // Формируем позицию
      tasks: items.map(getTaskByEquipmentItem),
      dateExecution: new Date(items[0].productionTaskDueData),
      descripiton: items[0].productionTaskDescription
    };

    tasks.push(task);
  }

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

  state.positions = getProductionTaskBody(state.data.positions);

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
