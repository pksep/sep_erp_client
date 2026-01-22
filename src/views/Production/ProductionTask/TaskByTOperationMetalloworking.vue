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

        <div class="task-by-operation__label">
          <div class="task-by-user__label-title">Дата:</div>

          <YCalendar is-small :set-date="date" @change="handleChangeDate" />

          <div class="task-by-user__label-title">Время:</div>

          <YTimePicker
            hide-clear-button
            :model-value="date"
            @update:model-value="handleChangeTime"
          />

          <YBaseFilter
            v-model="stateEquipments.equipmentIds"
            class="task-by-operation__equipment-filter"
            default-option="Не выбрано"
            title="Оборудование:"
            is-posible-to-clear
            is-search
            :options="stateEquipments.options"
            @unmount-pagination="paginateEquipment"
          />
        </div>

        <div class="task-by-operation__list">
          <ExecutiveTableNew
            ref="table"
            class="task-by-operation__table"
            :items="state.positions"
            :type="ExecutiveTypeEnum.equipment"
            @unmount-change-executer="unmountChangeExecuter"
            @unmount-change-idx="unmountChangePosition"
            @unmount-reset-executer="unmountResetExecuter"
          />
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
      </div>

      <Loader v-if="state.loader" data-testid="TaskByEquipment-Loader" />

      <ModalBaseEquipment
        get-one
        :open="state.isShowEquipmentChooseModal"
        :t-operation-id="Number(tOperationId)"
        @unmount-close="unmountCloseModal"
        @unmount-response="unmountSelectEquipment"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { nextTick, onMounted, reactive, useTemplateRef, watch } from 'vue';
import { useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import BasePage from '@/components/BasePage/BasePage.vue';
import {
  IExecutiveMark,
  IExecutiveTableItemNew,
  IShortOperationItem
} from '@/components/ProductionTask/interface';
import {
  calculateEndDate,
  IzdType,
  ModelEquipment,
  ModelMarks,
  ModelOperation,
  worksHors
} from '@pksep/zod-shared';
import { getTimeFromMinute } from '@/utils/time';
import printJS from 'print-js';
import ExecutiveTableNew from '@/components/ProductionTask/ExecutiveTableNew.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import { ProductTypeEnum } from '@/utils/enums';
import ModalBaseEquipment from '@/components/Equipment/ModalBaseEquipment.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import useProductionTask from '@/api/production-task';
import { isClientError } from '@pksep/reqi';
import useCalendar from '@/extensions/use-calendar';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import Loader from '@/UI/Loader.vue';

const router = useRouter();
const {
  fetchProductionTaskByTOperation,
  fetchSetEquipmentToProductionTaskItem,
  fetchGetStartTimeDetalByOperationId,
  fetchSetStartTimeDetalByOperationId,
  fetchChangeDetalIdxByOperationPosId
} = useProductionTask();

const { date, handleChange } = useCalendar();

const props = defineProps<{
  productionOperationType?: string;
  tOperationId?: string;
  productionTaskIds?: string | string[];
  equipmentIdsFilter?: string | string;
}>();

const {
  loadEquipmentForFilter,
  paginate: paginateEquipment,
  state: stateEquipments
} = useEquipemntesFilter(
  props.tOperationId ? Number(props.tOperationId) : null,
  {
    equipmentIds: props.equipmentIdsFilter
      ? Array.isArray(props.equipmentIdsFilter)
        ? props.equipmentIdsFilter
        : [props.equipmentIdsFilter]
      : []
  }
);

const state = reactive<{
  loader: boolean;
  data: any;
  positions: IExecutiveTableItemNew[];
  isShowEquipmentChooseModal: boolean;
  changeableOperationPosId: number | null;
  currentEndTime: Date | null;
}>({
  loader: true,
  data: {
    positions: [],
    equipment: { name: '' }
  },
  isShowEquipmentChooseModal: false,
  positions: [],
  changeableOperationPosId: null,
  currentEndTime: null
});

const tableRef = useTemplateRef('table');

watch(
  () => stateEquipments.equipmentIds,
  () => {
    state.positions = [];

    nextTick(async () => {
      state.loader = true;
      await loadOperation();

      state.loader = false;
    });
  },
  {
    deep: true
  }
);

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
  try {
    // Отправляем запрос на изменения позиции
    await fetchChangeDetalIdxByOperationPosId(id, idx);

    updatePositions(id, idx);
  } catch (error) {
    // Сообщение если ошибка клиентская
    if (isClientError(error)) {
      showMessage('', error.message, 'e');

      // Сбрасываем позиции в таблице
      if (tableRef.value) {
        tableRef.value.refreshPositions();
      }

      return;
    }

    throw error;
  }
};

/**
 * Обрабатывает событие выбора из таблицы
 *
 * открывает модальное окно для выбора исполнителя (оборудование)
 * @param idTask
 */
const unmountChangeExecuter = (operationPosId: number): void => {
  state.changeableOperationPosId = operationPosId;

  showEquipmentSelect();
};

/**
 * Сбрасывает исполнителя задачи (оборудование)
 * @param idTask
 */
const unmountResetExecuter = async (operationPosId: number): Promise<void> => {
  // Находим позицию
  const task = state.positions.find(
    item => item.operationPosId === operationPosId
  );

  // Вызываем событие измения исполнителя
  unmountChangeExecuter(operationPosId);

  if (!task) return;

  // Сбрасываем позицию
  task.executerEntity = null;
  // Отправляем запрос на свервер на сброс
  changeEquipmentInPosition(task.operationPosId, null);
};

/**
 * Обрабатывает выбор оборудования
 *
 * Заменяет значение исполнителя (оборудование) в задаче
 * @param value
 */
const unmountSelectEquipment = (value: ModelEquipment | null): void => {
  if (!value) return;

  if (state.changeableOperationPosId === null) return;

  const task = state.positions.find(
    item => item.operationPosId === state.changeableOperationPosId
  );

  if (!task) return;

  task.executerEntity = {
    id: value.id,
    label: value.name
  };

  changeEquipmentInPosition(task.operationPosId, value.id);
};

/**
 * Изменяет оборудование в позиции задачи
 * @param operationPosId
 * @param equipmentId
 */
const changeEquipmentInPosition = async (
  operationPosId: number,
  equipmentId: number | null
): Promise<void> => {
  try {
    state.loader = true;
    await fetchSetEquipmentToProductionTaskItem(operationPosId, equipmentId);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }
  } finally {
    state.loader = false;
  }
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

const handleChangeTime = (newDate: Date): void => {
  date.value = new Date(newDate);
};

/**
 * Изменяет очердь позиции в основном массиве данных
 * @param operationPosId
 * @param newIdx
 */
const updatePositions = (operationPosId: number, newIdx: number) => {
  const oldIndex = state.positions.findIndex(
    p => p.operationPosId === operationPosId
  );
  if (oldIndex === -1) return;

  const [moved] = state.positions.splice(oldIndex, 1);
  state.positions.splice(newIdx, 0, moved);

  setStartTime();
};

/**
 * Показывает модальное окно выбора оборудования
 */
const showEquipmentSelect = (): void => {
  state.isShowEquipmentChooseModal = true;
};

const getTaskByEquipmentItem = (item: any): IExecutiveTableItemNew => {
  const [type, typeLabel] = getType(item.entityType);

  const timeToPrepareDeficit = item.metalloworkingTime + item.assembleTime;

  let startTime;

  if (state.currentEndTime) {
    startTime = state.currentEndTime;

    state.currentEndTime = calculateEndDate(
      state.currentEndTime,
      item.createTimeMax
    );
  } else {
    startTime = calculateEndDate(date.value, 0);
    state.currentEndTime = calculateEndDate(date.value, item.createTimeMax);
  }

  return {
    typeLabel,
    designation: item.entity.designation,
    entityId: item.entity.id,
    remaining: item.remainingByProductionTask,
    startTime: startTime ? getLocalDateAndTime(startTime, true) : '-',
    type,
    createTimeMax: item.createTimeMax,
    attention: item.entity.attention,
    description: item.entity.description,
    discontinued: item.entity.discontinued,
    id: item.productionTaskId,
    idx: item.operationPosId,
    operationPosId: item.operationPosId,
    calculatedTimeToPrepare: item.createTimeMax
      ? getTimeFromMinute(item.createTimeMax)
      : '-',
    dateExecution: item.productionTaskDueData
      ? getLocalDate(item.productionTaskDueData)
      : '-',
    executerType: ExecutiveTypeEnum.equipment,
    nameEntity: item.entity.name,
    operations: item.operationsLength || 0,
    quantityByPt: item.myQuantity,
    timeToPrepareDeficit: getTimeFromMinute(timeToPrepareDeficit),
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

/**
 * Заглушка установки стартового времени, пока на бэке не напишут
 */
const setStartTime = (): void => {
  let startTime;

  state.currentEndTime = null;

  state.positions.forEach(item => {
    if (state.currentEndTime) {
      startTime = state.currentEndTime;

      state.currentEndTime = calculateEndDate(
        state.currentEndTime,
        item.createTimeMax
      );
    } else {
      startTime = calculateEndDate(date.value, 0);
      state.currentEndTime = calculateEndDate(date.value, item.createTimeMax);
    }

    item.startTime = startTime ? getLocalDateAndTime(startTime, true) : '-';
  });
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
  const timeInMinute = worksHors(operation, item.remainingByProductionTask);

  return getTimeFromMinute(timeInMinute);
};

const getMark = (mark: ModelMarks): IExecutiveMark => {
  return {
    id: mark.id,
    countComplited: mark.kol,
    dateExecution: getLocalDate(mark.date_build, '-'),
    timeExecution: getTimeFromMinute(mark.execution_time)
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

const initTime = async (): Promise<void> => {
  if (!props.tOperationId) return;

  try {
    const typeOperationId = Number(props.tOperationId);

    const time = await fetchGetStartTimeDetalByOperationId(typeOperationId);

    date.value = new Date(time?.time || Date.now());
  } catch (error) {
    if (isClientError(error)) {
      return showMessage('Ошибка получения времени', error.message, 'e');
    }

    throw error;
  }
};

const setTime = async (): Promise<void> => {
  if (!props.tOperationId || !date.value) return;

  try {
    const typeOperationId = Number(props.tOperationId);

    await fetchSetStartTimeDetalByOperationId(
      typeOperationId,
      date.value.toString()
    );
  } catch (error) {
    if (isClientError(error)) {
      return showMessage('Ошибка изменения времени', error.message, 'e');
    }

    throw error;
  }
};

const loadOperation = async (): Promise<void> => {
  const tOperationId = Number(props.tOperationId);
  const productionOperationType = props.productionOperationType;
  state.data = await fetchProductionTaskByTOperation({
    operationTypeId: tOperationId,
    taskId: null,
    productionOperationType,
    equipmentIds: stateEquipments.equipmentIds.map(Number)
  });

  state.positions =
    state.data.positions?.map(item => getTaskByEquipmentItem(item)) || [];
};

watch(
  () => date.value,
  async (newVal, oldVal) => {
    state.currentEndTime = null;
    if (oldVal && newVal.toString() !== oldVal.toString()) {
      await setTime();
    }

    init();
  }
);

const init = async (): Promise<void> => {
  const tOperationId = Number(props.tOperationId);
  if (!tOperationId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }

  await Promise.all([loadEquipmentForFilter(), loadOperation()]);

  state.loader = false;
};

onMounted(async () => {
  initTime();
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
  align-items: center;
  gap: 10px;
  font-size: 18px;
}

.task-by-operation__table {
  max-height: calc(100vh - 310px);
}

.task-by-operation__equipment {
  color: var(--primary-color);
  font-weight: 700;
}

.task-by-operation__button {
  align-self: flex-end;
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

.task-by-operation__equipment-filter {
  --filter-padding: 11px 10px;
}
</style>
