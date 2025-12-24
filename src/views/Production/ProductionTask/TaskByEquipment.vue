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
          <ExecutiveTableNew
            ref="table"
            :items="state.positionsNew"
            :type="ExecutiveTypeEnum.equipment"
            @unmount-change-executer="unmountChangeExecuter"
            @unmount-change-idx="unmountChangePosition"
            @unmount-reset-executer="unmountResetExecuter"
          />
        </div>

        <Loader v-else data-testid="TaskByEquipment-Loader" />
      </div>

      <ModalBaseEquipment
        get-one
        :open="state.isShowEquipmentChooseModal"
        @unmount-close="unmountCloseModal"
        @unmount-response="unmountSelectEquipment"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { useProductionTaskStore } from '@/stores/production-task';
import { onMounted, reactive, useTemplateRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import BasePage from '@/components/BasePage/BasePage.vue';
import {
  IExecutiveBodyProps,
  IExecutiveMark,
  IExecutiveTableItem,
  IExecutiveTableItemNew,
  IShortOperationItem
} from '@/components/ProductionTask/interface';
import {
  IzdType,
  ModelEquipment,
  ModelMarks,
  ModelOperation,
  moreMinusNum,
  ProductionOperationType,
  StockOrderType,
  worksHors
} from '@pksep/zod-shared';
import { getTimeFromHour, getTimeFromMinute } from '@/utils/time';
import printJS from 'print-js';
import ExecutiveTableNew from '@/components/ProductionTask/ExecutiveTableNew.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import { ProductTypeEnum } from '@/utils/enums';
import ModalBaseEquipment from '@/components/Equipment/ModalBaseEquipment.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';

const route = useRoute();
const router = useRouter();
const productionTaskStore = useProductionTaskStore();

const state = reactive<{
  loader: boolean;
  data: any;
  positionsNew: IExecutiveTableItemNew[];
  isShowEquipmentChooseModal: boolean;
  changeableTaskId: number | null;
}>({
  loader: true,
  data: {
    positions: [],
    equipment: { name: '' }
  },
  isShowEquipmentChooseModal: false,
  positionsNew: [
    {
      id: 1,
      idx: 0,
      executerEntity: {
        id: 1,
        label: 'Турель'
      },
      metalloworkinId: 254981,
      executerType: ExecutiveTypeEnum.equipment,
      calculatedTimeToPrepare: '1 / 1',
      dateExecution: '1',
      designation: '1',
      entityId: 2,
      marks: [
        {
          countComplited: 1,
          dateExecution: '1',
          id: 1,
          timeExecution: '1'
        },
        {
          countComplited: 2,
          dateExecution: '2',
          id: 2,
          timeExecution: '2'
        },
        {
          countComplited: 3,
          dateExecution: '3',
          id: 3,
          timeExecution: '3'
        },
        {
          countComplited: 4,
          dateExecution: '4',
          id: 4,
          timeExecution: '4'
        },
        {
          countComplited: 5,
          dateExecution: '5',
          id: 5,
          timeExecution: '5'
        },
        {
          countComplited: 6,
          dateExecution: '6',
          id: 6,
          timeExecution: '6'
        }
      ],
      nameEntity: 'Траверса',
      operations: 5,
      prevOperation: {
        id: 1,
        name: 'Туту',
        typeOperationId: 1,
        complited: 2,
        total: 2
      },
      currentOperation: {
        id: 2,
        name: 'Тете',
        typeOperationId: 2,
        complited: 1,
        total: 2
      },
      nextOperation: {
        id: 3,
        name: 'рере',
        typeOperationId: 3,
        complited: 0,
        total: 2
      },
      quantityByPt: 2,
      remaining: 2,
      startTime: 'start',
      timeToPrepare: '1/ 1',
      timeToPrepareDeficit: '1/1',
      type: IzdType.detal,
      typeLabel: ProductTypeEnum.detal,
      attention: true,
      description: 'test',
      discontinued: true,
      imageName: '',
      imageUrl: ''
    },
    {
      id: 3,
      idx: 1,
      assembleId: 36,
      executerEntity: {
        id: 1,
        label: 'Турель'
      },
      executerType: ExecutiveTypeEnum.equipment,
      calculatedTimeToPrepare: '1 / 1',
      dateExecution: '1',
      designation: '1',
      entityId: 5,
      marks: [
        {
          countComplited: 1,
          dateExecution: '1',
          id: 1,
          timeExecution: '1'
        }
      ],
      nameEntity: 'Шток',
      operations: 5,
      prevOperation: {
        id: 1,
        name: 'Туту',
        typeOperationId: 1,
        complited: 2,
        total: 2
      },
      currentOperation: {
        id: 2,
        name: 'Тете',
        typeOperationId: 2,
        complited: 1,
        total: 2
      },
      nextOperation: {
        id: 3,
        name: 'рере',
        typeOperationId: 3,
        complited: 0,
        total: 2
      },
      quantityByPt: 2,
      remaining: 2,
      startTime: 'start',
      timeToPrepare: '1/ 1',
      timeToPrepareDeficit: '1/1',
      type: IzdType.product,
      typeLabel: ProductTypeEnum.product,
      attention: true,
      description: 'test',
      discontinued: true,
      imageName: '',
      imageUrl: ''
    },

    {
      id: 2,
      idx: 2,
      assembleId: 54,
      executerEntity: null,
      executerType: ExecutiveTypeEnum.equipment,
      calculatedTimeToPrepare: '1 / 1',
      dateExecution: '1',
      designation: '1',
      entityId: 3,
      marks: [
        {
          countComplited: 1,
          dateExecution: '1',
          id: 1,
          timeExecution: '1'
        }
      ],
      nameEntity: 'Лонеса',
      operations: 5,
      prevOperation: {
        id: 1,
        name: 'Туту',
        typeOperationId: 1,
        complited: 2,
        total: 2
      },
      currentOperation: {
        id: 2,
        name: 'Тете',
        typeOperationId: 2,
        complited: 1,
        total: 2
      },
      nextOperation: {
        id: 3,
        name: 'рере',
        typeOperationId: 3,
        complited: 0,
        total: 2
      },
      quantityByPt: 2,
      remaining: 2,
      startTime: 'start',
      timeToPrepare: '1/ 1',
      timeToPrepareDeficit: '1/1',
      type: IzdType.cbed,
      typeLabel: ProductTypeEnum.cbed,
      attention: true,
      description: 'test',
      discontinued: true,
      imageName: '',
      imageUrl: ''
    }
  ],
  changeableTaskId: 0
});

const tableRef = useTemplateRef('table');

const unmountCloseModal = (): void => {
  state.isShowEquipmentChooseModal = false;
};

/**
 * Обрабатывает изменение позиции задачи
 *
 * Отправляет запрос на изменение очереди позиции задачи, сбрасывает очердь если запрос возвращает ошибку
 * @param id
 * @param idx
 */
const unmountChangePosition = async (
  id: number,
  idx: number
): Promise<void> => {
  setTimeout(() => {
    alert('refresh' + idx + id);

    if (tableRef.value) {
      tableRef.value.refreshPositions();
    }
  }, 2000);
};

/**
 * Обрабатывает событие выбора из таблицы
 *
 * открывает модальное окно для выбора исполнителя (оборудование)
 * @param idTask
 */
const unmountChangeExecuter = (idTask: number): void => {
  const task = state.positionsNew.find(item => item.id === idTask);

  if (!task) return;

  state.changeableTaskId = idTask;

  showEquipmentSelect();
};

/**
 * Сбрасывает исполнителя задачи (оборудование)
 * @param idTask
 */
const unmountResetExecuter = async (idTask: number): Promise<void> => {
  unmountChangeExecuter(idTask);
};

/**
 * Обрабатывает выбор оборудования
 *
 * Заменяет значение исполнителя (оборудование) в задаче
 * @param value
 */
const unmountSelectEquipment = (value: ModelEquipment | null): void => {
  if (!value) return;

  if (state.changeableTaskId === null || state.changeableTaskId === undefined)
    return;

  const task = state.positionsNew.find(
    item => item.id === state.changeableTaskId
  );

  if (!task) return;

  task.executerEntity = {
    id: value.id,
    label: value.name
  };
};

/**
 * Показывает модальное окно выбора оборудования
 */
const showEquipmentSelect = (): void => {
  state.isShowEquipmentChooseModal = true;
};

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
