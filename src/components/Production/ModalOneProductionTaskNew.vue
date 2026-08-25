<template>
  <TemplateRightModal
    v-bind="props"
    class="modal-one-product-task"
    width="1510px"
    display-close-btn
    :loader="state.loader"
    @unmount-close="handleTryClose"
    @unmount-end-animation="unmountEndAnimation"
  >
    <template #title>
      Производственное задание № {{ state.task?.id }}
    </template>

    <template #default>
      <div class="modal-one-product-task__content">
        <div class="modal-one-product-task__label">
          <div class="modal-one-product-task__label-title">
            Дата выполнения:
          </div>

          <YCalendar
            class="modal-one-product-task__calendar"
            :set-date="date"
            @change="handleChagneDate"
          />
        </div>

        <div class="modal-one-product-task__row">
          <div
            class="modal-one-product-task__block modal-one-product-task__block_customer"
          >
            <div class="modal-one-product-task__block-title">
              Заказы покупателя
            </div>

            <CustomerOrderTable
              class="modal-one-product-task__table"
              :orders="state.orders"
            />
          </div>

          <div
            class="modal-one-product-task__block modal-one-product-task__block_description"
          >
            <div class="modal-one-product-task__block-title">
              Описание/Примечание
            </div>

            <YTextarea
              v-if="state.task"
              v-model="state.task.description"
              class="modal-one-product-task__description minor"
            />
          </div>
        </div>

        <ContrastBlock
          v-if="state.children.length"
          class="modal-one-product-task__block"
        >
          <div class="modal-one-product-task__block-title">
            Общая информация по активной семье ПЗ
          </div>
          <ProductionTaskPositionTable
            class="modal-one-product-task__table"
            readonly
            :items="state.familyItems"
          />
        </ContrastBlock>

        <ContrastBlock class="modal-one-product-task__block">
          <div
            v-if="state.children.length"
            class="modal-one-product-task__block-title"
          >
            Позиции родительского ПЗ № {{ state.task?.id }}
          </div>
          <ProductionTaskPositionTable
            class="modal-one-product-task__table"
            :allow-split="!state.task?.parent_production_task_id"
            :items="state.items"
            @unmount-change-order="unmountChangeQueue"
            @unmount-change-quantity="unmountChangeQuantity"
            @unmount-delete="unmountDeletePosition"
            @unmount-split="handleOpenSplit"
          />
        </ContrastBlock>

        <Accordion
          v-if="state.children.length"
          class="modal-one-product-task__accordion"
          title="Под-ПЗ"
          :type="AccordionTypeEnum.minor"
        >
          <Draggable
            class="modal-one-product-task__children"
            handle=".modal-one-product-task__child-handle"
            item-key="id"
            :list="state.children"
            @change="handleReorderChildren"
          >
            <template #item="{ element: child }">
              <ContrastBlock class="modal-one-product-task__child">
                <div class="modal-one-product-task__child-title">
                  <YIcon
                    class="modal-one-product-task__child-handle"
                    color="var(--text-light-color)"
                    name="move"
                  />
                  Под-ПЗ № {{ child.id }}
                </div>
                <ProductionTaskPositionTable
                  readonly
                  readonly-reorder
                  show-readonly-actions
                  :items="getTaskItems(child)"
                  @unmount-change-order="
                    items => handleChildChangeQueue(child, items)
                  "
                  @unmount-delete="id => unmountDeletePosition(id, child)"
                />
              </ContrastBlock>
            </template>
          </Draggable>
        </Accordion>

        <div class="modal-one-product-task__row">
          <Accordion
            class="modal-one-product-task__accordion modal-one-product-task__accordion_operations"
            title="Операции"
            open
            :type="AccordionTypeEnum.minor"
          >
            <div class="modal-one-product-task__cards">
              <router-link
                v-for="type in state.typeOperations"
                :key="type.tOperationId"
                class="modal-one-product-task__link"
                :to="{
                  name:
                    state.task.working_type === StockOrderType.ass
                      ? 'production-task-by-toperation'
                      : 'task-by-toperation-metalloworking',
                  query: {
                    productionTaskIds: state.task.id,
                    tOperationId: type.tOperationId,
                    productionOperationType: state.task.working_type
                  }
                }"
              >
                <YCard class="modal-one-product-task__card">
                  {{ type.tOperationName }} ({{ type.count }})
                </YCard>
              </router-link>
            </div>
          </Accordion>

          <Accordion
            class="modal-one-product-task__accordion modal-one-product-task__accordion_workers"
            title="Сотрудники"
            open
            :type="AccordionTypeEnum.minor"
          >
            <TaskByUsersTable
              v-if="state.task"
              :production-task-id="state.task.id"
              :user-positions="state.users"
            />
            <div class="modal-one-product-task__table"></div>
          </Accordion>
        </div>
      </div>
    </template>

    <template #center-buttons>
      <div class="modal-one-product-task__buttons">
        <YButton
          class="modal-one-product-task__button"
          type="outline"
          @click="handleTryClose"
        >
          Отменить
        </YButton>

        <YButton class="modal-one-product-task__button" @click="handleRefresh">
          Сохранить
        </YButton>
      </div>
    </template>

    <template #right-buttons>
      <div class="modal-one-product-task__buttons">
        <YButton class="modal-one-product-task__button" type="outline" disabled>
          <template #left-icon>
            <YIcon
              class="modal-one-product-task__icon"
              height="16"
              name="printer"
              width="16"
            />
          </template>

          <template #default> Печать </template>
        </YButton>

        <YButton
          class="modal-one-product-task__button"
          type="outline"
          @click="handleOpenNewProduction"
        >
          Добавить позиции
        </YButton>
      </div>

      <Teleport to="body">
        <ModalPTSort
          :exclude-ids="choosedAssembleOrMetalloworkingIds"
          :open="state.isShowCreateProductionModal"
          :production-operation-type="state.task?.working_type"
          :production-task-id="state.task?.id"
          @unmount-add-position="unmountAddPosition"
          @unmount-close="unmountCloseModal"
        />

        <ModalPTSort
          :decomposition-positions="state.decompositionPositions"
          :mode="CreateProductionTaskMode.decomposition"
          :open="state.isShowSplitModal"
          :production-operation-type="state.task?.working_type"
          @unmount-close="closeSplitModal"
          @unmount-decomposition="submitSplitProductionTask"
        />

        <ModalConfirm
          :open="state.isShowConfirmModal"
          @unmount-close="unmountCloseModal"
          @unmount-confirm="deletePosition"
        >
          <template #title>Удаление позиции</template>
          <template #default
            >Вы точно хотите удалить позицию
            {{
              state.selectedDeletePosition?.cbed?.name ||
              state.selectedDeletePosition?.detal?.name
            }}?</template
          >
        </ModalConfirm>

        <ModalConfirm
          cancel-label="Нет"
          confirm-label="Да"
          :open="state.isShowCloseConfirmModal"
          @unmount-close="state.isShowCloseConfirmModal = false"
          @unmount-confirm="confirmCloseWithoutSave"
        >
          <template #title>Изменения не сохранены</template>
          <template #default>
            Внесённые изменения не сохранятся. Вы уверены, что хотите выйти?
          </template>
        </ModalConfirm>
      </Teleport>
    </template>
  </TemplateRightModal>
</template>

<script setup lang="ts">
import useProductionTask from '@/api/production-task';
import { getTimeToProductionMyQuantity } from '@/components/Production/extensions/get-time-to-production-my-quantity';
import useTableProductionTaskModal from '@/components/Production/extensions/use-table-production-task-modal';
import {
  IProductionTaskPosition,
  IProductionTaskPositionQueueItem
} from '@/components/Production/interface';
import { CreateProductionTaskMode } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import ProductionTaskPositionTable from '@/components/Production/ProductionTaskPositionTable.vue';
import useCalendar from '@/extensions/use-calendar';
import { IGetOperarationListResponse } from '@/stores/interfaces/production-task';
import { useProductionTaskStore } from '@/stores/production-task';
import { useShipmentStore } from '@/stores/shipments';
import { useUsersStore } from '@/stores/users';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import TemplateRightModal from '@/UI/Modal/TemplateRightModal.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { getTimeFromMinute } from '@/utils/time';
import CustomerOrderTable from '@/views/Production/ProductionTask/CustomerOrderTable.vue';
import {
  IModalProductionTaskOneEmit,
  IModalProductionTaskOneNewProps,
  IProductionTaskConsumerOrder
} from '@/views/Production/ProductionTask/interfaces/production-task';
import TaskByUsersTable from '@/views/Production/ProductionTask/TaskByUsersTable.vue';
import { isClientError } from '@pksep/reqi';
import {
  DateMethods,
  ModelOperation,
  ModelProductionOperationPos,
  ProductionTaskDecompositionPositionZodType,
  ProductionTaskWorkingPositionZodType,
  ProductionTaskWithSubtasksZodType,
  SplitProductionTaskDtoZodType,
  ModelUser,
  EntityTypes,
  StockOrderType,
  worksHors
} from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  onUnmounted,
  reactive,
  watch
} from 'vue';
import Draggable from 'vuedraggable';

const ModalPTSort = defineAsyncComponent(
  () => import('@/views/Production/ProductionTask/ModalPTSort.vue')
);

defineOptions({
  name: 'ModalOneProductionTaskNew'
});

const productionTaskStore = useProductionTaskStore();
const userStore = useUsersStore();
const shipmentsStore = useShipmentStore();
const { getTableItem } = useTableProductionTaskModal();
const { date, handleChange: handleChagneDate } = useCalendar();
const dateMethods = new DateMethods();

const {
  fetchReorderProductionSubtasks,
  fetchSplitProductionTask,
  fetchUpdateProductionTaskPositions
} = useProductionTask();

const props = withDefaults(defineProps<IModalProductionTaskOneNewProps>(), {
  dataTestid: 'ModalOneProductionTask'
});
const emit = defineEmits<IModalProductionTaskOneEmit>();

const state = reactive<{
  loader: boolean;
  task: (ProductionTaskWithSubtasksZodType & { idx: number }) | null;
  typeOperations: IGetOperarationListResponse[];
  orders: IProductionTaskConsumerOrder[];
  isShowCreateProductionModal: boolean;
  isShowConfirmModal: boolean;
  keyModal: number;
  items: IProductionTaskPosition[];
  pendingPositionIds: Record<number, boolean>;
  initialOperationEntityOrder: number[];
  initialOperationPositionState: Record<
    number,
    { quantity: number; idx: number }
  >;
  initialTaskState: {
    description: string;
    dueDate: string | null;
  };
  users: (ModelUser & { positionLength: number; requiredTime: number })[];
  selectedDeleteOperation: ModelProductionOperationPos | null;
  selectedDeleteTask: ProductionTaskWithSubtasksZodType | null;
  selectedDeletePosition: ProductionTaskWorkingPositionZodType | null;
  isShowCloseConfirmModal: boolean;
  children: ProductionTaskWithSubtasksZodType[];
  familyItems: IProductionTaskPosition[];
  decompositionPositions: ProductionTaskDecompositionPositionZodType[];
  isShowSplitModal: boolean;
}>({
  loader: false,
  task: null,
  typeOperations: [],
  orders: [],
  items: [],
  pendingPositionIds: {},
  initialOperationEntityOrder: [],
  initialOperationPositionState: {},
  initialTaskState: {
    description: '',
    dueDate: null
  },
  users: [],
  isShowCreateProductionModal: false,
  isShowConfirmModal: false,
  isShowCloseConfirmModal: false,
  keyModal: 0,
  selectedDeleteOperation: null,
  selectedDeleteTask: null,
  selectedDeletePosition: null,
  children: [],
  familyItems: [],
  decompositionPositions: [],
  isShowSplitModal: false
});
const users = computed(() => userStore.getUsers);
const choosedAssembleOrMetalloworkingIds = computed(() =>
  state.items.map(item => item.id)
);

/**
 * Обрабатывает закрытие основного модального окна
 */
const unmountClose = (): void => {
  emit('unmount-close');
};

/**
 * Проверяет наличие несохраненных изменений в модальном окне.
 */
const getHasUnsavedChanges = (): boolean => {
  if (!state.task) return false;

  if ((state.task.description || '') !== state.initialTaskState.description) {
    return true;
  }

  const currentDueDate = date.value
    ? dateMethods.formatToPostgresTimeFromat(date.value)
    : null;

  if (currentDueDate !== state.initialTaskState.dueDate) {
    return true;
  }

  const changedIds = Object.keys(state.pendingPositionIds).map(Number);

  return changedIds.some(id => {
    const pos = state.task.production_operation_pos.find(
      operation => operation[`${operation.type}_id`] === id
    );
    const initialState = state.initialOperationPositionState[id];

    if (!pos || !initialState) return false;

    return (
      initialState.quantity !== +pos.quantity || initialState.idx !== pos.idx
    );
  });
};

/**
 * Обрабатывает попытку закрытия модального окна.
 */
const handleTryClose = (): void => {
  if (!getHasUnsavedChanges()) {
    unmountClose();
    return;
  }

  state.isShowCloseConfirmModal = true;
};

/**
 * Подтверждает закрытие без сохранения изменений.
 */
const confirmCloseWithoutSave = (): void => {
  state.isShowCloseConfirmModal = false;
  unmountClose();
};

const unmountEndAnimation = (): void => {
  emit('unmount-end-animation');
};

const unmountChangeDate = (date: Date): void => {
  emit('unmount-change-date', date);
};

/**
 * Обновляет данные в модальном окне при добавление позиции
 */
const unmountAddPosition = async (): Promise<void> => {
  await init();
};

const calculateOperationPosition = (
  operationPositions: any[]
): { operationId: number; equipmentId: number; employeeId: number }[] => {
  return operationPositions.map(operationPosition => ({
    operationId: operationPosition.operation_id,
    equipmentId: operationPosition.equipment_id,
    employeeId: operationPosition.user_id
  }));
};

const getFormattedTimeToProductionMyQuantity = (
  entityId: number,
  myQuantity: number
): string => {
  if (!state.task) return getTimeFromMinute(0);

  const workingPosition = state.task.workingPosition.find(
    item => item.id === entityId
  );
  const entity =
    workingPosition?.product || workingPosition?.detal || workingPosition?.cbed;
  const minutes = getTimeToProductionMyQuantity(
    entity?.techProcesses?.operations,
    myQuantity
  );

  return getTimeFromMinute(minutes);
};

/**
 * Обрабатывает смену позиций у производственной задачи
 * @param items
 */
const unmountChangeQueue = (
  items: IProductionTaskPositionQueueItem[]
): void => {
  if (!state.task) return;
  // получаем все операции
  const operationPos = state.task.production_operation_pos;
  const queueById = new Map(items.map(item => [item.id, item.queue]));

  // для каждой операции меняем очередь на новую
  operationPos.forEach(operation => {
    const entityId = operation[`${operation.type}_id`];
    const queue = queueById.get(entityId);

    if (queue === undefined) return;

    operation.idx = queue;
    state.pendingPositionIds[entityId] = true;
  });

  // Сортируем операции по очереди
  operationPos.sort((a, b) => a.idx - b.idx);

  state.items = state.items
    .map(item => ({
      ...item,
      idx: queueById.get(item.id) ?? item.idx
    }))
    .sort((a, b) => a.idx - b.idx);
};

/**
 * Сохраняет новый порядок позиций внутри выбранного под-ПЗ.
 * @param productionTask Дочернее ПЗ, позиции которого сортируются.
 * @param items Новый порядок производственных сущностей.
 */
const handleChildChangeQueue = async (
  productionTask: ProductionTaskWithSubtasksZodType,
  items: IProductionTaskPositionQueueItem[]
): Promise<void> => {
  const queueByEntityId = new Map(items.map(item => [item.id, item.queue]));
  const changedPositions = productionTask.production_operation_pos.filter(
    position => {
      const entityId = position[`${position.type}_id`];
      const nextIndex = queueByEntityId.get(entityId);

      return nextIndex !== undefined && nextIndex !== position.idx;
    }
  );

  if (!changedPositions.length) return;
  state.loader = true;

  try {
    for (const position of changedPositions) {
      const entityId = position[`${position.type}_id`];
      const nextIndex = queueByEntityId.get(entityId);

      // Каждый запрос относится только к позиции выбранного под-ПЗ.
      await fetchUpdateProductionTaskPositions({
        id: position.id,
        type: position.type,
        production_task_id: position.production_task_id,
        operation_positions: calculateOperationPosition(
          position.operation_positions
        ),
        quantity: +position.quantity,
        idx: nextIndex,
        ass_id: position.ass_id,
        metall_id: position.metall_id
      });
    }

    await init();
    showMessage('', 'Порядок позиций сохранён', 's');
  } catch (error) {
    // Возвращаем канонический порядок сервера после частично выполненного запроса.
    await init();

    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    state.loader = false;
  }
};

const unmountChangeQuantity = (id: number, quantity: number): void => {
  if (!state.task) return;

  const pos = state.task.production_operation_pos.find(
    operation => operation[`${operation.type}_id`] === id
  );

  if (!pos) return;

  pos.quantity = quantity;
  state.pendingPositionIds[id] = true;
  state.items = state.items.map(item =>
    item.id === id
      ? {
          ...item,
          myQuantity: quantity
        }
      : item
  );
};

/**
 * Обрабатывает закрытие модальных окон
 */
const unmountCloseModal = (): void => {
  state.isShowCreateProductionModal = false;
  state.isShowConfirmModal = false;
};

/**
 * Выбирает удаляемую позицию в конкретном родительском или дочернем ПЗ.
 * @param id Идентификатор производственной сущности.
 * @param productionTask ПЗ, которому принадлежит выбранная позиция.
 */
const unmountDeletePosition = (
  id: number,
  productionTask?: ProductionTaskWithSubtasksZodType
): void => {
  const targetTask = productionTask || state.task;
  if (!targetTask) return;

  // Ищем позицию только внутри выбранного ПЗ, чтобы не затронуть одноимённую сущность родителя.
  const operation = targetTask.production_operation_pos.find(
    operation => operation[`${operation.type}_id`] === id
  );

  if (!operation) return;

  const assemble = targetTask.workingPosition.find(
    item => item.id === operation.ass_id
  );

  const metalloworking = targetTask.workingPosition.find(
    item => item.id === operation.metall_id
  );

  state.selectedDeletePosition = assemble || metalloworking;
  state.selectedDeleteOperation = operation;
  state.selectedDeleteTask = targetTask;

  state.isShowConfirmModal = true;
};

/**
 * Обрабатывает удаление элемента из списка
 * @param id
 */
const deletePosition = async (): Promise<void> => {
  if (
    !state.task ||
    !state.selectedDeleteTask ||
    !state.selectedDeleteOperation
  )
    return;

  // Отправляем запрос на удаление позиции
  await productionTaskStore.deleteProductionTaskPositions(
    state.selectedDeleteOperation.id
  );

  if (state.selectedDeleteTask.id !== state.task.id) {
    // После изменения ребёнка заново получаем семейство и агрегированную таблицу.
    state.isShowConfirmModal = false;
    state.selectedDeleteOperation = null;
    state.selectedDeletePosition = null;
    state.selectedDeleteTask = null;
    await init();
    showMessage('', 'Позиция удалена', 's');
    return;
  }

  // Получаем операции
  const operations = state.task.production_operation_pos;

  // Убираем из списка операций для отправки данных на бэк
  state.task.production_operation_pos = operations
    .filter(operation => operation.id !== state.selectedDeleteOperation.id)
    .map((operation, idx) => ({
      ...operation,
      idx
    }));

  // удаляем позицию из данных для формирования таблицы
  state.task.workingPosition = state.task.workingPosition.filter(
    item => item.id !== state.selectedDeletePosition.id
  );

  state.selectedDeleteTask = null;

  setUsers();

  if (state.task.workingPosition.length === 0) {
    state.typeOperations = [];
    emit('unmont-delete-last-position');
  } else {
    // пересобираем массив для таблицы
    setItems();
    setTypeOperation();
  }

  showMessage('', 'Позиция удалена', 's');
};

/**
 * Открывает модалку создания производтсвенной задачи
 */
const handleOpenNewProduction = (): void => {
  state.isShowCreateProductionModal = true;
  state.keyModal++;
};

/**
 * Обновляет данные
 */
const handleRefresh = async (): Promise<void> => {
  state.loader = true;

  try {
    const isTaskUpdated = await updateProductionTask();

    if (!isTaskUpdated) return;

    const isPositionsUpdated = await saveChangedPositions();

    if (!isPositionsUpdated) return;

    applySavedPositionState();
    setUsers();
    setTypeOperation();
    setInitialTaskState();
    setInitialOperationPositionState();
    setInitialOperationEntityOrder();
    showMessage('', 'Изменения сохранены', 's');
  } finally {
    state.loader = false;
  }
};

const getEntityIdByOperationPos = (
  operation: ModelProductionOperationPos
): number => {
  return operation[`${operation.type}_id`];
};

const setInitialOperationEntityOrder = (): void => {
  if (!state.task) return;

  state.initialOperationEntityOrder = [...state.task.production_operation_pos]
    .sort((a, b) => a.idx - b.idx)
    .map(getEntityIdByOperationPos);
};

const buildMoveOperations = (
  initialOrder: number[],
  finalOrder: number[]
): { entityId: number; idx: number }[] => {
  const currentOrder = [...initialOrder];
  const result: { entityId: number; idx: number }[] = [];

  finalOrder.forEach((entityId, idx) => {
    if (currentOrder[idx] === entityId) return;

    const currentIdx = currentOrder.findIndex(id => id === entityId);

    if (currentIdx === -1) return;

    currentOrder.splice(currentIdx, 1);
    currentOrder.splice(idx, 0, entityId);
    result.push({ entityId, idx });
  });

  return result;
};

/**
 * Формирует массив типов операций
 */
const setTypeOperation = (): void => {
  if (!state.task) {
    state.typeOperations = [];
    return;
  }

  const operationsMap = new Map<number, IGetOperarationListResponse>();

  state.task.production_operation_pos.forEach(operationPos => {
    const typeId = operationPos.metall_id || operationPos.ass_id;
    const item = state.task.workingPosition.find(item => item.id === typeId);

    if (!item) return;

    const entity = item.product || item.detal || item.cbed;
    const operations: ModelOperation[] =
      entity?.techProcesses?.operations || [];

    operationPos.operation_positions.forEach(position => {
      const findOperation = operations.find(
        operation => operation.id === position.operation_id
      );

      if (!findOperation) return;

      const tOperationId = Number(findOperation.name);

      if (!tOperationId) return;

      const currentOperation = operationsMap.get(tOperationId);

      if (currentOperation) {
        currentOperation.count++;
        return;
      }

      operationsMap.set(tOperationId, {
        tOperationId,
        tOperationName: String(findOperation.full_name || findOperation.name),
        count: 1
      });
    });
  });

  state.typeOperations = Array.from(operationsMap.values()).sort((a, b) =>
    a.tOperationName.localeCompare(b.tOperationName)
  );
};

/**
 * Формирует массив заказов покупателей
 */
const setOrders = async (): Promise<void> => {
  if (!state.task) return;

  const shipmentIds = Array.isArray(state.task.details_filters.byOrder.orderId)
    ? state.task.details_filters.byOrder.orderId
    : [state.task.details_filters.byOrder.orderId];

  const shipments = await shipmentsStore.fetchAttributes({
    shipmentIds,
    attributes: ['id', 'number_order', 'date_shipments']
  });

  if (!shipments) return;
  state.orders = shipments.map(shipment => ({
    id: shipment.id,
    name: shipment.number_order,
    dateShipment: getLocalDate(shipment.date_shipments, '-')
  }));
};

/**
 * Формирует массив выбранных позиций
 */
const setItems = (): void => {
  if (!state.task) return;

  // Используем линейное индексированное сопоставление позиций текущего ПЗ.
  state.items = getTaskItems(state.task);
};

/**
 * Формирует строки таблицы для одного конкретного ПЗ без смешивания с семьёй.
 * @param task - родительское или дочернее ПЗ
 * @returns строки с фактическими количествами конкретного ПЗ
 */
const getTaskItems = (
  task: ProductionTaskWithSubtasksZodType
): IProductionTaskPosition[] => {
  // Индекс исключает повторный линейный поиск позиции для каждой сущности.
  const operationPositionByEntityId = new Map(
    task.production_operation_pos.map(operation => [
      task.working_type === StockOrderType.ass
        ? operation.ass_id
        : operation.metall_id,
      operation
    ])
  );
  const items: IProductionTaskPosition[] = [];

  // Копия массива не меняет порядок данных ответа при отображении деталей ребёнка.
  for (const item of [...task.workingPosition].sort(
    (left, right) => left.idx - right.idx
  )) {
    const operationPosition = operationPositionByEntityId.get(item.id);

    // В таблицу попадают только сущности с активной позицией текущего ПЗ.
    if (!operationPosition) continue;
    items.push(getTableItem(item, task.working_type, operationPosition));
  }

  return items;
};

/**
 * Собирает отдельную read-only сводку родителя и всех его активных детей.
 */
const setSubtaskData = (): void => {
  if (!state.task) return;

  // Backend уже исключил архивных детей (ban=true) и вернул семейный порядок.
  state.children = state.task.children || [];
  const familyItemsByEntity = new Map<string, IProductionTaskPosition>();

  for (const familyTask of [state.task, ...state.children]) {
    for (const item of getTaskItems(familyTask)) {
      const key = `${item.stockOrderType}-${item.id}`;
      const existedItem = familyItemsByEntity.get(key);

      if (!existedItem) {
        familyItemsByEntity.set(key, { ...item });
        continue;
      }

      // В сводке суммируется только собственный объём позиций семьи.
      existedItem.myQuantity += item.myQuantity;
      existedItem.initialMyQuantity = existedItem.myQuantity;
      existedItem.timeToProductionMyQuantity =
        getFormattedTimeToProductionMyQuantity(
          existedItem.id,
          existedItem.myQuantity
        );
    }
  }

  state.familyItems = Array.from(familyItemsByEntity.values());
};

/**
 * Формирует позиции родительского ПЗ для штатного мастера создания.
 * @param selectedEntityId Сущность, из меню которой запущена декомпозиция.
 * @returns Доступные остатки с исходными назначениями операций.
 */
const buildDecompositionPositions = (
  selectedEntityId: number
): ProductionTaskDecompositionPositionZodType[] => {
  if (!state.task) return [];

  // Индекс рабочих сущностей делает сопоставление позиций линейным.
  const workingPositionById = new Map(
    state.task.workingPosition.map(item => [item.id, item])
  );

  return [...state.task.production_operation_pos]
    .sort((left, right) => left.idx - right.idx)
    .map(operationPos => {
      // Выполненное количество определяется наиболее продвинутой операцией.
      const completedQuantity = Math.max(
        0,
        ...(operationPos.operation_positions || []).map(operation =>
          Number(operation.count_created || 0)
        )
      );
      const maxQuantity = Math.max(
        0,
        Number(operationPos.quantity || 0) - completedQuantity
      );
      const entityId = Number(operationPos[`${operationPos.type}_id`]);
      const workingPosition = workingPositionById.get(entityId);
      const entity =
        workingPosition?.entity ||
        workingPosition?.detal ||
        workingPosition?.cbed ||
        workingPosition?.product;
      const typeIzd = workingPosition?.product
        ? EntityTypes.product
        : workingPosition?.cbed
          ? EntityTypes.cbed
          : EntityTypes.detal;
      const decompositionOperationAssignments = Object.fromEntries(
        (operationPos.operation_positions || []).map(operation => [
          Number(operation.operation_id),
          {
            operationPositionId: Number(operation.id),
            userId: operation.user_id || null,
            equipmentId: operation.equipment_id || null
          }
        ])
      );

      return {
        ...workingPosition,
        id: entityId,
        entity,
        typeIzd,
        type_izd: typeIzd,
        maxAvailable: maxQuantity,
        myQuantity: maxQuantity,
        isSelected: entityId === selectedEntityId,
        selectedUsers: [],
        selectedEquipments: [],
        productionOperationPosId: Number(operationPos.id),
        decompositionOperationAssignments
      } as ProductionTaskDecompositionPositionZodType;
    })
    .filter(position => position.maxAvailable > 0 && Boolean(position.entity));
};

/** Открывает штатный мастер создания ПЗ в режиме декомпозиции. */
const handleOpenSplit = (entityId: number): void => {
  if (!state.task || state.task.parent_production_task_id) return;

  if (getHasUnsavedChanges()) {
    showMessage('', 'Сначала сохраните изменения родительского ПЗ', 'w');
    return;
  }

  state.decompositionPositions = buildDecompositionPositions(entityId);

  if (!state.decompositionPositions.some(position => position.isSelected)) {
    showMessage(
      '',
      'У позиции нет невыполненного количества для переноса',
      'w'
    );
    state.decompositionPositions = [];
    return;
  }

  state.isShowSplitModal = true;
};

/** Закрывает окно декомпозиции и очищает выбранные позиции. */
const closeSplitModal = (): void => {
  state.isShowSplitModal = false;
  state.decompositionPositions = [];
};

/**
 * Создаёт под-ПЗ по результату штатного мастера и обновляет семью.
 * @param result Позиции, количества и назначения операций.
 */
const submitSplitProductionTask = async (
  result: SplitProductionTaskDtoZodType
): Promise<void> => {
  if (!state.task) return;

  state.loader = true;

  try {
    // Сервер повторно проверяет остатки и квалификации под блокировкой строк.
    await fetchSplitProductionTask(state.task.id, result);
    closeSplitModal();
    await init();
    showMessage('', 'Под-ПЗ создано', 's');
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    state.loader = false;
  }
};

/**
 * Сохраняет drag-and-drop порядок только внутри текущего родителя.
 * @param event - изменение списка vuedraggable
 */
const handleReorderChildren = async (event: {
  moved?: { oldIndex: number; newIndex: number };
}): Promise<void> => {
  if (!state.task || !event.moved) return;

  // Синхронизируем серверные индексы с текущим порядком списка.
  state.children.forEach((child, index) => {
    child.subtask_order = index;
  });

  try {
    await fetchReorderProductionSubtasks(state.task.id, {
      childProductionTaskIds: state.children.map(child => child.id)
    });
    showMessage('', 'Приоритет под-ПЗ сохранён', 's');
  } catch (error) {
    // При конфликте возвращаем канонический порядок сервера.
    await getProductionTaskFunc();
    setSubtaskData();

    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

/**
 * Формиурет массив пользователей, связанных с производственной задачей
 */
const setUsers = (): void => {
  state.users = [];

  state.task.production_operation_pos.forEach(operationPos => {
    const { operation_positions: operationPositions } = operationPos;

    // Поулчаем id сборки
    const typeId = operationPos.metall_id || operationPos.ass_id;

    // Пытаемся найти его
    const item = state.task.workingPosition.find(item => item.id === typeId);

    // Если не нашли, то не учитываем
    if (!item) return;

    const entity = item.product || item.detal || item.cbed;
    const operations: ModelOperation[] =
      entity?.techProcesses?.operations || [];
    const operationTimeByUserId = new Map<number, number>();
    const usersId = new Set<number>();

    operationPositions.forEach(operation => {
      usersId.add(operation.user_id);

      const findOperation = operations.find(
        techOperation => techOperation.id === operation.operation_id
      );

      if (!findOperation) return;

      const currentTime = worksHors(findOperation, +operationPos.quantity);
      operationTimeByUserId.set(
        operation.user_id,
        (operationTimeByUserId.get(operation.user_id) || 0) + currentTime
      );
    });

    for (const userId of Array.from(usersId)) {
      const findUser = state.users.find(el => userId === el.id);

      if (!findUser) {
        const user = users.value.find(el => el.id === userId);
        if (user) {
          state.users.push({
            positionLength: 1,
            requiredTime: operationTimeByUserId.get(userId) || 0,
            ...user
          });
        }
      } else {
        findUser.positionLength++;
        findUser.requiredTime += operationTimeByUserId.get(userId) || 0;
      }
    }
  });

  state.users.sort((a, b) => a.login.localeCompare(b.login));
};

/**
 * устанавливает дату текущего производственного задания
 */
const setDate = (): void => {
  if (!state.task) return;

  date.value = new Date(state.task.due_data);
};

/**
 * Отправляет запрос на обновление производственной задачи
 */
const updateProductionTask = async (): Promise<boolean> => {
  if (!state.task) return false;

  // Првоеряем дату
  if (!date.value) {
    showMessage('', 'Выберите дату', 'w');
    return false;
  }

  // Отправляем запрос
  const res = await productionTaskStore.fetchUpdateProductionTask({
    productionTaskId: state.task.id,
    description: state.task?.description || '',
    dueDate: dateMethods.formatToPostgresTimeFromat(date.value)
  });

  // Выводим сообщение если произошла ошибка
  if (!res) {
    showMessage('', 'Произошла ошибка при обновлении задачи', 'e');
    return false;
  }

  // отправляем родителю событие об изменение даты
  unmountChangeDate(date.value);

  return true;
};

/**
 * Обновляет только измененные позиции, чтобы не делать лишние запросы.
 */
const saveChangedPositions = async (): Promise<boolean> => {
  try {
    if (!state.task) return false;

    const currentOperationOrder = [...state.task.production_operation_pos]
      .sort((a, b) => a.idx - b.idx)
      .map(getEntityIdByOperationPos);

    const moveOperations = buildMoveOperations(
      state.initialOperationEntityOrder,
      currentOperationOrder
    );
    const movedEntityIds = new Set(moveOperations.map(item => item.entityId));
    const changedIds = Object.keys(state.pendingPositionIds).map(Number);

    if (!changedIds.length && !moveOperations.length) return true;

    for (const moveOperation of moveOperations) {
      const pos = state.task.production_operation_pos.find(
        operation =>
          getEntityIdByOperationPos(operation) === moveOperation.entityId
      );

      if (!pos) continue;

      await fetchUpdateProductionTaskPositions({
        id: pos.id,
        type: pos.type,
        production_task_id: pos.production_task_id,
        operation_positions: calculateOperationPosition(
          pos.operation_positions
        ),
        quantity: +pos.quantity,
        idx: moveOperation.idx,
        ass_id: pos.ass_id,
        metall_id: pos.metall_id
      });
    }

    for (const id of changedIds) {
      if (movedEntityIds.has(id)) continue;

      const pos = state.task.production_operation_pos.find(
        operation => operation[`${operation.type}_id`] === id
      );
      const initialState = state.initialOperationPositionState[id];

      if (!pos || !initialState) continue;
      if (
        initialState.quantity === +pos.quantity &&
        initialState.idx === pos.idx
      )
        continue;

      await fetchUpdateProductionTaskPositions({
        id: pos.id,
        type: pos.type,
        production_task_id: pos.production_task_id,
        operation_positions: calculateOperationPosition(
          pos.operation_positions
        ),
        quantity: +pos.quantity,
        idx: pos.idx,
        ass_id: pos.ass_id,
        metall_id: pos.metall_id
      });
    }

    state.pendingPositionIds = {};

    return true;
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');

      return false;
    }

    throw error;
  }
};

/**
 * Устанавливает в task данные производственной задачи
 */
const getProductionTaskFunc = async () => {
  state.task = await productionTaskStore.fetchProductionTaskById(props.id);
};

const setInitialOperationPositionState = (): void => {
  if (!state.task) return;

  state.initialOperationPositionState = Object.fromEntries(
    state.task.production_operation_pos.map(operation => [
      operation[`${operation.type}_id`],
      {
        quantity: +operation.quantity,
        idx: operation.idx
      }
    ])
  );
};

const setInitialTaskState = (): void => {
  if (!state.task) return;

  state.initialTaskState = {
    description: state.task.description || '',
    dueDate: state.task.due_data
      ? dateMethods.formatToPostgresTimeFromat(new Date(state.task.due_data))
      : null
  };
};

const applySavedPositionState = (): void => {
  state.pendingPositionIds = {};
  state.items = state.items.map(item => ({
    ...item,
    // После сохранения обновляем данные, чтобы можно было вернуть количество обратно без переоткрытия модалки.
    accessPlaned:
      item.accessPlaned - (item.myQuantity - item.initialMyQuantity),
    planedByProductionTask:
      item.planedByProductionTask + (item.myQuantity - item.initialMyQuantity),
    timeToProductionMyQuantity: getFormattedTimeToProductionMyQuantity(
      item.id,
      item.myQuantity
    ),
    initialMyQuantity: item.myQuantity
  }));
};

const init = async (): Promise<void> => {
  if (!props.id) return;

  state.loader = true;
  const promises = [];

  promises.push(getProductionTaskFunc());
  promises.push(userStore.getAllUsers({ light: true, checkedCache: false }));

  await Promise.all(promises);

  if (!state.task) {
    unmountClose();
    showMessage('', 'Отсутствуют производственные задания', 'e');
    return;
  }

  setDate();
  setItems();
  setSubtaskData();
  setInitialTaskState();
  setInitialOperationPositionState();
  setInitialOperationEntityOrder();
  setUsers();
  setTypeOperation();
  await setOrders();

  state.pendingPositionIds = {};
  state.loader = false;
};

const reset = (): void => {
  state.isShowCreateProductionModal = false;
  state.task = null;
  state.typeOperations = [];
  state.orders = [];
  state.users = [];
  state.items = [];
  state.children = [];
  state.familyItems = [];
  closeSplitModal();
  state.pendingPositionIds = {};
  state.initialOperationEntityOrder = [];
  state.initialOperationPositionState = {};
  state.selectedDeleteTask = null;
  state.initialTaskState = {
    description: '',
    dueDate: null
  };
  state.isShowCloseConfirmModal = false;
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      reset();
      init();
    } else {
      reset();
    }
  },
  {
    immediate: true
  }
);

onUnmounted(() => {
  reset();
});
</script>

<style scoped>
.modal-one-product-task {
  &:deep(.modal-yui-kit__modal-content) {
    width: 90vw;
  }
}
.modal-one-product-task__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal-one-product-task__label {
  display: flex;
  align-items: center;
  gap: 10px;
}

.modal-one-product-task__label-title {
  font-size: 18px;
}

:deep(.modal-one-product-task__calendar button) {
  padding-top: 9px;
  padding-bottom: 9px;
}

:deep(.modal-one-product-task__calendar button button) {
  display: none;
}

.modal-one-product-task__row {
  display: flex;
  gap: 20px;
}

.modal-one-product-task__block {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.modal-one-product-task__block_description {
  width: 100%;
  max-width: 510px;
}
.modal-one-product-task__block_customer {
  max-width: 566px;
}

.modal-one-product-task__block-title {
  color: var(--text-primary);
  font-size: 18px;
}

.modal-one-product-task__children {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.modal-one-product-task__child {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.modal-one-product-task__child-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
}

.modal-one-product-task__child-handle {
  cursor: move;
}

.modal-one-product-task
  :deep(.modal-one-product-task__description textarea.input-yui-kit__input) {
  height: 111px;
}

.modal-one-product-task__accordion_operations {
  flex: 1 1 52.7%;
}

.modal-one-product-task__accordion_workers {
  flex: 1 1 42%;
}

.modal-one-product-task__cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px 10px;
  flex-wrap: wrap;
}

.modal-one-product-task__card {
  height: 75px;
  text-align: center;
}

button.modal-one-product-task__button {
  gap: 10px;
  align-self: flex-end;
}

:deep(button.modal-one-product-task__button span) {
  display: flex;
}
</style>
