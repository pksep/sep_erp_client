<template>
  <Accordion
    class="operation-path-additional-process"
    title="Остальной технологический процесс"
    :data-testid="`${dataTestid}-Accordion`"
    :open="localState.isOpen"
    :type="AccordionTypeEnum.minor"
    @unmount-toggle="handleToggle"
  >
    <MiniLoader v-if="localState.isLoading" />

    <h3
      v-else-if="localState.isNoProductionTask"
      class="operation-path-additional-process__empty"
      :data-testid="`${dataTestid}-Empty`"
    >
      У сущности нет ПЗ
    </h3>

    <OperationByPTTable
      v-else-if="localState.isLoaded || processState.isFetchError"
      :data-testid="`${dataTestid}-Table`"
      :entity-id="entityId"
      :is-fetch-error="processState.isFetchError"
      :items="processState.items"
      :production-task-id="localState.activeProductionTaskId || undefined"
      :type="entityType"
      @unmount-change-executer="handleChangeExecuter"
      @unmount-refresh="loadProcess(true)"
    />

    <div
      v-if="
        PARALLEL_ASSIGNMENTS_ENABLED &&
        localState.isLoaded &&
        localState.activeOperationPositionId
      "
      class="operation-path-additional-process__split"
      :data-testid="`${dataTestid}-SplitOperation`"
    >
      <YButton
        v-if="!localState.splitTask"
        type="outline"
        :disabled="localState.isLoadingSplitTask"
        @click="openOperationSplit"
      >
        Разделить операцию
      </YButton>
      <ProductionTaskOperationAssignments
        v-else
        compact
        open-on-mount
        :operation-position-id="localState.activeOperationPositionId"
        :task="localState.splitTask"
        @updated="handleOperationSplitUpdated"
      />
    </div>
  </Accordion>
</template>

<script setup lang="ts">
import useProductionTask from '@/api/production-task';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import useOperationByPtTable from '@/components/ProductionTask/extensions/use-operation-by-pt-table';
import {
  IOperationPathAdditionalProcessEmit,
  IOperationPathAdditionalProcessExpose,
  IOperationPathAdditionalProcessProps
} from '@/components/ProductionTask/interface';
import OperationByPTTable from '@/components/ProductionTask/OperationByPTTable.vue';
import ProductionTaskOperationAssignments from '@/components/Production/ProductionTaskOperationAssignments.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import MiniLoader from '@/UI/MiniLoader.vue';
import { isAbortError, showMessage } from '@/utils';
import { PARALLEL_ASSIGNMENTS_ENABLED } from '@/utils/production-task-parallel-assignments';
import { isClientError } from '@pksep/reqi';
import type { ProductionTaskWithSubtasksZodType } from '@pksep/zod-shared';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'OperationPathAdditionalProcess'
});

const props = withDefaults(
  defineProps<IOperationPathAdditionalProcessProps>(),
  {
    dataTestid: 'OperationPathAdditionalProcess'
  }
);
const emit = defineEmits<IOperationPathAdditionalProcessEmit>();

const {
  fetchProductionTasksByEntity,
  fetchProductionTaskById,
  fetchSetEquipmentToProductionTaskItem,
  fetchSetResponsibleToProductionTaskItem
} = useProductionTask();
const {
  state: processState,
  fetchTaskByOperation,
  resetOperationByPtTable
} = useOperationByPtTable();

const localState = reactive({
  isOpen: false,
  isLoading: false,
  isLoaded: false,
  isNoProductionTask: false,
  activeProductionTaskId: null as number | null,
  activeOperationPositionId: null as number | null,
  splitTask: null as ProductionTaskWithSubtasksZodType | null,
  isLoadingSplitTask: false,
  requestVersion: 0
});

/**
 * Очищает лениво загруженный технологический процесс и закрывает аккордеон.
 */
const reset = (): void => {
  // Инвалидируем незавершенный запрос при закрытии или смене сущности.
  localState.requestVersion += 1;
  localState.isOpen = false;
  localState.isLoading = false;
  localState.isLoaded = false;
  localState.isNoProductionTask = false;
  localState.activeProductionTaskId = null;
  localState.activeOperationPositionId = null;
  localState.splitTask = null;
  localState.isLoadingSplitTask = false;
  resetOperationByPtTable();
  emit('unmount-active-operation-position', null, null);
};

/**
 * Загружает таблицу ПЗ только после открытия соответствующего аккордеона.
 *
 * @param force Повторить запрос после ошибки уже открытой таблицы.
 */
const loadProcess = async (force = false): Promise<void> => {
  // Не повторяем успешную или уже выполняющуюся загрузку без явного refresh.
  if (!force && (localState.isLoaded || localState.isLoading)) return;

  if (
    !props.entityId ||
    !props.catalogEntityId ||
    !props.catalogEntityType ||
    !props.operationId
  ) {
    // Без полного набора идентификаторов канонический запрос выполнить нельзя.
    processState.isFetchError = true;
    return;
  }

  // Фиксируем поколение запроса, чтобы не вернуть данные закрытой сущности.
  const requestVersion = ++localState.requestVersion;
  const targetProductionTaskId =
    props.productionTaskId || localState.activeProductionTaskId || undefined;
  localState.isLoading = true;
  localState.isNoProductionTask = false;
  localState.activeProductionTaskId = null;
  localState.activeOperationPositionId = null;
  localState.splitTask = null;
  processState.isFetchError = false;

  try {
    // Отдельная проверка списка ПЗ позволяет отличить пустое состояние от ошибки.
    const productionTasks = await fetchProductionTasksByEntity({
      entityId: props.catalogEntityId,
      entityType: props.catalogEntityType
    });

    if (requestVersion !== localState.requestVersion) return;

    // Родительские строки без позиции текущей сущности не считаются её ПЗ.
    const hasProductionTask = productionTasks.some(
      task => task.productionOperationPosId !== null
    );

    if (!hasProductionTask) {
      // Показываем предусмотренное дизайном пустое состояние без ошибки таблицы.
      processState.items = [];
      localState.isNoProductionTask = true;
      localState.isLoaded = true;
      emit('unmount-active-operation-position', null, null);
      return;
    }

    // Переиспользуем тот же запрос и преобразование, что и модалка ПЗ по операции.
    const result = await fetchTaskByOperation(
      props.entityId,
      props.entityType,
      props.operationId,
      targetProductionTaskId
    );

    if (requestVersion !== localState.requestVersion) {
      // Composable уже проигнорировал ответ после сброса или нового запроса.
      return;
    }

    // Подсвечиваем ПЗ, которое сервер сопоставил с открытой сущностью.
    localState.activeProductionTaskId =
      targetProductionTaskId || result?.mainEntity?.productionTaskId || null;

    const activeProductionTask = processState.items.find(
      item => item.id === localState.activeProductionTaskId
    );
    const activeOperation =
      activeProductionTask?.operations.find(
        operation => operation.id === props.operationId
      ) || activeProductionTask?.operations[0];

    localState.activeOperationPositionId =
      activeOperation?.operationPosId || null;

    // Шапка изменяет только позицию операции подсвеченного ПЗ.
    emit(
      'unmount-active-operation-position',
      localState.activeOperationPositionId,
      localState.activeProductionTaskId
    );

    // Успешный результат кешируем до закрытия текущей модалки.
    localState.isLoaded = Boolean(result);
  } catch (error) {
    // Отмена устаревшего запроса не должна включать ошибку таблицы.
    if (isAbortError(error)) return;

    // Ошибка списка ПЗ отображается стандартным состоянием таблицы.
    processState.isFetchError = true;

    if (isClientError(error)) {
      // Показываем пользователю сообщение общего HTTP-клиента.
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    if (requestVersion === localState.requestVersion) {
      // Скрываем локальный loader только для актуального запроса.
      localState.isLoading = false;
    }
  }
};

/** Загружает карточку только для выбранной операции ПЗ и открывает общую форму разделения. */
const openOperationSplit = async (): Promise<void> => {
  const taskId = localState.activeProductionTaskId;
  const operationPositionId = localState.activeOperationPositionId;

  if (!taskId || !operationPositionId || localState.isLoadingSplitTask) return;

  const requestVersion = localState.requestVersion;
  localState.isLoadingSplitTask = true;

  try {
    const task = await fetchProductionTaskById(taskId);

    // Не показываем данные, если пользователь успел переключить сущность или ПЗ.
    if (requestVersion !== localState.requestVersion) return;

    const hasOperation = task?.production_operation_pos.some(position =>
      position.operation_positions?.some(
        operation => operation.id === operationPositionId
      )
    );

    if (!hasOperation) {
      showMessage('', 'Операция не найдена в выбранном ПЗ', 'w');
      return;
    }

    localState.splitTask = task;
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    if (requestVersion === localState.requestVersion) {
      localState.isLoadingSplitTask = false;
    }
  }
};

/** Обновляет таблицу и шапку после сохранения доли через канонический API. */
const handleOperationSplitUpdated = async (): Promise<void> => {
  const taskId = localState.activeProductionTaskId;
  localState.splitTask = null;
  await loadProcess(true);
  emit('unmount-refresh', taskId);
};

/**
 * Запускает отложенную загрузку при раскрытии аккордеона.
 *
 * @param isOpen Новое состояние аккордеона.
 */
const handleToggle = (isOpen: boolean): void => {
  // Синхронизируем контролируемое состояние с общим Accordion.
  localState.isOpen = isOpen;

  if (isOpen) {
    // Загрузка начинается только после явного открытия пользователем.
    void loadProcess();
  }
};

/**
 * Повторно загружает таблицу только тогда, когда пользователь её раскрыл.
 */
const refreshIfOpen = async (): Promise<void> => {
  // Закрытый аккордеон сохраняет ленивое поведение без лишнего запроса.
  if (!localState.isOpen) return;

  await loadProcess(true);
};

/**
 * Сохраняет нового исполнителя операции тем же API, что и модалка ПЗ.
 *
 * @param operationPosId Идентификатор позиции операции ПЗ.
 * @param executerId Идентификатор пользователя или оборудования.
 * @param executerLabel Отображаемое имя выбранного исполнителя.
 */
const handleChangeExecuter = async (
  operationPosId: number,
  executerId: number,
  executerLabel: string
): Promise<void> => {
  // Находим изменяемую строку в данных общей таблицы ПЗ.
  const operation = processState.items
    .flatMap(item => item.operations)
    .find(item => item.operationPosId === operationPosId);

  if (!operation) return;

  try {
    if (operation.executerType === ExecutiveTypeEnum.equipment) {
      // Для металлообработки сохраняем выбранное оборудование.
      await fetchSetEquipmentToProductionTaskItem(operationPosId, executerId);
    } else {
      // Для сборки сохраняем выбранного ответственного пользователя.
      await fetchSetResponsibleToProductionTaskItem({
        productionPosId: operationPosId,
        userId: executerId
      });
    }

    // Перечитываем расчётные данные всех ПЗ после серверного изменения.
    await loadProcess(true);

    const refreshedOperation = processState.items
      .flatMap(item => item.operations)
      .find(item => item.operationPosId === operationPosId);

    if (refreshedOperation) {
      // Серверное назначение уже сохранено; фиксируем его в изменённой строке.
      refreshedOperation.executerEntity = {
        id: executerId,
        label: executerLabel
      };

      if (refreshedOperation.executerType === ExecutiveTypeEnum.equipment) {
        refreshedOperation.equipmentId = executerId;
      } else {
        refreshedOperation.userId = executerId;
      }
    }

    // Шапка должна перечитать назначение именно подсвеченного ПЗ.
    emit('unmount-refresh', localState.activeProductionTaskId);
  } catch (error) {
    if (isClientError(error)) {
      // Оставляем прежнего исполнителя и показываем причину отказа API.
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

watch(
  () => props.modalOpen,
  isOpen => {
    if (!isOpen) {
      // Каждое повторное открытие модалки начинает с закрытого аккордеона.
      reset();
    }
  }
);

watch(
  () => [
    props.entityId,
    props.catalogEntityId,
    props.catalogEntityType,
    props.entityType,
    props.operationId,
    props.productionTaskId
  ],
  () => {
    // Исключаем перенос данных ПЗ между разными производственными сущностями.
    reset();
  }
);

defineExpose<IOperationPathAdditionalProcessExpose>({
  refreshIfOpen
});
</script>

<style scoped>
.operation-path-additional-process__empty {
  margin: 0;
  color: var(--text-primary);
  font-size: 16px;
  font-weight: 400;
}

.operation-path-additional-process__split {
  margin-top: 16px;
}

.operation-path-additional-process :deep(.operation-by-pt-table__td) {
  text-align: center;
}
</style>
