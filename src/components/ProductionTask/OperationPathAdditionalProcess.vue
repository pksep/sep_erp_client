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
      :is-fetch-error="processState.isFetchError"
      :items="processState.items"
      :production-task-id="localState.activeProductionTaskId || undefined"
      :type="entityType"
      @unmount-change-executer="handleChangeExecuter"
      @unmount-refresh="loadProcess(true)"
    />
  </Accordion>
</template>

<script setup lang="ts">
import useProductionTask from '@/api/production-task';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import useOperationByPtTable from '@/components/ProductionTask/extensions/use-operation-by-pt-table';
import {
  IOperationPathAdditionalProcessProps,
  IOperationTableByPtOperation
} from '@/components/ProductionTask/interface';
import OperationByPTTable from '@/components/ProductionTask/OperationByPTTable.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import MiniLoader from '@/UI/MiniLoader.vue';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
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

const {
  fetchProductionTasksByEntity,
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
  resetOperationByPtTable();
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
  localState.isLoading = true;
  localState.isNoProductionTask = false;
  localState.activeProductionTaskId = null;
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
      return;
    }

    // Переиспользуем тот же запрос и преобразование, что и модалка ПЗ по операции.
    const result = await fetchTaskByOperation(
      props.entityId,
      props.entityType,
      props.operationId,
      props.productionTaskId || undefined
    );

    if (requestVersion !== localState.requestVersion) {
      // Composable уже проигнорировал ответ после сброса или нового запроса.
      return;
    }

    // Подсвечиваем ПЗ, которое сервер сопоставил с открытой сущностью.
    localState.activeProductionTaskId =
      props.productionTaskId || result?.mainEntity?.productionTaskId || null;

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
 * Сохраняет нового исполнителя операции тем же API, что и модалка ПЗ.
 *
 * @param operationPosId Идентификатор позиции операции ПЗ.
 * @param executerId Идентификатор пользователя или оборудования.
 * @param executerLabel Отображаемое имя исполнителя.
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
      operation.equipmentId = executerId;
    } else {
      // Для сборки сохраняем выбранного ответственного пользователя.
      await fetchSetResponsibleToProductionTaskItem({
        productionPosId: operationPosId,
        userId: executerId
      });
      operation.userId = executerId;
    }

    // Обновляем подпись строки только после успешного ответа сервера.
    updateOperationExecuter(operation, executerId, executerLabel);
  } catch (error) {
    if (isClientError(error)) {
      // Оставляем прежнего исполнителя и показываем причину отказа API.
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

/**
 * Обновляет локальное представление исполнителя после сохранения на сервере.
 *
 * @param operation Строка операции технологического процесса.
 * @param executerId Идентификатор сохранённого исполнителя.
 * @param executerLabel Отображаемое имя сохранённого исполнителя.
 */
const updateOperationExecuter = (
  operation: IOperationTableByPtOperation,
  executerId: number,
  executerLabel: string
): void => {
  // Синхронизируем общий объект строки без повторного запроса всей таблицы.
  operation.executerEntity = {
    id: executerId,
    label: executerLabel
  };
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
</script>

<style scoped>
.operation-path-additional-process__empty {
  margin: 0;
  color: var(--text-primary);
  font-size: 16px;
  font-weight: 400;
}

.operation-path-additional-process :deep(.operation-by-pt-table__td) {
  text-align: center;
}
</style>
