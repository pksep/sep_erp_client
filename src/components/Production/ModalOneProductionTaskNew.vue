<template>
  <TemplateRightModal
    v-bind="props"
    class="modal-one-product-task"
    width="90vw"
    display-close-btn
    :data-tour-id="
      isProductionTaskModalOpen ? 'ModalOneProductionTaskNew-Main' : undefined
    "
    :loader="state.loader"
    :on-unmount-support="startThisTour"
    :open="isProductionTaskModalOpen"
    @unmount-close="handleTryClose"
    @unmount-end-animation="unmountEndAnimation"
  >
    <template #title>
      <span class="modal-one-product-task__title">
        Производственное задание №{{ taskNumberLabel }}
      </span>
    </template>

    <template #default>
      <div class="modal-one-product-task__content">
        <div class="modal-one-product-task__label">
          <div class="modal-one-product-task__label-title">
            Дата выполнения:
          </div>

          <YCalendar
            class="modal-one-product-task__calendar"
            data-tour-id="ModalOneProductionTaskNew-DueDate"
            :set-date="date"
            @change="handleChagneDate"
          />
        </div>

        <div class="modal-one-product-task__row">
          <div
            class="modal-one-product-task__block modal-one-product-task__block_customer"
          >
            <div
              class="modal-one-product-task__block-title"
              data-tour-id="ModalOneProductionTaskNew-CustomerOrders"
            >
              Заказы покупателя
            </div>

            <CustomerOrderTable
              class="modal-one-product-task__table"
              :orders="state.orders"
              :selected-excel-columns="selectedExcelColumns"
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
              data-tour-id="ModalOneProductionTaskNew-Field-Pole1-1"
            />
          </div>
        </div>

        <ContrastBlock class="modal-one-product-task__block">
          <div
            class="modal-one-product-task__block-title"
            data-tour-id="ModalOneProductionTaskNew-Positions"
          >
            Информация по производственному заданию
          </div>
          <ProductionTaskFamilyPositionTable
            class="modal-one-product-task__table"
            allow-split
            :allow-operation-split="parallelAssignmentsEnabled"
            :highlighted-parents="highlightedParents"
            :items="state.familyItems"
            :selected-excel-columns="selectedExcelColumns"
            @unmount-change-order="unmountChangeQueue"
            @unmount-change-quantity="unmountChangeQuantity"
            @unmount-delete="handleFamilyDelete"
            @unmount-request-save="handleOpenSaveConfirm"
            @unmount-split="handleOpenSplit"
            @unmount-split-operation="handleOpenOperationSplit"
          />
        </ContrastBlock>

        <div
          class="modal-one-product-task__row modal-one-product-task__row_operations"
        >
          <Accordion
            class="modal-one-product-task__accordion modal-one-product-task__accordion_operations"
            data-tour-id="ModalOneProductionTaskNew-Operations"
            title="Операции"
            open
            :type="AccordionTypeEnum.minor"
          >
            <div class="modal-one-product-task__cards">
              <router-link
                v-for="type in state.typeOperations"
                :key="type.tOperationId"
                class="modal-one-product-task__link"
                data-tour-id="ModalOneProductionTaskNew-OperationCard"
                :to="{
                  name: 'production-task-by-toperation',
                  query: {
                    productionTaskIds: state.task.id,
                    tOperationId: type.tOperationId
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
            data-tour-id="ModalOneProductionTaskNew-Executors"
            title="Исполнители"
            open
            :type="AccordionTypeEnum.minor"
          >
            <TaskByUsersTable
              v-if="state.task"
              show-operations
              :production-operation-type="state.task.working_type"
              :production-task-id="state.task.id"
              :selected-excel-columns="selectedExcelColumns"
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
          data-tour-id="ModalOneProductionTaskNew-Button-Otmenit-1"
          type="outline"
          @click="handleTryClose"
        >
          Отменить
        </YButton>

        <YButton
          class="modal-one-product-task__button"
          data-tour-id="ModalOneProductionTaskNew-Button-Sohranit-2"
          @click="handleRefresh"
        >
          Сохранить
        </YButton>
      </div>
    </template>

    <template #right-buttons>
      <div class="modal-one-product-task__buttons">
        <YButton
          class="modal-one-product-task__button"
          data-tour-id="ModalOneProductionTaskNew-Button-Pechat-3"
          type="outline"
          disabled
        >
          <template #left-icon>
            <YIcon
              class="modal-one-product-task__icon"
              height="16"
              name="printer"
              width="16"
            />
          </template>

          <template #default>Печать</template>
        </YButton>

        <TableExcelExportControl
          v-if="props.open"
          button-size="medium"
          button-type="outline"
          data-tour-id="ModalOneProductionTaskNew-ExcelExport"
          selection-key="components/Production/ModalOneProductionTaskNew:excel"
          right-modal
          :column-definitions="excelColumnDefinitions"
          :create-request="createExcelRequest"
          :data-testid="`${props.dataTestid}-ExcelExport`"
          :disabled="Boolean(excelDisabledReason)"
          :disabled-reason="excelDisabledReason"
          @selection-change="selectedExcelColumns = $event"
        />

        <YTooltip
          hint="В разделённое ПЗ нельзя добавлять позиции"
          hint-class="modal-one-product-task__add-position-tooltip"
          position="top-right"
          :is-can-show="Boolean(state.task?.parent_production_task_id)"
        >
          <YButton
            class="modal-one-product-task__button"
            data-tour-id="ModalOneProductionTaskNew-Button-DobavitPozicii-4"
            type="outline"
            :disabled="Boolean(state.task?.parent_production_task_id)"
            @click="handleOpenNewProduction"
          >
            Добавить позиции
          </YButton>
        </YTooltip>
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
    <ModalSplitProductionTaskOperation
      v-if="state.task && selectedOperationSplitPositionId !== null"
      :allow-task-split="props.allowTaskSplitFromOperation"
      :disabled="state.loader || getHasUnsavedChanges()"
      :initial-operation-position-id="props.initialSplitOperationPositionId"
      :production-operation-pos-id="selectedOperationSplitPositionId"
      :task="state.task"
      @unmount-close="handleCloseOperationSplit"
      @unmount-split-completed="handleOperationAssignmentsUpdated"
      @unmount-split-task="handleSplitTaskFromOperation"
    />
    <ModalPTSort
      :decomposition-positions="state.decompositionPositions"
      :mode="CreateProductionTaskMode.decomposition"
      :open="state.isShowSplitModal"
      :production-operation-type="state.task?.working_type"
      :submitting="isSplitting"
      @unmount-close="handleCloseSplitModal"
      @unmount-decomposition="submitSplitProductionTask"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { getModalOneProductionTaskNewTour } from './modal-one-production-task-new.tour';
import useProductionTask from '@/api/production-task';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import { getTimeToProductionMyQuantity } from '@/components/Production/extensions/get-time-to-production-my-quantity';
import useTableProductionTaskModal from '@/components/Production/extensions/use-table-production-task-modal';
import { getProductionTaskUserPositions } from '@/components/Production/extensions/get-production-task-user-positions';
import { useProductionTaskParentHighlight } from '@/components/Production/extensions/use-production-task-parent-highlight';
import type { IProductionTaskHighlightEntity } from './interface/parent-highlight';
import {
  IProductionTaskFamilyPositionRow,
  IProductionTaskPosition,
  IProductionTaskPositionQueueItem
} from '@/components/Production/interface';
import { CreateProductionTaskMode } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import ProductionTaskFamilyPositionTable from '@/components/Production/ProductionTaskFamilyPositionTable.vue';
import ModalSplitProductionTaskOperation from '@/components/Production/ModalSplitProductionTaskOperation.vue';
import type { IOperationAssignmentRow } from '@/components/Production/interface/operation-assignment-split';
import useCalendar from '@/extensions/use-calendar';
import { IGetOperarationListResponse } from '@/stores/interfaces/production-task';
import { useProductionTaskStore } from '@/stores/production-task';
import { usePermissionsStore } from '@/stores/permissions';
import { useProductionTaskDisplayNumberStore } from '@/stores/production-task-display-number';
import { useUsersStore } from '@/stores/users';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import TemplateRightModal from '@/UI/Modal/TemplateRightModal.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { getProductionTaskSubtaskNumber } from '@/utils/production-task';
import { PARALLEL_ASSIGNMENTS_ENABLED } from '@/utils/production-task-parallel-assignments';
import { PRODUCTION_TASKS_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import { getTimeFromMinute } from '@/utils/time';
import CustomerOrderTable from '@/views/Production/ProductionTask/CustomerOrderTable.vue';
import {
  IModalProductionTaskOneEmit,
  IModalProductionTaskOneNewProps,
  IProductionTaskConsumerOrder
} from '@/views/Production/ProductionTask/interfaces/production-task';
import TaskByUsersTable from '@/views/Production/ProductionTask/TaskByUsersTable.vue';
import type { ITaskByUser } from '@/views/Production/ProductionTask/interfaces/task-by-users-table';
import { isClientError } from '@pksep/reqi';
import {
  DateMethods,
  ModelProductionOperationPos,
  ProductionTaskDecompositionPositionZodType,
  ProductionTaskWorkingPositionZodType,
  ProductionTaskWithSubtasksZodType,
  SplitProductionTaskDtoZodType,
  CreateProductionTaskCardExcelExportSchema,
  ExcelExportReportType,
  ProductionTaskCardExcelColumnDefinitions,
  getProductionTaskCardPositions,
  getProductionTaskCardOperations,
  EntityTypes,
  StockOrderType
} from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  onUnmounted,
  reactive,
  ref,
  watch
} from 'vue';

const ModalPTSort = defineAsyncComponent(
  () => import('@/views/Production/ProductionTask/ModalPTSort.vue')
);

defineOptions({
  name: 'ModalOneProductionTaskNew'
});

const productionTaskStore = useProductionTaskStore();
const permissionsStore = usePermissionsStore();
const productionTaskDisplayNumberStore = useProductionTaskDisplayNumberStore();
const userStore = useUsersStore();
const { getTableItem } = useTableProductionTaskModal();
const { date, handleChange: handleChagneDate } = useCalendar();
const dateMethods = new DateMethods();

const parallelAssignmentsEnabled = PARALLEL_ASSIGNMENTS_ENABLED;
const selectedOperationSplitPositionId = ref<number | null>(null);
const isSplitting = ref(false);
const {
  fetchProductionTaskById,
  fetchSplitProductionTask,
  fetchUpdateProductionTaskPositions
} = useProductionTask();

const props = withDefaults(defineProps<IModalProductionTaskOneNewProps>(), {
  dataTestid: 'ModalOneProductionTask'
});
const emit = defineEmits<IModalProductionTaskOneEmit>();
const selectedExcelColumns = ref(new Set<string>());

/** Возвращает одинаковый набор Excel-колонок для корневого и разделённого ПЗ. */
const excelColumnDefinitions = computed(
  () => ProductionTaskCardExcelColumnDefinitions
);

/** Не допускает расхождения сохранённых данных Excel и несохранённой формы. */
const excelDisabledReason = computed(() => {
  if (state.loader || !state.task || state.task.id !== props.id)
    return 'Сначала загрузите производственное задание';
  if (getHasUnsavedChanges()) return 'Сохраните изменения ПЗ перед экспортом';
  return '';
});

/** В очередь передаются только ID сохранённого задания и ключи серверных колонок. */
const createExcelRequest = (columns: string[]) =>
  CreateProductionTaskCardExcelExportSchema.parse({
    reportType: ExcelExportReportType.productionTaskCard,
    columns,
    filters: { productionTaskId: props.id }
  });

const state = reactive<{
  loader: boolean;
  task: ProductionTaskWithSubtasksZodType | null;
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
  users: ITaskByUser[];
  selectedDeleteOperation: ModelProductionOperationPos | null;
  selectedDeleteTask: ProductionTaskWithSubtasksZodType | null;
  selectedDeletePosition: ProductionTaskWorkingPositionZodType | null;
  isShowCloseConfirmModal: boolean;
  isShowSaveConfirmModal: boolean;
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
    return state.task.children?.length
      ? `${state.task.id}.0`
      : String(state.task.id);
  }

  return `${parentProductionTaskId}.${getProductionTaskSubtaskNumber(state.task) ?? 1}`;
});

/** Определяет самостоятельный сценарий разделения без показа основной модалки ПЗ. */
const isDecompositionOnlyScenario = computed(
  (): boolean =>
    Boolean(props.decompositionOnly || props.operationSplitOnly) &&
    props.initialSplitEntityId != null
);

/** Разрешает загружать и показывать подробную информацию о ПЗ текущей роли. */
const canViewProductionTask = computed((): boolean =>
  permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION)
);

const resolvedParents = useProductionTaskParentHighlight(
  () => (props.parentHighlightEntities ? null : props.parentHighlightSource),
  () => props.id,
  () => Boolean(props.open && canViewProductionTask.value)
);

/** Дерево потребности уже знает выбранного родителя, поэтому повторный поиск не нужен. */
const highlightedParents = computed<readonly IProductionTaskHighlightEntity[]>(
  () => {
    return props.parentHighlightEntities || resolvedParents.value;
  }
);

/** Определяет видимость ПЗ после проверки автоматической декомпозиции. */
const isProductionTaskModalOpen = computed((): boolean => {
  // Программное открытие не должно обходить ограничения кнопок и ссылок.
  if (!canViewProductionTask.value) return false;

  // Обычное открытие ПЗ не требует предварительной проверки сущности.
  if (props.initialSplitEntityId == null) return props.open;

  // Во внешней модалке оставляем видимым только мастер разделения.
  if (isDecompositionOnlyScenario.value) return false;

  // На страницах исполнителя модалка появится только для доступного разделения.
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
 * Показывает добавленные позиции после фактического сохранения фоновой очередью.
 */
const unmountAddPosition = async (positionIds: number[]): Promise<void> => {
  const taskId = props.id;
  const draft = state.task;
  if (!taskId || !props.open || !draft) return;

  let refreshedTask = draft;

  // Перечитывание состава не должно сбрасывать несохранённые поля основной карточки.
  const draftDescription = draft.description;
  const descriptionChanged =
    (draftDescription || '') !== state.initialTaskState.description;
  const draftDate = date.value;
  const dateChanged =
    (draftDate ? dateMethods.formatToPostgresTimeFromat(draftDate) : null) !==
    state.initialTaskState.dueDate;
  const pendingPositionIds = { ...state.pendingPositionIds };
  const positionDrafts = draft.production_operation_pos.map(position => {
    const initial =
      state.initialOperationPositionState[getEntityIdByOperationPos(position)];

    return {
      id: position.id,
      quantity:
        initial && Number(position.quantity) !== initial.quantity
          ? position.quantity
          : undefined,
      idx: initial && position.idx !== initial.idx ? position.idx : undefined
    };
  });
  state.loader = true;

  try {
    const task = await waitForProductionTaskPositionUpdates([], positionIds);
    if (!props.open || props.id !== taskId || state.task !== draft) return;

    if (!task) {
      showMessage(
        '',
        'Добавление позиций ещё не подтверждено сервером. Обновите карточку ПЗ позднее.',
        'w'
      );
      return;
    }

    // Исходные значения берём из сохранённого ответа, затем возвращаем только локальные правки.
    state.task = task;
    refreshedTask = state.task;
    setDate();
    setInitialTaskState();
    setInitialOperationPositionState();
    setInitialOperationEntityOrder();
    if (descriptionChanged) task.description = draftDescription;
    if (dateChanged) date.value = draftDate;

    const draftById = new Map(
      positionDrafts.map(position => [position.id, position])
    );
    for (const position of task.production_operation_pos) {
      const positionDraft = draftById.get(position.id);
      if (positionDraft?.quantity !== undefined)
        position.quantity = positionDraft.quantity;
      if (positionDraft?.idx !== undefined) position.idx = positionDraft.idx;
    }
    task.production_operation_pos.sort((left, right) => left.idx - right.idx);
    const positionByEntityId = new Map(
      task.production_operation_pos.map(position => [
        getEntityIdByOperationPos(position),
        position
      ])
    );
    // Таблицы берут количество и порядок из workingPosition, сохранение — из production_operation_pos.
    for (const item of task.workingPosition) {
      const position = positionByEntityId.get(item.id);
      if (!position) continue;

      item.myQuantity = Number(position.quantity);
      item.idx = position.idx;
    }
    state.pendingPositionIds = pendingPositionIds;

    // Те же построители обновляют сущности, операции, исполнителей и заказы основной карточки.
    setItems();
    setCurrentTaskData();
    // Ограничения редактирования считают остаток от сохранённого количества, а не от черновика.
    for (const item of state.items) {
      item.initialMyQuantity =
        state.initialOperationPositionState[item.id]?.quantity ??
        item.initialMyQuantity;
    }
    for (const item of state.familyItems) {
      item.initialMyQuantity =
        state.initialOperationPositionState[item.entityPositionId]?.quantity ??
        item.initialMyQuantity;
    }
    setUsers();
    setTypeOperation();
    setOrders();
    showMessage('', 'Позиции добавлены в ПЗ', 's');
  } catch {
    if (!props.open || props.id !== taskId || state.task !== refreshedTask)
      return;

    showMessage(
      '',
      'Не удалось проверить добавление позиций. Обновите карточку ПЗ перед повторным добавлением.',
      'w'
    );
  } finally {
    if (props.open && props.id === taskId && state.task === refreshedTask) {
      state.loader = false;
      emit('unmount-updated');
    }
  }
};

/** Перечитывает карточку и связанные таблицы после разделения операции. */
const handleOperationAssignmentsUpdated = async (): Promise<void> => {
  // Закрываем форму до перечитывания карточки, чтобы не отправить прежние данные повторно.
  selectedOperationSplitPositionId.value = null;

  // Самостоятельная форма обновляет страницу через её штатный обработчик.
  if (props.operationSplitOnly) {
    emit('unmount-updated');
    return;
  }

  const taskId = props.id;
  if (!taskId || !props.open) return;

  state.loader = true;

  try {
    // Канонический API сообщает об ошибке GET, не подменяя её пустым ПЗ.
    const task = await fetchProductionTaskById(taskId);
    if (!props.open || props.id !== taskId) return;

    if (!task) throw new Error('ПЗ отсутствует в ответе сервера');

    // Штатная инициализация обновляет строки, сотрудников и исходные значения формы.
    await init(task);
  } catch (error) {
    if (!props.open || props.id !== taskId) return;

    showMessage(
      '',
      'Операция разделена, но данные ПЗ не удалось обновить. Откройте карточку повторно.',
      'w'
    );
  } finally {
    if (props.id === taskId) state.loader = false;

    // Список ПЗ перечитывается и при ошибке локального обновления уже сохранённой операции.
    emit('unmount-updated');
  }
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
    transferableQuantity: Math.max(0, Number(currentItem.myQuantity) - 1)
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

  // Пересчитываем только соответствующий агрегат, не затрагивая количества разделённых ПЗ.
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
 * Выбирает удаляемую позицию в конкретном родительском или разделённом ПЗ.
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
 * Ожидает сохранения изменений и появления добавленных позиций фоновой очередью.
 * @param operationPositionIds Идентификаторы отправленных на обновление позиций.
 * @param addedPositionIds Идентификаторы добавляемых сборок или металлообработок.
 */
const waitForProductionTaskPositionUpdates = async (
  operationPositionIds: number[],
  addedPositionIds: number[] = []
): Promise<ProductionTaskWithSubtasksZodType | undefined> => {
  // Без текущего ПЗ или отправленных позиций ожидать серверные изменения не нужно.
  if (!state.task || (!operationPositionIds.length && !addedPositionIds.length))
    return;

  const taskId = props.id;
  const workingType = state.task.working_type;
  const initialTask = state.task;

  // Set исключает повторную проверку позиции, изменённой одновременно по количеству и порядку.
  const operationPositionIdSet = new Set(operationPositionIds);

  // Фиксируем значения, которые уже отправлены в BullMQ существующим endpoint.
  const expectedPositionById = new Map<
    number,
    { quantity: number; idx: number }
  >(
    state.task.production_operation_pos
      .filter(position => operationPositionIdSet.has(position.id))
      .map((position): [number, { quantity: number; idx: number }] => [
        position.id,
        {
          quantity: Number(position.quantity),
          idx: position.idx
        }
      ])
  );

  // Если отправленные позиции исчезли из локальной модели, сравнивать нечего.
  if (expectedPositionById.size === 0 && !addedPositionIds.length) return;

  // Интервалы покрывают обычный запуск очереди и одну задержанную повторную попытку.
  const retryDelaysMs = [100, 200, 400, 800, 1600, 3200, 5000, 5000];

  for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
    // Закрытая карточка или другое ПЗ не должны получать результат прежнего ожидания.
    if (!props.open || props.id !== taskId || state.task !== initialTask)
      return;

    // Один семейный GET проверяет сразу все отправленные позиции без N+1.
    const productionTaskFamily = await fetchProductionTaskById(taskId);
    if (!props.open || props.id !== taskId || state.task !== initialTask)
      return;
    const actualPositionById = new Map<
      number,
      { quantity: number; idx: number }
    >(
      (productionTaskFamily?.production_operation_pos || []).map(
        (position): [number, { quantity: number; idx: number }] => [
          position.id,
          { quantity: Number(position.quantity), idx: position.idx }
        ]
      )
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

    // Проверяем оба состава: одной связи сущности с ПЗ недостаточно для отображения операций.
    const actualAddedPositionIds = new Set(
      (productionTaskFamily?.production_operation_pos || [])
        .filter(position => position.type === workingType)
        .map(getEntityIdByOperationPos)
    );
    const workingPositionIds = new Set(
      (productionTaskFamily?.workingPosition || []).map(position => position.id)
    );
    const isAdditionCompleted = addedPositionIds.every(
      id => actualAddedPositionIds.has(id) && workingPositionIds.has(id)
    );

    if (productionTaskFamily && isUpdateCompleted && isAdditionCompleted)
      return productionTaskFamily;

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
  const isLastPosition = state.selectedDeleteTask.workingPosition.length === 1;

  // Ответ приходит только после атомарного архивирования и возврата остатка родителю.
  await productionTaskStore.deleteProductionTaskPositions(deletedOperationId);

  // Закрываем подтверждение и очищаем выбранные ссылочные данные.
  state.isShowConfirmModal = false;
  state.selectedDeleteOperation = null;
  state.selectedDeletePosition = null;
  state.selectedDeleteTask = null;

  if (isLastPosition) {
    // Пустое ПЗ уже архивировано сервером, поэтому закрываем его модалку.
    emit('unmont-delete-last-position');
    emit('unmount-close');
  } else {
    // Для непустого ПЗ одного GET достаточно, так как серверная транзакция завершена.
    await init();
  }

  // Родительские таблицы перечитывают агрегаты одним пакетным обновлением.
  emit('unmount-updated');
  showMessage('', 'Позиция удалена', 's');
};

/**
 * Открывает модалку создания производтсвенной задачи
 */
const handleOpenNewProduction = (): void => {
  // Разделённое ПЗ не может получать дополнительные позиции.
  if (state.task?.parent_production_task_id != null) return;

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
  state.typeOperations = state.task
    ? getProductionTaskCardOperations(state.task)
    : [];
};

/** Формирует по одной строке заказа для каждой сущности со связанным shipment. */
const setOrders = (): void => {
  if (!state.task) return;

  // Повторы shipment сохраняются: в макете строка относится к сущности ПЗ.
  state.orders = state.task.workingPosition.flatMap(position => {
    const shipment = position.shipment;
    const shipmentId = shipment?.id || position.shipment_id;

    return shipment && shipmentId
      ? [
          {
            id: shipmentId,
            name: shipment.number_order,
            dateShipment: getLocalDate(shipment.date_shipments, '-')
          }
        ]
      : [];
  });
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
 * @param task - родительское или разделённое ПЗ
 * @returns строки с фактическими количествами конкретного ПЗ
 */
const getTaskItems = (
  task: ProductionTaskWithSubtasksZodType
): IProductionTaskPosition[] =>
  getProductionTaskCardPositions(task).map(({ item, position }) =>
    getTableItem(item, task.working_type, position)
  );

/** Собирает строки сущностей только открытого производственного задания. */
const setCurrentTaskData = (): void => {
  const task = state.task;
  if (!task) return;

  state.familyItems = getTaskItems(task).map(item => ({
    ...item,
    id: `production-task-${task.id}-${item.stockOrderType}-${item.id}`,
    entityPositionId: item.id,
    isQuantityEditable: task.parent_production_task_id == null,
    productionTaskId: task.id,
    parentProductionTaskId: task.parent_production_task_id ?? null,
    subtaskNumber: getProductionTaskSubtaskNumber(task),
    subtaskOrder: task.subtask_order ?? null,
    initialMyQuantity: item.myQuantity,
    ownTimeToProductionMyQuantity: getFormattedTimeToProductionMyQuantity(
      item.id,
      item.myQuantity
    ),
    transferableQuantity: item.hasParallelAssignments
      ? 0
      : Math.max(0, Number(item.myQuantity || 0) - 1),
    children: []
  }));
};

/**
 * Формирует позиции исходного ПЗ для штатного мастера создания.
 * @param selectedEntityId Сущность, из меню которой запущено разделение.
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
      const maxQuantity = Math.max(0, Number(operationPos.quantity || 0) - 1);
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
      // Используем дефицит таблицы потребности, рассчитанный сервером для позиции.
      const shipmentDeficit = Number(workingPosition?.shipmentDeficit ?? 0);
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
 * Открывает штатный мастер создания ПЗ в режиме разделения.
 * @param entityId - Идентификатор переносимой производственной сущности.
 * @returns Признак успешного открытия мастера разделения.
 */
const handleOpenSplit = (entityId: number): boolean => {
  // Без загруженного ПЗ проверять доступный остаток нельзя.
  if (!state.task) return false;

  const selectedPosition = state.task.production_operation_pos.find(
    position =>
      Number(
        position.type === StockOrderType.ass
          ? position.ass_id
          : position.metall_id
      ) === entityId
  );

  if (
    selectedPosition?.operation_positions?.some(
      operation =>
        'assignments' in operation &&
        Array.isArray(operation.assignments) &&
        operation.assignments.length > 0
    )
  ) {
    showMessage(
      '',
      'Позицию с разделёнными операциями нельзя разделить между ПЗ',
      'w'
    );
    return false;
  }

  if (getHasUnsavedChanges()) {
    showMessage('', 'Сначала сохраните изменения ПЗ', 'w');
    return false;
  }

  state.decompositionPositions = buildDecompositionPositions(entityId);

  if (!state.decompositionPositions.some(position => position.isSelected)) {
    showMessage('', 'Нет доступного количества для разделения', 'w');
    state.decompositionPositions = [];
    return false;
  }

  state.isShowSplitModal = true;

  return true;
};

/** Открывает разделение одной операции выбранной сущности текущего ПЗ. */
const handleOpenOperationSplit = (
  entityId: number,
  productionTaskId: number
): void => {
  if (
    !parallelAssignmentsEnabled ||
    state.loader ||
    state.task?.id !== productionTaskId
  )
    return;

  if (getHasUnsavedChanges()) {
    showMessage('', 'Сначала сохраните изменения ПЗ', 'w');
    return;
  }

  // Сопоставляем производственную сущность с позицией именно открытого ПЗ.
  const position = state.task.production_operation_pos.find(
    item =>
      !item.ban &&
      (item.type === StockOrderType.ass ? item.ass_id : item.metall_id) ===
        entityId
  );

  const operations: IOperationAssignmentRow['operation'][] =
    position?.operation_positions || [];

  if (
    !operations.some(
      operation =>
        !operation.ban &&
        (operation.is_relevance ||
          (operation.assignments?.filter(assignment => !assignment.ban)
            .length || 0) > 1)
    )
  ) {
    showMessage('', 'Нет активных операций для разделения', 'w');
    return;
  }

  selectedOperationSplitPositionId.value = position.id;
};

/** Переводит форму ПП в существующий мастер создания под-ПЗ после проверки остатка. */
const handleSplitTaskFromOperation = (): void => {
  const position = state.task?.production_operation_pos.find(
    item => item.id === selectedOperationSplitPositionId.value
  );
  if (!props.allowTaskSplitFromOperation || !position) return;

  const entityId =
    position.type === StockOrderType.ass ? position.ass_id : position.metall_id;
  // Не закрываем форму операции, если штатные ограничения запрещают разделение ПЗ.
  if (entityId && handleOpenSplit(entityId))
    selectedOperationSplitPositionId.value = null;
};

/** Закрывает также служебную карточку при разделении со страницы исполнителя. */
const handleCloseOperationSplit = (): void => {
  // ModalRight повторяет close при размонтировании: переход к мастеру уже очистил позицию.
  if (selectedOperationSplitPositionId.value === null) return;

  selectedOperationSplitPositionId.value = null;

  if (props.operationSplitOnly) unmountClose();
};

/** Закрывает окно разделения и очищает выбранные позиции. */
const closeSplitModal = (): void => {
  state.isShowSplitModal = false;
  state.decompositionPositions = [];
};

/** Закрывает самостоятельный сценарий разделения вместе со скрытой служебной модалкой ПЗ. */
const handleCloseSplitModal = (): void => {
  closeSplitModal();

  if (isDecompositionOnlyScenario.value) unmountClose();
};

/**
 * Создаёт разделённое ПЗ по результату штатного мастера и обновляет семью.
 * @param result Позиции, количества и назначения операций.
 */
const submitSplitProductionTask = async (
  result: SplitProductionTaskDtoZodType
): Promise<void> => {
  // Синхронная блокировка закрывает повторные события даже до обновления props мастера.
  if (!state.task || isSplitting.value) return;

  if (result.positions.length !== 1) {
    showMessage('', 'За один раз можно разделить только одну сущность ПЗ', 'w');
    return;
  }

  isSplitting.value = true;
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

    // Закрываем мастер после успешного создания разделённого ПЗ.
    closeSplitModal();

    // Повторно получаем семейство ПЗ для обновления данных основной модалки.
    await init();

    // Уведомляем страницу-источник, чтобы она обновила свои таблицы и workload.
    emit('unmount-decomposed');
    emit('unmount-updated');

    // В самостоятельном сценарии основная модалка ПЗ скрыта и больше не нужна.
    if (isDecompositionOnlyScenario.value) unmountClose();

    // Подтверждаем пользователю успешное завершение разделения.
    showMessage('', 'ПЗ разделено', 's');
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    isSplitting.value = false;
    state.loader = false;
  }
};

/** Удаляет позицию только из открытого производственного задания. */
const handleFamilyDelete = (
  entityId: number,
  productionTaskId: number
): void => {
  if (!state.task || productionTaskId !== state.task.id) return;
  unmountDeletePosition(entityId, state.task);
};

/** Формирует сотрудников и их операции из сохранённых долей открытого ПЗ. */
const setUsers = (): void => {
  state.users = state.task
    ? getProductionTaskUserPositions(state.task, users.value)
    : [];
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

    const draft = state.task;
    const taskId = props.id;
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
    const savedTask = await waitForProductionTaskPositionUpdates(
      Array.from(updatedOperationPositionIds)
    );

    // Ответ прежнего сохранения не должен изменять закрытую или новую карточку.
    if (!props.open || props.id !== taskId || state.task !== draft)
      return false;

    // Принятие в очередь не подтверждает сохранение quantity и idx в БД.
    if (updatedOperationPositionIds.size && !savedTask) {
      showMessage(
        '',
        'Сохранение позиций ещё не подтверждено сервером. Введённые изменения оставлены в карточке. Проверьте данные позднее.',
        'w'
      );

      return false;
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

/** Применяет сохранённое ПЗ либо загружает карточку при её обычном открытии. */
const init = async (
  loadedTask?: ProductionTaskWithSubtasksZodType
): Promise<void> => {
  if (!props.id) return;

  state.loader = true;
  const promises = [];

  if (loadedTask) state.task = loadedTask;
  else promises.push(getProductionTaskFunc());
  promises.push(userStore.getAllUsers({ light: true, checkedCache: false }));

  await Promise.all(promises);

  if (!state.task) {
    unmountClose();
    showMessage('', 'Отсутствуют производственные задания', 'e');
    return;
  }

  setDate();
  setItems();
  setCurrentTaskData();
  productionTaskDisplayNumberStore.ensureDisplayNumber(state.task.id);
  setInitialTaskState();
  setInitialOperationPositionState();
  setInitialOperationEntityOrder();
  setUsers();
  setTypeOperation();
  setOrders();

  if (
    !state.isInitialSplitOpened &&
    props.initialSplitEntityId !== null &&
    props.initialSplitEntityId !== undefined
  ) {
    // Блокируем повторное автооткрытие после внутреннего обновления данных модалки.
    state.isInitialSplitOpened = true;

    // Проверяем остаток до визуального открытия основной модалки ПЗ.
    let isSplitOpened: boolean;

    if (props.operationSplitOnly) {
      // Карточка полностью загружена; открываем ту же форму, что и в меню ПЗ.
      state.loader = false;
      handleOpenOperationSplit(props.initialSplitEntityId, state.task.id);
      isSplitOpened = selectedOperationSplitPositionId.value !== null;
    } else {
      isSplitOpened = handleOpenSplit(props.initialSplitEntityId);
    }

    // При недоступном разделении оставляем модалку невидимой и закрываем сценарий.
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
  selectedOperationSplitPositionId.value = null;
  selectedExcelColumns.value = new Set();
  state.isShowCreateProductionModal = false;
  state.task = null;
  state.typeOperations = [];
  state.orders = [];
  state.users = [];
  state.items = [];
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
  [() => props.open, canViewProductionTask],
  ([isOpen, canView]) => {
    if (isOpen && !canView) {
      reset();
      emit('unmount-close');
      return;
    }

    if (isOpen) {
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

const { startThisTour } = useTour('modal-one-production-task-new-tour', () =>
  getModalOneProductionTaskNewTour(state.task?.working_type)
);
</script>

<style scoped>
.modal-one-product-task__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal-one-product-task__title {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-weight: 700;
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
  width: 400px;
  min-width: 0;
  flex: 0 0 400px;
}
.modal-one-product-task__block_customer {
  width: 500px;
  min-width: 0;
  flex: 0 0 500px;
}

.modal-one-product-task__block-title {
  color: var(--text-primary);
  font-size: 18px;
}

.modal-one-product-task__accordion_operations {
  min-width: 0;
  flex: 1 1 420px;
}

.modal-one-product-task__row_operations {
  flex-wrap: wrap;
}

.modal-one-product-task__accordion_workers {
  width: 820px;
  min-width: 0;
  max-width: 100%;
  flex: 0 1 820px;
}

.modal-one-product-task__cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px 10px;
  flex-wrap: wrap;
}

.modal-one-product-task__buttons {
  display: flex;
  gap: 10px;
}

.modal-one-product-task__card {
  height: 75px;
  text-align: center;
}

button.modal-one-product-task__button {
  gap: 10px;
  align-self: stretch;
}

:deep(button.modal-one-product-task__button span) {
  display: flex;
}

:deep(.modal-one-product-task__add-position-tooltip) {
  word-break: normal;
  overflow-wrap: normal;
  hyphens: none;
}
</style>
