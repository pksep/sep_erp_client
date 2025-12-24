<template>
  <BasePage class="task-by-operation">
    <template #title> Производственные задания по операции </template>

    <template #default>
      <div id="task-by-operation-content" class="task-by-operation__content">
        <div class="task-by-operation__label">
          <div class="task-by-operation__label-title">Операция:</div>
          <div class="task-by-operation__equipment">
            {{ state.data.operation?.name }}
          </div>
        </div>

        <YButton
          id="task-by-operation-print"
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

        <div v-if="!state.loader" class="task-by-operation__list">
          <ExecutiveTableNew
            ref="table"
            :items="state.positions"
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
        :t-operation-id="+tOperationId"
        @unmount-close="unmountCloseModal"
        @unmount-response="unmountSelectEquipment"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { onMounted, reactive, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import BasePage from '@/components/BasePage/BasePage.vue';
import {
  IExecutiveMark,
  IExecutiveTableItemNew,
  IShortOperationItem
} from '@/components/ProductionTask/interface';
import {
  dateToFormat,
  IzdType,
  ModelEquipment,
  ModelMarks,
  ModelOperation,
  moreMinusNum,
  worksHors
} from '@pksep/zod-shared';
import { getTimeFromHour, getTimeFromMinute } from '@/utils/time';
import printJS from 'print-js';
import ExecutiveTableNew from '@/components/ProductionTask/ExecutiveTableNew.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import { ProductTypeEnum } from '@/utils/enums';
import ModalBaseEquipment from '@/components/Equipment/ModalBaseEquipment.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import useProductionTask from '@/api/production-task';

const router = useRouter();
const { fetchProductionTaskByTOperation } = useProductionTask();

const props = defineProps<{
  productionOperationType: string;
  tOperationId: string;
  productionTaskIds: string | string[];
}>();

const state = reactive<{
  loader: boolean;
  data: any;
  positions: IExecutiveTableItemNew[];
  isShowEquipmentChooseModal: boolean;
  changeableTaskId: number | null;
}>({
  loader: true,
  data: {
    positions: [],
    equipment: { name: '' }
  },
  isShowEquipmentChooseModal: false,
  positions: [],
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
  const task = state.positions.find(item => item.id === idTask);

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

  const task = state.positions.find(item => item.id === state.changeableTaskId);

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

const getTaskByEquipmentItem = (item: any): IExecutiveTableItemNew => {
  const [type, typeLabel] = getType(item.entityType);

  const timeToPrepare = item.metalloworkingTime + item.assembleTime;

  return {
    typeLabel,
    designation: item.entity.designation,
    entityId: item.entity.id,
    remaining: leftToDo(item, item.productionTaskId),
    startTime: item.startTime ? getLocalDateAndTime(item.startTime, true) : '-',
    type,
    attention: item.entity.attention,
    description: item.entity.description,
    discontinued: item.entity.discontinued,
    id: item.productionTaskId,
    idx: item.operationPosId,
    calculatedTimeToPrepare: item.endDate
      ? getLocalDateAndTime(item.endDate, true)
      : '-',
    dateExecution: item.productionTaskDueData
      ? dateToFormat(item.productionTaskDueData)
      : '-',
    executerType: ExecutiveTypeEnum.equipment,
    nameEntity: item.entity.name,
    operations: item.operationsLength || 0,
    quantityByPt: item.remainingByProductionTask,
    timeToPrepareDeficit: getTimeFromMinute(timeToPrepare),
    assembleId: item.assembleId,
    executerEntity: item.mainEquipment
      ? {
          id: item.mainEquipment.id,
          label: item.mainEquipment.name
        }
      : null,

    imageName: item.entity?.ava_path,
    imageUrl: item.entity?.ava_path,
    metalloworkinId: item.metalloworkingId,
    positionDescription: item.productionTaskDescription,

    currentOperation: item.currentOperation
      ? getOperation(item.currentOperation, item.myQuantity)
      : null,
    prevOperation: item.prevOperation
      ? getOperation(item.prevOperation, item.myQuantity)
      : null,
    nextOperation: item.nextOperation
      ? getOperation(item.nextOperation, item.myQuantity)
      : null,
    marks:
      item.currentOperation?.marks?.filter(item => !item.ban).map(getMark) ||
      [],
    timeToPrepare: getTimeToProduction(item)
  };
};

const getType = (type: IzdType): [IzdType, ProductTypeEnum] => {
  let productType: ProductTypeEnum = ProductTypeEnum.cbed;
  switch (type) {
    case IzdType.detal:
      productType = ProductTypeEnum.detal;
      break;

    case IzdType.cbed:
      productType = ProductTypeEnum.cbed;
      break;

    case IzdType.product:
      productType = ProductTypeEnum.product;
      break;
  }

  return [type, productType];
};

const leftToDo = (item: any, productionTaskId: number): number => {
  const marks = item?.currentOperation?.marks;
  if (!marks) return item.myQuantity;

  const createByMarks = marks
    .filter(item => !item.ban)
    .reduce((curr, mark) => {
      mark.production_task_id === productionTaskId
        ? curr + Number(mark.kol)
        : curr;
    }, 0);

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
  const operation = item.currentOperation;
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

const handlePrint = (): void => {
  printJS({
    printable: 'task-by-operation-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственная задание',
    ignoreElements: [
      'task-by-operation-print',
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
  const tOperationId = Number(props.tOperationId);
  const productionOperationType = props.productionOperationType;

  if (!tOperationId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  state.data = await fetchProductionTaskByTOperation({
    operationTypeId: tOperationId,
    taskId: null,
    productionOperationType
  });

  state.positions =
    state.data.positions?.map(item => getTaskByEquipmentItem(item)) || [];

  state.loader = false;
});
</script>

<style scoped>
.task-by-operation__content,
.task-by-operation__list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.task-by-operation__label {
  display: flex;
  gap: 10px;
  font-size: 18px;
}

.task-by-operation__equipment {
  color: var(--primary-color);
  font-weight: 700;
}

.task-by-operation__button {
  align-self: flex-start;
}
</style>
