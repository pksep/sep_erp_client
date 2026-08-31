<template>
  <TemplateRightModal
    v-bind="props"
    class="modal-one-product-task"
    width="90vw"
    display-close-btn
    :loader="state.loader"
    :open="isProductionTaskModalOpen"
    @unmount-close="handleTryClose"
    @unmount-end-animation="unmountEndAnimation"
  >
    <template #title>
      Производственное задание № {{ taskNumberLabel }}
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

        <ContrastBlock class="modal-one-product-task__block">
          <div class="modal-one-product-task__block-title">
            Общая информация по активной семье ПЗ
          </div>
          <ProductionTaskFamilyPositionTable
            class="modal-one-product-task__table"
            :allow-split="!state.task?.parent_production_task_id"
            :items="state.familyItems"
            @unmount-change-order="unmountChangeQueue"
            @unmount-change-quantity="unmountChangeQuantity"
            @unmount-delete="handleFamilyDelete"
            @unmount-reorder-subtasks="handleReorderFamilyChildren"
            @unmount-request-save="handleOpenSaveConfirm"
            @unmount-split="handleOpenSplit"
          />
        </ContrastBlock>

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

        <ModalConfirm
          cancel-label="Отмена"
          confirm-label="Сохранить"
          :open="state.isShowSaveConfirmModal"
          @unmount-close="state.isShowSaveConfirmModal = false"
          @unmount-confirm="handleRefresh"
        >
          <template #title>Подтверждение изменений</template>
          <template #default>Сохранить внесённые изменения?</template>
        </ModalConfirm>
      </Teleport>
    </template>
  </TemplateRightModal>

  <Teleport to="body">
    <ModalPTSort
      :decomposition-positions="state.decompositionPositions"
      :mode="CreateProductionTaskMode.decomposition"
      :open="state.isShowSplitModal"
      :production-operation-type="state.task?.working_type"
      @unmount-close="handleCloseSplitModal"
      @unmount-decomposition="submitSplitProductionTask"
    />
  </Teleport>
</template>

<script setup lang="ts">
import useProductionTask from '@/api/production-task';
import { getTimeToProductionMyQuantity } from '@/components/Production/extensions/get-time-to-production-my-quantity';
import useTableProductionTaskModal from '@/components/Production/extensions/use-table-production-task-modal';
import {
  IProductionTaskFamilyPositionRow,
  IProductionTaskPosition,
  IProductionTaskPositionQueueItem
} from '@/components/Production/interface';
import { CreateProductionTaskMode } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import ProductionTaskFamilyPositionTable from '@/components/Production/ProductionTaskFamilyPositionTable.vue';
import useCalendar from '@/extensions/use-calendar';
import { IGetOperarationListResponse } from '@/stores/interfaces/production-task';
import { useProductionTaskStore } from '@/stores/production-task';
import { useProductionTaskDisplayNumberStore } from '@/stores/production-task-display-number';
import { useShipmentStore } from '@/stores/shipments';
import { useUsersStore } from '@/stores/users';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import TemplateRightModal from '@/UI/Modal/TemplateRightModal.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { getProductionTaskSubtaskNumber } from '@/utils/production-task';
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

const ModalPTSort = defineAsyncComponent(
  () => import('@/views/Production/ProductionTask/ModalPTSort.vue')
);

defineOptions({
  name: 'ModalOneProductionTaskNew'
});

const productionTaskStore = useProductionTaskStore();
const productionTaskDisplayNumberStore = useProductionTaskDisplayNumberStore();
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
  isShowSaveConfirmModal: boolean;
  children: ProductionTaskWithSubtasksZodType[];
  familyItems: IProductionTaskFamilyPositionRow[];
  decompositionPositions: ProductionTaskDecompositionPositionZodType[];
  isShowSplitModal: boolean;
  isInitialSplitOpened: boolean;
  isInitialSplitValidated: boolean;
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
  isShowSaveConfirmModal: false,
  keyModal: 0,
  selectedDeleteOperation: null,
  selectedDeleteTask: null,
  selectedDeletePosition: null,
  children: [],
  familyItems: [],
  decompositionPositions: [],
  isShowSplitModal: false,
  isInitialSplitOpened: false,
  isInitialSplitValidated: false
});
const users = computed(() => userStore.getUsers);
const choosedAssembleOrMetalloworkingIds = computed(() =>
  state.items.map(item => item.id)
);

/** Формирует номер ПЗ из уже загруженных данных, чтобы заголовок не зависел от отдельного запроса. */
const taskNumberLabel = computed((): string => {
  if (!state.task) return '';

  const cachedDisplayNumber =
    productionTaskDisplayNumberStore.displayNumberById[state.task.id];

  if (cachedDisplayNumber && cachedDisplayNumber !== '—') {
    return cachedDisplayNumber;
  }

  const parentProductionTaskId = state.task.parent_production_task_id;

  if (parentProductionTaskId == null) {
    return state.children.length ? `${state.task.id}.0` : String(state.task.id);
  }

  return `${parentProductionTaskId}.${getProductionTaskSubtaskNumber(state.task) ?? 1}`;
});

/** Определяет самостоятельный сценарий декомпозиции без показа основной модалки ПЗ. */
const isDecompositionOnlyScenario = computed(
  (): boolean =>
    Boolean(props.decompositionOnly) && props.initialSplitEntityId != null
);

/** Определяет видимость ПЗ после проверки автоматической декомпозиции. */
const isProductionTaskModalOpen = computed((): boolean => {
  // Обычное открытие ПЗ не требует предварительной проверки сущности.
  if (props.initialSplitEntityId == null) return props.open;

  // Во внешней модалке оставляем видимым только мастер декомпозиции.
  if (isDecompositionOnlyScenario.value) return false;

  // На страницах исполнителя модалка появится только для доступной декомпозиции.
  return props.open && state.isInitialSplitValidated;
});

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

  // Родительский экран перечитает зависимые таблицы после успешного добавления.
  emit('unmount-updated');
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
 * Синхронизирует агрегированную строку семьи с позицией открытого ПЗ.
 * @param familyItem - Корневая строка сущности в таблице активной семьи.
 * @param currentItem - Актуальная позиция открытого производственного задания.
 * @param resetInitialQuantity - Нужно ли принять текущее количество как сохраненное.
 * @returns Обновленная строка семейной таблицы.
 */
const syncFamilyPosition = (
  familyItem: IProductionTaskFamilyPositionRow,
  currentItem: IProductionTaskPosition,
  resetInitialQuantity = false
): IProductionTaskFamilyPositionRow => {
  // Дочерние количества остаются неизменными при редактировании родительского ПЗ.
  const childrenQuantity = familyItem.children.reduce(
    (total, child) => total + Number(child.myQuantity || 0),
    0
  );

  // Агрегат семьи состоит из собственного количества открытого ПЗ и его детей.
  const familyQuantity = Number(currentItem.myQuantity) + childrenQuantity;

  return {
    ...familyItem,
    accessPlaned: currentItem.accessPlaned,
    initialMyQuantity: resetInitialQuantity
      ? familyQuantity
      : familyItem.initialMyQuantity,
    myQuantity: familyQuantity,
    planedByProductionTask: currentItem.planedByProductionTask,
    ownTimeToProductionMyQuantity: getFormattedTimeToProductionMyQuantity(
      currentItem.id,
      currentItem.myQuantity
    ),
    timeToProductionMyQuantity: getFormattedTimeToProductionMyQuantity(
      currentItem.id,
      familyQuantity
    ),
    transferableQuantity: Math.max(
      0,
      Number(currentItem.myQuantity) -
        Number(currentItem.completedQuantity || 0)
    )
  };
};

/**
 * Возвращает изменение количества из семейной таблицы в модель открытого ПЗ.
 * @param id - Идентификатор производственной сущности.
 * @param quantity - Новое собственное количество позиции открытого ПЗ.
 */
const unmountChangeQuantity = (id: number, quantity: number): void => {
  // Количество разрешено менять только у корневого производственного задания.
  if (!state.task || state.task.parent_production_task_id != null) return;

  // Находим серверную позицию по идентификатору сущности соответствующего типа.
  const operationPosition = state.task.production_operation_pos.find(
    operation => operation[`${operation.type}_id`] === id
  );

  // Строка могла исчезнуть после параллельного обновления данных.
  if (!operationPosition) return;

  // Обновляем payload, который будет отправлен существующим обработчиком сохранения.
  operationPosition.quantity = quantity;

  // Запоминаем измененную позицию без дополнительных запросов на каждый ввод.
  state.pendingPositionIds[id] = true;

  // Обновляем собственную строку текущего ПЗ и зависимое время изготовления.
  state.items = state.items.map(item =>
    item.id === id
      ? {
          ...item,
          myQuantity: quantity,
          timeToProductionMyQuantity: getFormattedTimeToProductionMyQuantity(
            id,
            quantity
          )
        }
      : item
  );

  // Индекс позволяет синхронизировать семейную строку за один линейный проход.
  const currentItemById = new Map(state.items.map(item => [item.id, item]));

  // Пересчитываем только соответствующий агрегат, не затрагивая количества декомпозированных ПЗ.
  state.familyItems = state.familyItems.map(familyItem => {
    const currentItem = currentItemById.get(familyItem.entityPositionId);

    return currentItem
      ? syncFamilyPosition(familyItem, currentItem)
      : familyItem;
  });
};

/**
 * Обрабатывает закрытие модальных окон
 */
const unmountCloseModal = (): void => {
  state.isShowCreateProductionModal = false;
  state.isShowConfirmModal = false;
};

/**
 * Выбирает удаляемую позицию в конкретном родительском или декомпозированном ПЗ.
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
 * Ожидает фиксации архивирования позиции фоновой очередью.
 * @param operationPositionId - Идентификатор удаляемой позиции ПЗ.
 */
const waitForProductionTaskPositionArchive = async (
  operationPositionId: number
): Promise<void> => {
  // Интервалы дают очереди время на обычный запуск и одну повторную попытку.
  const retryDelaysMs = [100, 200, 400, 800, 1600, 3200, 5000, 5000];

  for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
    // Существующий семейный GET возвращает только неархивные позиции.
    const productionTaskFamily =
      await productionTaskStore.fetchProductionTaskById(props.id);
    const familyTasks = productionTaskFamily
      ? [productionTaskFamily, ...(productionTaskFamily.children || [])]
      : [];
    const isPositionActive = familyTasks.some(task =>
      task.production_operation_pos.some(
        operation => operation.id === operationPositionId
      )
    );

    // Исчезновение позиции означает, что транзакция очереди с перерасчетами завершена.
    if (!isPositionActive) return;

    // После последней проверки дополнительное ожидание уже не требуется.
    const retryDelayMs = retryDelaysMs[attempt];
    if (retryDelayMs === undefined) return;

    // Короткая пауза не блокирует интерфейс и дает worker время завершить транзакцию.
    await new Promise<void>(resolve => {
      window.setTimeout(resolve, retryDelayMs);
    });
  }
};

/**
 * Ожидает, пока фоновая очередь сохранит изменённые количество и порядок позиций.
 * @param operationPositionIds Идентификаторы отправленных на обновление позиций.
 */
const waitForProductionTaskPositionUpdates = async (
  operationPositionIds: number[]
): Promise<void> => {
  // Без текущего ПЗ или отправленных позиций ожидать серверные изменения не нужно.
  if (!state.task || operationPositionIds.length === 0) return;

  // Set исключает повторную проверку позиции, изменённой одновременно по количеству и порядку.
  const operationPositionIdSet = new Set(operationPositionIds);

  // Фиксируем значения, которые уже отправлены в BullMQ существующим endpoint.
  const expectedPositionById = new Map(
    state.task.production_operation_pos
      .filter(position => operationPositionIdSet.has(position.id))
      .map(position => [
        position.id,
        {
          quantity: Number(position.quantity),
          idx: position.idx
        }
      ])
  );

  // Если отправленные позиции исчезли из локальной модели, сравнивать нечего.
  if (expectedPositionById.size === 0) return;

  // Интервалы покрывают обычный запуск очереди и одну задержанную повторную попытку.
  const retryDelaysMs = [100, 200, 400, 800, 1600, 3200, 5000, 5000];

  for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
    // Один семейный GET проверяет сразу все отправленные позиции без N+1.
    const productionTaskFamily =
      await productionTaskStore.fetchProductionTaskById(props.id);
    const actualPositionById = new Map(
      (productionTaskFamily?.production_operation_pos || []).map(position => [
        position.id,
        position
      ])
    );

    // Обновление завершено, когда сервер вернул все ожидаемые quantity и idx.
    const isUpdateCompleted = Array.from(expectedPositionById).every(
      ([positionId, expectedPosition]) => {
        const actualPosition = actualPositionById.get(positionId);

        return (
          Number(actualPosition?.quantity) === expectedPosition.quantity &&
          actualPosition?.idx === expectedPosition.idx
        );
      }
    );

    if (isUpdateCompleted) return;

    // После последней проверки не создаём дополнительную задержку интерфейса.
    const retryDelayMs = retryDelaysMs[attempt];
    if (retryDelayMs === undefined) return;

    // Короткая пауза даёт worker время зафиксировать транзакцию и перерасчёты.
    await new Promise<void>(resolve => {
      window.setTimeout(resolve, retryDelayMs);
    });
  }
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

  const deletedOperationId = state.selectedDeleteOperation.id;
  const isRootLastPosition =
    state.selectedDeleteTask.id === state.task.id &&
    state.task.workingPosition.length === 1;

  // Отправляем запрос на удаление позиции
  await productionTaskStore.deleteProductionTaskPositions(deletedOperationId);

  // Закрываем подтверждение и очищаем выбранные ссылочные данные.
  state.isShowConfirmModal = false;
  state.selectedDeleteOperation = null;
  state.selectedDeletePosition = null;
  state.selectedDeleteTask = null;

  // Ждем commit очереди: вместе с ban она пересчитывает start_time связанных строк.
  await waitForProductionTaskPositionArchive(deletedOperationId);

  // Повторный GET собирает модалку из уже зафиксированных серверных данных.
  await init();

  if (isRootLastPosition) {
    // Сохраняем прежнее поведение удаления последней позиции.
    emit('unmont-delete-last-position');
  }

  // Родительские таблицы перечитывают агрегаты одним пакетным обновлением.
  emit('unmount-updated');
  showMessage('', 'Позиция удалена', 's');
};

/**
 * Открывает модалку создания производтсвенной задачи
 */
const handleOpenNewProduction = (): void => {
  state.isShowCreateProductionModal = true;
  state.keyModal++;
};

/** Открывает подтверждение сохранения по Enter из числового поля. */
const handleOpenSaveConfirm = (): void => {
  // Повторное событие не создает дополнительных окон подтверждения.
  if (state.isShowSaveConfirmModal) return;

  // Запросы начнутся только после подтверждения пользователя.
  state.isShowSaveConfirmModal = true;
};

/**
 * Обновляет данные
 */
const handleRefresh = async (): Promise<void> => {
  // Повторный Enter во время сохранения не должен запускать параллельный запрос.
  if (state.loader) return;

  state.loader = true;

  try {
    const isTaskUpdated = await updateProductionTask();

    if (!isTaskUpdated) return;

    const isPositionsUpdated = await saveChangedPositions();

    if (!isPositionsUpdated) return;

    // Закрываем подтверждение до загрузки канонических серверных ограничений.
    state.isShowSaveConfirmModal = false;

    // Семья перечитывается целиком, чтобы лимиты количества не оставались локальными.
    await init();

    // Обновляем таблицу страницы-источника и связанные расчеты времени.
    emit('unmount-updated');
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
 * @param task - родительское или декомпозированное ПЗ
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

/** Собирает агрегированные сущности семьи и строки декомпозированных ПЗ. */
const setSubtaskData = (): void => {
  if (!state.task) return;

  // Backend уже исключил архивных детей (ban=true) и вернул семейный порядок.
  state.children = state.task.children || [];
  const familyItemsByEntity = new Map<
    string,
    IProductionTaskFamilyPositionRow
  >();

  for (const familyTask of [state.task, ...state.children]) {
    for (const item of getTaskItems(familyTask)) {
      const key = `${item.stockOrderType}-${item.id}`;
      let familyItem = familyItemsByEntity.get(key);

      if (!familyItem) {
        familyItem = {
          ...item,
          id: `family-${key}`,
          entityPositionId: item.id,
          isQuantityEditable: false,
          productionTaskId: state.task.id,
          parentProductionTaskId: null,
          subtaskNumber: null,
          subtaskOrder: null,
          myQuantity: 0,
          initialMyQuantity: 0,
          ownTimeToProductionMyQuantity: getFormattedTimeToProductionMyQuantity(
            item.id,
            0
          ),
          transferableQuantity: 0,
          children: []
        };
        familyItemsByEntity.set(key, familyItem);
      }

      // В сводке суммируется только собственный объём позиций семьи.
      familyItem.myQuantity += item.myQuantity;
      familyItem.initialMyQuantity = familyItem.myQuantity;
      familyItem.timeToProductionMyQuantity =
        getFormattedTimeToProductionMyQuantity(item.id, familyItem.myQuantity);

      if (familyTask.id === state.task.id) {
        familyItem.idx = item.idx;
        // Собственное количество декомпозированного ПЗ фиксируется при создании и здесь доступно только для чтения.
        familyItem.isQuantityEditable =
          state.task.parent_production_task_id == null;
        familyItem.ownTimeToProductionMyQuantity =
          getFormattedTimeToProductionMyQuantity(item.id, item.myQuantity);
        familyItem.transferableQuantity = Math.max(
          0,
          Number(item.myQuantity || 0) - Number(item.completedQuantity || 0)
        );
        continue;
      }

      familyItem.children.push({
        ...item,
        id: `subtask-${familyTask.id}-${key}`,
        entityPositionId: item.id,
        isQuantityEditable: false,
        productionTaskId: familyTask.id,
        parentProductionTaskId: state.task.id,
        subtaskNumber: getProductionTaskSubtaskNumber(familyTask),
        subtaskOrder: familyTask.subtask_order,
        ownTimeToProductionMyQuantity: item.timeToProductionMyQuantity,
        transferableQuantity: 0,
        children: []
      });
    }
  }

  state.familyItems = Array.from(familyItemsByEntity.values()).sort(
    (left, right) => left.idx - right.idx
  );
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
      const countByProductionTask = Number(
        operationPos.countByProductionTask || 0
      );
      const shipmentNeedsTotal = Number(entity?.shipments_kolvo || 0);
      const shipmentDeficit = Number(entity?.shipments_deficit || 0);
      const freeQuantity = Math.max(
        0,
        Number(entity?.quantity || 0) - Number(entity?.in_kit || 0)
      );

      return {
        ...workingPosition,
        id: entityId,
        entity,
        typeIzd,
        type_izd: typeIzd,
        maxAvailable: maxQuantity,
        myQuantity: maxQuantity,
        countByProductionTask,
        shipmentNeedsTotal,
        shipmentDeficit,
        freeQuantity,
        isSelected: entityId === selectedEntityId,
        selectedUsers: [],
        selectedEquipments: [],
        productionOperationPosId: Number(operationPos.id),
        decompositionOperationAssignments
      } as ProductionTaskDecompositionPositionZodType;
    })
    .filter(
      position =>
        position.id === selectedEntityId &&
        position.maxAvailable > 0 &&
        Boolean(position.entity)
    )
    .slice(0, 1);
};

/**
 * Открывает штатный мастер создания ПЗ в режиме декомпозиции.
 * @param entityId - Идентификатор переносимой производственной сущности.
 * @returns Признак успешного открытия мастера декомпозиции.
 */
const handleOpenSplit = (entityId: number): boolean => {
  // Без загруженного ПЗ проверять доступный остаток нельзя.
  if (!state.task) return false;

  if (state.task.parent_production_task_id) {
    showMessage(
      '',
      'Декомпозированное ПЗ нельзя декомпозировать повторно',
      'w'
    );
    return false;
  }

  if (getHasUnsavedChanges()) {
    showMessage('', 'Сначала сохраните изменения родительского ПЗ', 'w');
    return false;
  }

  state.decompositionPositions = buildDecompositionPositions(entityId);

  if (!state.decompositionPositions.some(position => position.isSelected)) {
    showMessage('', 'Нельзя декомпозировать сущность с отметками', 'w');
    state.decompositionPositions = [];
    return false;
  }

  state.isShowSplitModal = true;

  return true;
};

/** Закрывает окно декомпозиции и очищает выбранные позиции. */
const closeSplitModal = (): void => {
  state.isShowSplitModal = false;
  state.decompositionPositions = [];
};

/** Закрывает самостоятельный сценарий декомпозиции вместе со скрытой служебной модалкой ПЗ. */
const handleCloseSplitModal = (): void => {
  closeSplitModal();

  if (isDecompositionOnlyScenario.value) unmountClose();
};

/**
 * Создаёт декомпозированное ПЗ по результату штатного мастера и обновляет семью.
 * @param result Позиции, количества и назначения операций.
 */
const submitSplitProductionTask = async (
  result: SplitProductionTaskDtoZodType
): Promise<void> => {
  if (!state.task) return;

  if (result.positions.length !== 1) {
    showMessage(
      '',
      'За один раз можно декомпозировать только одну сущность ПЗ',
      'w'
    );
    return;
  }

  state.loader = true;

  try {
    // Сервер повторно проверяет остатки и квалификации под блокировкой строк.
    const childProductionTask = await fetchSplitProductionTask(
      state.task.id,
      result
    );

    productionTaskDisplayNumberStore.refreshDisplayNumbers([
      state.task.id,
      childProductionTask.id
    ]);

    // Закрываем мастер после успешного создания декомпозированного ПЗ.
    closeSplitModal();

    // Повторно получаем семейство ПЗ для обновления данных основной модалки.
    await init();

    // Уведомляем страницу-источник, чтобы она обновила свои таблицы и workload.
    emit('unmount-decomposed');
    emit('unmount-updated');

    // В самостоятельном сценарии основная модалка ПЗ скрыта и больше не нужна.
    if (isDecompositionOnlyScenario.value) unmountClose();

    // Подтверждаем пользователю успешное завершение декомпозиции.
    showMessage('', 'Декомпозированное ПЗ создано', 's');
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

/** Удаляет позицию из родителя или конкретного декомпозированного ПЗ. */
const handleFamilyDelete = (
  entityId: number,
  productionTaskId: number
): void => {
  if (!state.task) return;

  const targetTask =
    productionTaskId === state.task.id
      ? state.task
      : state.children.find(child => child.id === productionTaskId);

  if (!targetTask) return;
  unmountDeletePosition(entityId, targetTask);
};

/**
 * Сохраняет перестановку детей одной сущности внутри полного порядка семьи.
 * @param orderedEntityChildIds Новый порядок детей раскрытой сущности.
 */
const handleReorderFamilyChildren = async (
  orderedEntityChildIds: number[]
): Promise<void> => {
  if (!state.task || orderedEntityChildIds.length < 2) return;

  const requestedIds = new Set(orderedEntityChildIds);
  const childById = new Map(state.children.map(child => [child.id, child]));
  let orderedIndex = 0;
  const reorderedChildren = state.children.map(child => {
    if (!requestedIds.has(child.id)) return child;

    const nextChild = childById.get(orderedEntityChildIds[orderedIndex]);
    orderedIndex++;
    return nextChild || child;
  });

  state.children.splice(0, state.children.length, ...reorderedChildren);
  state.children.forEach((child, index) => {
    child.subtask_order = index;
  });

  try {
    await fetchReorderProductionSubtasks(state.task.id, {
      childProductionTaskIds: state.children.map(child => child.id)
    });
    setSubtaskData();

    // Перестановка меняет расчетные времена в связанных очередях.
    emit('unmount-updated');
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
    const updatedOperationPositionIds = new Set<number>();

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

      // Запоминаем позицию, фактическое сохранение которой нужно дождаться.
      updatedOperationPositionIds.add(pos.id);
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

      // Запоминаем позицию, фактическое сохранение которой нужно дождаться.
      updatedOperationPositionIds.add(pos.id);
    }

    // Endpoint отвечает после постановки в очередь, поэтому ждём commit перед init().
    await waitForProductionTaskPositionUpdates(
      Array.from(updatedOperationPositionIds)
    );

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
  productionTaskDisplayNumberStore.ensureDisplayNumber(state.task.id);
  setInitialTaskState();
  setInitialOperationPositionState();
  setInitialOperationEntityOrder();
  setUsers();
  setTypeOperation();
  await setOrders();

  if (
    !state.isInitialSplitOpened &&
    props.initialSplitEntityId !== null &&
    props.initialSplitEntityId !== undefined
  ) {
    // Блокируем повторное автооткрытие после внутреннего обновления данных модалки.
    state.isInitialSplitOpened = true;

    // Проверяем остаток до визуального открытия основной модалки ПЗ.
    const isSplitOpened = handleOpenSplit(props.initialSplitEntityId);

    // При недоступной декомпозиции оставляем модалку невидимой и закрываем сценарий.
    if (!isSplitOpened) {
      state.loader = false;
      unmountClose();
      return;
    }

    // Разрешаем отображение ПЗ только вместе с успешно открытым мастером.
    state.isInitialSplitValidated = true;
  }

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

  // Разрешаем автооткрытие мастера при следующем открытии модалки.
  state.isInitialSplitOpened = false;
  state.isInitialSplitValidated = false;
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
  state.isShowSaveConfirmModal = false;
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
  min-width: 0;
  flex: 1 1 0;
}
.modal-one-product-task__block_customer {
  min-width: 0;
  flex: 1 1 0;
}

.modal-one-product-task__block-title {
  color: var(--text-primary);
  font-size: 18px;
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
