<template>
  <div
    class="operation-path-tasks"
    data-tour-id="OperationPathTasks-Selection"
    :aria-busy="isLoading"
  >
    <YTable
      ref="dragTable"
      class="operation-path-tasks__table production-queue-drag-enabled"
      data-testid="OperationPathTasks-Table"
      :is-show-horizontal-scroll="false"
    >
      <template #colspan>
        <col style="width: 24px" />
        <col style="width: 26px" />
        <col style="width: 26px" />
        <col />
        <col style="width: 90px" />
        <col style="width: 90px" />
        <col style="width: 80px" />
        <col style="width: 80px" />
      </template>
      <template #head>
        <YHeadTableRow>
          <YTableTh data-tour-id="OperationPathTasks-Checkbox" />
          <YTableTh data-tour-id="OperationPathTasks-Drag" />
          <YTableTh data-tour-id="OperationPathTasks-Popover" />
          <YTableTh data-tour-id="OperationPathTasks-OrderNumber"
            >№ заказа</YTableTh
          >
          <YTableTh data-tour-id="OperationPathTasks-CreationDate"
            >Дата создания</YTableTh
          >
          <YTableTh data-tour-id="OperationPathTasks-RequiredReadyTime"
            >Требуемое время готовности</YTableTh
          >
          <YTableTh data-tour-id="OperationPathTasks-OrderedQuantity"
            >Кол-во на заказ</YTableTh
          >
          <YTableTh data-tour-id="OperationPathTasks-Status">Статус</YTableTh>
        </YHeadTableRow>
      </template>
      <template #body-group>
        <tbody>
          <YTableRow
            class="operation-path-tasks__group-row"
            data-tour-id="OperationPathTasks-ProductionTasks"
          >
            <YTableTd colspan="8">Производственные задания</YTableTd>
          </YTableRow>
          <YTableRow v-if="state.error && !isLoading">
            <YTableTd class="center" colspan="8">
              <YButton
                data-tour-id="OperationPathTasks-Retry"
                size="little"
                type="outline"
                @click="loadTasks"
              >
                Повторить загрузку ПЗ
              </YButton>
            </YTableTd>
          </YTableRow>
          <OperationPathOrdersSkeleton
            v-if="isLoading"
            :count="skeletonTaskCount"
          />
        </tbody>
        <Draggable
          v-if="!isLoading"
          v-bind="productionQueueDragOptions"
          handle=".drag-handle_active"
          item-key="id"
          tag="tbody"
          :disabled="isLoading"
          :group="productionQueueDragGroup"
          :model-value="state.tasks"
          :move="canMoveTaskRow"
          @change="handleTaskRowOrderChange"
          @end="stopQueueDrag"
          @start="startQueueDrag"
          @unchoose="stopQueueDrag"
        >
          <template #item="{ element: task }">
            <YTableRow
              class="operation-path-tasks__task-row"
              :class="{ 'selected-tr': task.id === productionTaskId }"
              :data-testid="`OperationPathTasks-Task-${task.id}`"
              @click="emit('unmount-select', task)"
            >
              <YTableTd class="operation-path-tasks__control" @click.stop>
                <YCheckbox
                  size="small"
                  :aria-label="`Выбрать ПЗ ${task.id}`"
                  :model-value="task.id === productionTaskId"
                  @click.prevent="emit('unmount-select', task)"
                />
              </YTableTd>
              <YTableTd
                class="operation-path-tasks__control operation-path-tasks__drag"
                :class="{
                  'drag-handle_active': !task.ban && !state.reordering
                }"
                @click.stop
              >
                <YIcon
                  v-if="!task.ban"
                  color="var(--text-light-color)"
                  name="move"
                />
              </YTableTd>
              <YTableTd
                class="operation-path-tasks__control"
                @click.stop="
                  state.menuId = state.menuId === task.id ? null : task.id
                "
              >
                <YPopover
                  v-if="!task.parent_production_task_id"
                  tooltip="Разделить ПЗ"
                  :is-show="state.menuId === task.id"
                  :options="[
                    {
                      value: 'Разделить ПЗ',
                      disabled:
                        !task.entityPositionId ||
                        task.transferableQuantity <= 0,
                      disabledReason:
                        'Нет доступного количества для разделения',
                      function: () => openTask(task, true)
                    }
                  ]"
                  @close="state.menuId = null"
                />
              </YTableTd>
              <YTableTd>
                <button
                  class="operation-path-tasks__number link"
                  type="button"
                  :aria-label="`Открыть ПЗ ${task.id}`"
                  @click.stop="openTask(task)"
                >
                  <ProductionTaskNumber :production-task-id="task.id" />
                </button>
              </YTableTd>
              <YTableTd>{{ getLocalDate(task.due_data) }}</YTableTd>
              <YTableTd>{{
                getLocalDateAndTime(
                  task.last_operation_plan_ready_time || undefined,
                  true
                )
              }}</YTableTd>
              <YTableTd>{{ task.quantity }}</YTableTd>
              <YTableTd
                ><span
                  class="operation-path-tasks__status"
                  :class="
                    task.isReady
                      ? 'operation-path-tasks__status--ready'
                      : 'operation-path-tasks__status--not-ready'
                  "
                  >{{ task.isReady ? 'Готово' : 'Не готово' }}</span
                ></YTableTd
              >
            </YTableRow>
          </template>
        </Draggable>
        <OperationPathOrders
          ref="orders"
          :entity-id="entityId"
          :entity-type="entityType"
          :loading="isLoading"
          :production-task-id="productionTaskId"
          @unmount-refresh="refreshTasks"
          @unmount-select-stock="emit('unmount-select', null)"
        />
      </template>
    </YTable>
    <component
      :is="taskModalComponent"
      v-if="state.modalId && taskModalComponent"
      :id="state.modalId"
      decomposition-only
      :initial-split-entity-id="state.splitEntityId"
      :open="taskModalOpen"
      @unmount-close="closeTask"
      @unmount-updated="refreshTasks"
    />
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  reactive,
  ref,
  useTemplateRef,
  shallowRef,
  watch
} from 'vue';
import type { Component } from 'vue';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';
import type { IResourceQueueOrderChange } from '@/components/ProductionTask/interface/resource-production-queue';
import type {
  IProductionQueueDragGroup,
  IProductionQueueDragMoveEvent
} from '@/components/ProductionTask/interface/production-queue-drag';
import { Table } from '@pksep/yui';
import Draggable from 'vuedraggable';
import useProductionTask from '@/api/production-task';
import { waitForProductionRecalculation } from '@/api/production-recalculation';
import type { IProductionTaskByEntity } from '@/api/interface/production-task-by-entity.interface';
import type {
  IOperationPathTasksEmit,
  IOperationPathTasksProps,
  IOperationPathTasksState
} from './interface/operation-path-tasks';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import OperationPathOrders from './OperationPathOrders.vue';
import OperationPathOrdersSkeleton from './OperationPathOrdersSkeleton.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { PRODUCTION_TASKS_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import { isAbortError, showMessage } from '@/utils';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { isClientError } from '@pksep/reqi';

const props = defineProps<IOperationPathTasksProps>();
const emit = defineEmits<IOperationPathTasksEmit>();
const permissions = usePermissionsStore();
const orders = ref<InstanceType<typeof OperationPathOrders> | null>(null);
const taskModalComponent = shallowRef<Component | null>(null);
const taskModalOpen = ref(false);
const skeletonTaskCount = ref(2);
const { fetchProductionTasksByEntity, fetchReorderProductionTasks } =
  useProductionTask();
const state = reactive<IOperationPathTasksState>({
  tasks: [],
  loading: false,
  error: false,
  reordering: false,
  draggedId: null,
  menuId: null,
  modalId: null,
  splitEntityId: null,
  requestVersion: 0
});
let reorderController: AbortController | null = null;
let loadController: AbortController | null = null;
let taskModalRequestVersion = 0;

/** Загружает тот же список ПЗ, что используется в «Списке заказов». */
const loadTasks = async (): Promise<void> => {
  // Права совпадают с существующей таблицей ПЗ.
  const version = ++state.requestVersion;
  loadController?.abort();
  loadController = null;
  if (!permissions.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION)) {
    state.loading = false;
    return;
  }
  const controller = new AbortController();
  loadController = controller;
  state.loading = true;
  state.error = false;

  try {
    // API возвращает срок последней операции для каждой пары сущность/ПЗ.
    const tasks = await fetchProductionTasksByEntity(
      { entityId: props.entityId, entityType: props.entityType },
      controller.signal
    );
    if (version !== state.requestVersion) return;

    // Родительское ПЗ без позиции текущей сущности не задаёт её количество.
    state.tasks = tasks.filter(task => task.productionOperationPosId !== null);
    const selected = state.tasks.find(
      task => task.id === props.productionTaskId
    );
    // Без конкретного ПЗ сохраняем общий контекст заказов склада при обновлениях.
    emit('unmount-select', selected || null);
  } catch (error) {
    if (version !== state.requestVersion || isAbortError(error)) return;
    state.error = true;
    if (isClientError(error)) showMessage('', error.message, 'e');
    else throw error;
  } finally {
    if (loadController === controller) loadController = null;
    if (version === state.requestVersion) state.loading = false;
  }
};

/** Открывает карточку или штатный мастер разделения выбранной позиции. */
const openTask = async (
  task: IProductionTaskByEntity,
  split = false
): Promise<void> => {
  // Повторяем ограничение остатка из существующего списка заказов.
  state.menuId = null;
  if (!permissions.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION)) return;
  if (split && (!task.entityPositionId || task.transferableQuantity <= 0))
    return;
  state.splitEntityId = split ? task.entityPositionId : null;
  state.modalId = task.id;
  const version = ++taskModalRequestVersion;
  const component = (
    await import('@/components/Production/ModalOneProductionTaskNew.vue')
  ).default;
  if (version !== taskModalRequestVersion) return;
  taskModalComponent.value = component;
  // YModal запускает выезд при смене open у уже смонтированной закрытой карточки.
  await nextTick();
  if (version === taskModalRequestVersion) taskModalOpen.value = true;
};

/** Отменяет позднее открытие карточки при закрытии пути или смене сущности. */
const closeTask = (): void => {
  taskModalRequestVersion += 1;
  taskModalOpen.value = false;
  state.modalId = null;
  taskModalComponent.value = null;
};

/** Перечитывает список и выбранное количество после серверного изменения ПЗ. */
const refreshTasks = async (): Promise<void> => {
  // Даты и количества обновляются из канонического API после мутации.
  const version = state.requestVersion + 1;
  await refresh();
  if (version === state.requestVersion && !state.error) emit('unmount-refresh');
};

/** Исключает архивные строки и повторный перенос во время сохранения. */
const canMoveTaskRow = (
  event: IProductionQueueDragMoveEvent<IProductionTaskByEntity>
): boolean => {
  // Сохраняем запрет архивных ПЗ и повторного сохранения очереди.
  return (
    !state.reordering &&
    !event.draggedContext.element.ban &&
    Boolean(event.relatedContext.element && !event.relatedContext.element.ban)
  );
};

/** Сохраняет перенос прежней командой с ожиданием пересчёта и обновления. */
const handleTaskRowOrderChange = async (
  change: IResourceQueueOrderChange<IProductionTaskByEntity>
): Promise<void> => {
  const target = state.tasks[change.moved.newIndex];

  if (!target) return;

  // Список не меняем до подтверждения серверного порядка.
  state.draggedId = change.moved.element.id;
  await reorderTask(target);
};

/** Сохраняет глобальную очередь тем же endpoint, что и список заказов. */
const reorderTask = async (target: IProductionTaskByEntity): Promise<void> => {
  const sourceIndex = state.tasks.findIndex(
    task => task.id === state.draggedId
  );
  const targetIndex = state.tasks.findIndex(task => task.id === target.id);
  const source = state.tasks[sourceIndex];
  // Архивные и совпавшие ПЗ перемещать нельзя.
  if (
    !source ||
    source.ban ||
    target.ban ||
    sourceIndex === targetIndex ||
    state.reordering
  )
    return;
  const controller = new AbortController();
  reorderController = controller;
  state.reordering = true;
  // Ответ старого запроса не должен перезаписать данные во время пересчёта.
  state.requestVersion += 1;
  loadController?.abort();
  state.loading = false;
  let prioritySaved = false;

  try {
    await fetchReorderProductionTasks({
      sourceProductionTaskId: source.id,
      targetProductionTaskId: target.id,
      placement: sourceIndex < targetIndex ? 'after' : 'before'
    });
    prioritySaved = true;
    controller.signal.throwIfAborted();
    // PUT подтверждает очередь: даты читаем только после фонового пересчёта.
    await waitForProductionRecalculation(controller.signal);
    controller.signal.throwIfAborted();
    await refreshTasks();
  } catch (error) {
    if (controller.signal.aborted || isAbortError(error)) return;
    if (prioritySaved) {
      showMessage(
        '',
        'Приоритет ПЗ сохранён, но обновить данные после пересчёта не удалось. Повторите обновление модалки.',
        'e'
      );
    } else if (isClientError(error)) showMessage('', error.message, 'e');
    else throw error;
  } finally {
    if (reorderController === controller) {
      reorderController = null;
      state.reordering = false;
      state.draggedId = null;
    }
  }
};

/** Отменяет ожидание, если пользователь ушёл к другой сущности или закрыл путь. */
const cancelReordering = (): void => {
  reorderController?.abort();
  reorderController = null;
  state.reordering = false;
  state.draggedId = null;
};

watch(
  () => [props.entityId, props.entityType],
  (): Promise<void> => {
    closeTask();
    cancelReordering();
    return loadTasks();
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  // Поздний ответ не должен менять контекст закрытого производственного пути.
  state.requestVersion += 1;
  loadController?.abort();
  closeTask();
  cancelReordering();
});

/** Показывает все разделы одним кадром после завершения самого медленного запроса. */
const isLoading = computed<boolean>(
  () => state.loading || state.reordering || Boolean(orders.value?.isLoading)
);

const dragTable = useTemplateRef<InstanceType<typeof Table>>('dragTable');

// Повторный рендер не меняет группу уже захваченной строки.
const productionQueueDragGroup: IProductionQueueDragGroup = {
  name: 'operation-path-tasks',
  pull: false,
  put: false
};

const { productionQueueDragOptions, startQueueDrag, stopQueueDrag } =
  useProductionQueueDrag(
    () => dragTable.value?.scrollWrapperRef?.slotRef,
    () => !isLoading.value
  );

watch(
  isLoading,
  (loading): void => {
    // Быстрый ответ ПЗ не меняет геометрию скелетона, пока ждём остальные разделы.
    if (loading) skeletonTaskCount.value = state.tasks.length || 2;
  },
  { immediate: true, flush: 'sync' }
);

/** Перечитывает ПЗ и фактическую готовность заказов после изменения пути. */
const refresh = async (): Promise<void> => {
  await Promise.all([loadTasks(), orders.value?.refresh()]);
};

defineExpose({ refresh, isLoading });
</script>

<style scoped>
.operation-path-tasks__table {
  max-height: calc(100dvh - 260px);
}

.operation-path-tasks {
  /* Штатный scroll-контейнер YTable скругляет рамку и содержимое вместе. */
  --operation-path-orders-height: 356px;
  position: relative;
  width: 100%;
}

.operation-path-tasks__table {
  height: var(--operation-path-orders-height);
  max-height: var(--operation-path-orders-height);
}

.operation-path-tasks__table :deep(.scroll-wrapper__slot) {
  box-sizing: border-box;
  /* Одинаковая высота до ответа API, после загрузки и при обновлениях. */
  height: var(--operation-path-orders-height);
  min-height: var(--operation-path-orders-height);
  max-height: var(--operation-path-orders-height);
}

/* YTable автоматически создаёт трек при переполнении даже при false в prop. */
.operation-path-tasks :deep(.scroll-wrapper__track_horizont) {
  display: none;
}

.operation-path-tasks :deep(thead) {
  position: sticky;
  top: 0;
  z-index: 3;
}

.operation-path-tasks :deep(td),
.operation-path-tasks :deep(th) {
  text-align: center;
  font-size: 14px;
  line-height: 17px;
  overflow-wrap: normal;
  hyphens: none;
}

.operation-path-tasks :deep(th) {
  height: 64px;
  padding: 0 4px;
}

.operation-path-tasks :deep(td) {
  height: 40px;
  padding: 0 4px;
}

.operation-path-tasks :deep(.table-row) {
  background: var(--table-surface);
}

.operation-path-tasks :deep(.table-row:hover) {
  background: var(--table-surface-hover);
}

/* У связанных заказов действия строки отключены; доступна только ссылка номера. */
.operation-path-tasks :deep(.operation-path-orders__row:hover) {
  background: var(--table-surface);
}

.operation-path-tasks :deep(.table-row.selected-tr),
.operation-path-tasks :deep(.table-row.selected-tr:hover) {
  background: var(--table-surface-pressed);
}

.operation-path-tasks :deep(.operation-path-tasks__group-row td) {
  height: 30px;
  color: var(--text-brand);
  font-weight: 700;
}

.operation-path-tasks :deep(.operation-path-tasks__status) {
  display: inline-block;
  padding: 2px 4px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.operation-path-tasks :deep(.operation-path-tasks__status--ready) {
  color: var(--status-success);
  background: var(--tag-green-bg);
}

.operation-path-tasks :deep(.operation-path-tasks__status--not-ready) {
  color: var(--status-error);
  background: var(--tag-redLight-bg);
}

.operation-path-tasks :deep(.operation-path-tasks__control) {
  padding: 0;
  vertical-align: middle;
}

.operation-path-tasks :deep(.operation-path-tasks__control > .icon-yui-kit) {
  display: block;
  margin: auto;
}

.operation-path-tasks :deep(.operation-path-tasks__control > .tooltip-yui-kit) {
  display: flex;
  width: fit-content;
  margin: auto;
}

.operation-path-tasks :deep(.operation-path-tasks__control .label-checkbox) {
  display: block;
  margin: auto;
}

.operation-path-tasks
  :deep(
    .operation-path-tasks__control .label-checkbox:not(:has(input:checked))
  ) {
  border-color: var(--border-table);
}

.operation-path-tasks
  :deep(.operation-path-tasks__control input:focus-visible) {
  outline: 2px solid var(--text-brand);
  outline-offset: 2px;
}

.operation-path-tasks__drag {
  cursor: grab;
}

.operation-path-tasks button {
  border: 0;
  background: transparent;
  font: inherit;
  cursor: pointer;
}

.operation-path-tasks__number {
  max-width: 100%;
  overflow-wrap: anywhere;
}
</style>
