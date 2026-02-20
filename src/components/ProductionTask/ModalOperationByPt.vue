<template>
  <ModalRight
    class="modal-operation-by-pt"
    :loader="state.loader"
    :open
    @unmount-close="$emit('unmount-close')"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <template #title>ПЗ по операциям</template>

    <template #default>
      <div class="modal-operation-by-pt__main">
        <div class="modal-operation-by-pt__info">
          <RowLabel class="modal-operation-by-pt__label" is-can-copy>
            <template #title> Для {{ entityTypeLabel }}: </template>

            <template #default>
              {{ state.name }}
            </template>
          </RowLabel>

          <RowLabel class="modal-operation-by-pt__label" is-can-copy>
            <template #title> Обозначение: </template>

            <template #default>
              {{ state.designation }}
            </template>
          </RowLabel>

          <RowLabel class="modal-operation-by-pt__label">
            <template #title> Заказано: </template>

            <template #default>
              {{ state.ordered }}
            </template>
          </RowLabel>

          <RowLabel class="modal-operation-by-pt__label">
            <template #title> Заказано по ПЗ: </template>

            <template #default>
              {{ state.totalOrdereByPT }}
            </template>
          </RowLabel>
        </div>

        <OperationByPTTable
          class="modal-operation-by-pt__table"
          :from-id="operationId"
          :from-p-t-id="productionTaskId"
          :items="stateOperationByPt.items"
          :type="entityType"
          @unmount-change-executer="unmountChangeExecuter"
          @unmount-reset-executer="unmountResetExecuter"
        />
      </div>
    </template>

    <template #bottom>
      <div class="modal-operation-by-pt__bottom">
        <YButton
          class="modal-operation-by-pt__button"
          type="outline"
          @click="$emit('unmount-close')"
        >
          Закрыть
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import useProductionTask from '@/api/production-task';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import useOperationByPtTable from '@/components/ProductionTask/extensions/use-operation-by-pt-table';
import { IModalOperationByPt } from '@/components/ProductionTask/interface';
import OperationByPTTable from '@/components/ProductionTask/OperationByPTTable.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import RowLabel from '@/UI/Labels/RowLabel.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import { EntityTypes } from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';

const { state: stateOperationByPt, fetchTaskByOperation } =
  useOperationByPtTable({
    decorators: {
      fetch(calle) {
        return async () => {
          try {
            state.loader = true;
            return await calle();
          } finally {
            state.loader = false;
          }
        };
      }
    }
  });

const {
  fetchSetEquipmentToProductionTaskItem,
  fetchSetResponsibleToProductionTaskItem
} = useProductionTask();

const props = defineProps<IModalOperationByPt>();

const emit = defineEmits<IYModalEmit>();

const state = reactive<{
  name: string;
  designation: string;
  ordered: number;
  totalOrdereByPT: number;
  typeEntity: EntityTypes;
  loader: boolean;
}>({
  designation: '',
  name: '',
  ordered: 0,
  totalOrdereByPT: 0,
  typeEntity: EntityTypes.detal,
  loader: false
});

const entityTypeLabel = computed<string>(() => {
  switch (state.typeEntity) {
    case EntityTypes.product:
      return 'изделия';

    case EntityTypes.detal:
      return 'детали';

    case EntityTypes.cbed:
      return 'сборки';

    default:
      return 'детали';
  }
});

/**
 * Обрабатывает событие выбора из таблицы
 *
 * Заменяет значение исполнителя (оборудование) в задаче
 * @param idTask
 */
const unmountChangeExecuter = (
  operationPosId: number,
  executerId: number,
  executerLabel: string
): void => {
  const task = stateOperationByPt.items
    .flatMap(item => item.operations)
    .find(item => item.operationPosId === operationPosId);

  if (!task) return;

  try {
    if (task.executerType === ExecutiveTypeEnum.equipment) {
      changeEquipmentInPosition(task.operationPosId, executerId);

      task.equipmentId = executerId;
      task.executerEntity = {
        id: executerId,
        label: executerLabel
      };
    }

    if (task.executerType === ExecutiveTypeEnum.user) {
      changeResponsibleInPosition(task.productionOperationId, executerId);

      const tasks = stateOperationByPt.items
        .flatMap(item => item.operations)
        .filter(
          item => item.productionOperationId === task.productionOperationId
        );

      tasks.forEach(item => {
        item.executerEntity = {
          id: executerId,
          label: executerLabel
        };
      });
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }
  }
};

/**
 * Сбрасывает исполнителя задачи (оборудование)
 * @param idTask
 */
const unmountResetExecuter = async (operationPosId: number): Promise<void> => {
  // Находим позицию
  const task = stateOperationByPt.items
    .flatMap(item => item.operations)
    .find(item => item.operationPosId === operationPosId);

  if (!task) return;

  // Сбрасываем позицию
  task.executerEntity = null;
  // Отправляем запрос на свервер на сброс
  changeEquipmentInPosition(task.operationPosId, null);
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
  } finally {
    state.loader = false;
  }
};

const changeResponsibleInPosition = async (
  operationPosId: number,
  responsibleId: number | null
): Promise<void> => {
  try {
    state.loader = true;
    await fetchSetResponsibleToProductionTaskItem({
      productionPosId: operationPosId,
      userId: responsibleId
    });
  } finally {
    state.loader = false;
  }
};

const handleCloseModal = (): void => {
  emit('unmount-close');
};

/**
 * Сбрасывает состояние модального окна
 */
const reset = (): void => {
  state.name = '';
  state.designation = '';
  state.ordered = 0;
  state.totalOrdereByPT = 0;
  stateOperationByPt.items = [];
};

/**
 * Инициализирует модальное окно
 */
const init = async (): Promise<void> => {
  if (!props.entityId || !props.entityType) {
    showMessage('', 'Нет данных', 'w');
    handleCloseModal();
    return;
  }

  try {
    const res = await fetchTaskByOperation(props.entityId, props.entityType);

    state.name = res.mainEntity.name;
    state.designation = res.mainEntity.designation;
    state.ordered = res.mainEntity.ordered;
    state.totalOrdereByPT = res.mainEntity.totalProductionTaskOrdered;
    state.typeEntity = res.mainEntity.type;
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  }
};
watch(
  () => props.open,
  () => {
    if (props.open) {
      init();
    } else {
      reset();
    }
  }
);
</script>

<style scoped>
.modal-operation-by-pt {
  max-width: 1220px;
  width: 100%;
}
.modal-operation-by-pt__main {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal-operation-by-pt__info {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.modal-operation-by-pt__label-wrapper {
}

.modal-operation-by-pt__label {
}

.modal-operation-by-pt__value {
}

.modal-operation-by-pt__copy {
}

.modal-operation-by-pt__table {
  max-width: 1160px;
}

.modal-operation-by-pt__bottom {
  display: flex;
  justify-content: center;
}

.modal-operation-by-pt__button {
}
</style>
