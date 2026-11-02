<template>
  <div
    class="operation-path-tasks"
    data-tour-id="OperationPathTasks-Selection"
    :aria-busy="state.loading || state.reordering"
    :class="{
      'operation-path-tasks--busy': state.loading || state.reordering
    }"
  >
    <YTable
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
          <YTableTh data-tour-id="OperationPathTasks-OrderNumber">
            № заказа
          </YTableTh>
          <YTableTh data-tour-id="OperationPathTasks-CreationDate">
            Дата создания
          </YTableTh>
          <YTableTh data-tour-id="OperationPathTasks-RequiredReadyTime">
            Требуемое время готовности
          </YTableTh>
          <YTableTh data-tour-id="OperationPathTasks-OrderedQuantity">
            Кол-во на заказ
          </YTableTh>
          <YTableTh data-tour-id="OperationPathTasks-CompletedQuantity">
            Сделано<br />в ПЗ
          </YTableTh>
        </YHeadTableRow>
      </template>
      <template #body>
        <YTableRow
          class="operation-path-tasks__stock-row"
          :class="{ 'selected-tr': !productionTaskId }"
          @click="emit('unmount-select', null)"
        >
          <YTableTd class="operation-path-tasks__control" @click.stop>
            <YCheckbox
              aria-label="Выбрать ЗАКАЗАНО НА СКЛАД"
              size="small"
              :model-value="!productionTaskId"
              @change="emit('unmount-select', null)"
            />
          </YTableTd>
          <YTableTd colspan="7">
            <button
              class="operation-path-tasks__stock"
              data-testid="OperationPathTasks-Stock"
              data-tour-id="OperationPathTasks-Stock"
              type="button"
              :aria-pressed="!productionTaskId"
              @click="emit('unmount-select', null)"
            >
              Заказано на склад ({{ warehouseQuantity }})
            </button>
          </YTableTd>
        </YTableRow>
        <YTableRow v-if="state.error">
          <YTableTd class="center" colspan="8">
            <YButton size="little" type="outline" @click="loadTasks">
              Повторить загрузку ПЗ
            </YButton>
          </YTableTd>
        </YTableRow>
        <YTableRow
          v-for="task of state.tasks"
          :key="task.id"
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
              @change="emit('unmount-select', task)"
            />
          </YTableTd>
          <YTableTd
            class="operation-path-tasks__control operation-path-tasks__drag"
            :draggable="!task.ban && !state.reordering"
            @click.stop
            @dragend="state.draggedId = null"
            @dragover.prevent
            @dragstart="state.draggedId = task.id"
            @drop.prevent.stop="reorderTask(task)"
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
                    !task.entityPositionId || task.transferableQuantity <= 0,
                  disabledReason: 'Нет доступного количества для разделения',
                  function: () => openTask(task, true)
                }
              ]"
              @close="state.menuId = null"
            />
          </YTableTd>
          <YTableTd>
            <button
              class="operation-path-tasks__number"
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
          <YTableTd>{{ task.countCreated }}</YTableTd>
        </YTableRow>
      </template>
    </YTable>
    <!-- Скрытая таблица сохраняет высоту и прокрутку на время пересчёта. -->
    <div
      v-if="state.loading || state.reordering"
      aria-label="Загрузка производственных заданий"
      class="operation-path-tasks__loader"
      role="status"
    >
      <MiniLoader />
    </div>
    <ModalOneProductionTaskNew
      v-if="state.modalId"
      :id="state.modalId"
      decomposition-only
      :initial-split-entity-id="state.splitEntityId"
      :open="Boolean(state.modalId)"
      @unmount-close="state.modalId = null"
      @unmount-updated="refreshTasks"
    />
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  reactive,
  watch
} from 'vue';
import useProductionTask from '@/api/production-task';
import { waitForProductionRecalculation } from '@/api/production-recalculation';
import type { IProductionTaskByEntity } from '@/api/interface/production-task-by-entity.interface';
import type {
  IOperationPathTasksEmit,
  IOperationPathTasksProps,
  IOperationPathTasksState
} from './interface/operation-path-tasks';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import MiniLoader from '@/UI/MiniLoader.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { PRODUCTION_TASKS_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import { isAbortError, showMessage } from '@/utils';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { isClientError } from '@pksep/reqi';

const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);
const props = defineProps<IOperationPathTasksProps>();
const emit = defineEmits<IOperationPathTasksEmit>();
const permissions = usePermissionsStore();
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

/** Загружает тот же список ПЗ, что используется в «Списке заказов». */
const loadTasks = async (): Promise<void> => {
  // Права совпадают с существующей таблицей ПЗ; складская строка доступна всегда.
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
const openTask = (task: IProductionTaskByEntity, split = false): void => {
  // Повторяем ограничение остатка из существующего списка заказов.
  state.menuId = null;
  if (!permissions.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION)) return;
  if (split && (!task.entityPositionId || task.transferableQuantity <= 0))
    return;
  state.splitEntityId = split ? task.entityPositionId : null;
  state.modalId = task.id;
};

/** Перечитывает список и выбранное количество после серверного изменения ПЗ. */
const refreshTasks = async (): Promise<void> => {
  // Даты и количества обновляются из канонического API после мутации.
  const version = state.requestVersion + 1;
  await loadTasks();
  if (version === state.requestVersion && !state.error) emit('unmount-refresh');
};

/** Сохраняет глобальную очередь тем же endpoint, что и список заказов. */
const reorderTask = async (target: IProductionTaskByEntity): Promise<void> => {
  const sourceIndex = state.tasks.findIndex(
    task => task.id === state.draggedId
  );
  const targetIndex = state.tasks.findIndex(task => task.id === target.id);
  const source = state.tasks[sourceIndex];
  // Складскую строку, архивные и совпавшие ПЗ перемещать нельзя.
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
    cancelReordering();
    return loadTasks();
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  // Поздний ответ не должен менять контекст закрытого производственного пути.
  state.requestVersion += 1;
  loadController?.abort();
  cancelReordering();
});

/** Позволяет пути отличать ожидаемый ответ списка ПЗ от ошибки загрузки. */
const isLoading = computed<boolean>(() => state.loading);

defineExpose({ refresh: loadTasks, isLoading });
</script>

<style scoped>
.operation-path-tasks {
  position: relative;
  width: 610px;
  border-radius: 15px;
}

/* Не добавляем строку загрузки: геометрия таблицы остаётся прежней. */
.operation-path-tasks--busy :deep(.scroll-wrapper),
.operation-path-tasks--busy :deep(.scroll-wrapper *) {
  visibility: hidden;
}

.operation-path-tasks__loader {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.operation-path-tasks :deep(.scroll-wrapper__slot) {
  max-height: 296px;
  overflow-x: hidden;
  overflow-y: auto;
}

/* YTable автоматически создаёт трек при переполнении даже при false в prop. */
.operation-path-tasks :deep(.scroll-wrapper__track_horizont) {
  display: none;
}

.operation-path-tasks :deep(.scroll-wrapper) {
  position: relative;
}

.operation-path-tasks :deep(.scroll-wrapper__track_vertical) {
  position: absolute;
  top: 64px;
  right: 3px;
  bottom: 3px;
  z-index: 2;
  height: auto;
  margin: 0;
  opacity: 1;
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

.operation-path-tasks :deep(.table-row.selected-tr),
.operation-path-tasks :deep(.table-row.selected-tr:hover) {
  background: var(--table-surface-pressed);
}

.operation-path-tasks__stock-row :deep(td) {
  height: 30px;
}

.operation-path-tasks__stock-row {
  position: sticky;
  top: 64px;
  z-index: 1;
}

.operation-path-tasks :deep(.operation-path-tasks__control) {
  padding: 0;
  vertical-align: middle;
}

.operation-path-tasks__control :deep(.label-checkbox) {
  display: block;
  margin: auto;
}

.operation-path-tasks__control :deep(.label-checkbox:not(:has(input:checked))) {
  border-color: var(--border-table);
}

.operation-path-tasks__control :deep(input:focus-visible) {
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

.operation-path-tasks__stock {
  width: 100%;
  color: var(--text-brand);
  font-weight: 700 !important;
}

.operation-path-tasks__number {
  max-width: 100%;
  color: var(--text-primary);
  overflow-wrap: anywhere;
}

.operation-path-tasks__number:hover {
  color: var(--text-brand);
  text-decoration: underline;
}
</style>
