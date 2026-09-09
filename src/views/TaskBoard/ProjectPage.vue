<template>
  <BasePage data-testid="ProjectPage">
    <template #title>{{ projectTitle }}</template>

    <template #default>
      <div
        v-if="state.isInitialLoading"
        aria-label="Загрузка доски"
        class="project-page__initial-skeleton"
        data-testid="ProjectPage-InitialLoader"
        role="status"
      >
        <div aria-hidden="true" class="project-page__initial-filters">
          <YSkeleton class="project-page__initial-settings" />
          <YSkeleton class="project-page__initial-search" />
          <YSkeleton class="project-page__initial-filter" />
          <YSkeleton class="project-page__initial-project" />
        </div>
        <div class="project-page__initial-content">
          <div aria-hidden="true" class="project-page__initial-sidebar">
            <YSkeleton class="project-page__initial-add-board" />
            <YSkeleton
              v-for="index in 3"
              :key="index"
              class="project-page__board-skeleton"
            />
          </div>
          <div class="project-page__initial-columns">
            <BoardLoadingColumn
              v-for="index in 3"
              :key="index"
              class="project-page__initial-column"
            />
          </div>
        </div>
      </div>
      <TaskBoardFilters
        v-else
        v-model:assignee-ids="filterState.assigneeIds"
        v-model:priorities="filterState.priorities"
        v-model:project-id="filterState.projectId"
        v-model:search="filterState.search"
        v-model:show-subtasks="filterState.showSubtasks"
        v-model:tag-ids="filterState.tagIds"
        :can-edit-project="canEditCurrentProject"
        :project-options="projectOptions"
        :tags="projectTags"
        :users="taskUsersOptions"
        @open-project-settings="openProjectSettings"
        @project-change="changeProject"
      />

      <div
        v-if="!state.isInitialLoading"
        class="project-page"
        data-testid="ProjectPage-Main"
      >
        <!-- Правая панель (позже будет канбан) -->
        <div
          class="project-page__content-wrap"
          :class="{
            'project-page__content-wrap--collapsed':
              state.isBoardsPanelCollapsed
          }"
        >
          <button
            aria-label="Свернуть или развернуть панель досок"
            class="project-page__collapse-button"
            type="button"
            @click="toggleBoardsPanel"
          >
            <YIcon
              :name="
                state.isBoardsPanelCollapsed ? 'chevron-right' : 'chevron-left'
              "
              :width="14"
            />
          </button>

          <div
            class="project-page__content"
            :class="{
              'project-page__content--collapsed': state.isBoardsPanelCollapsed
            }"
          >
            <!-- Кнопка добавить доску -->
            <div
              class="project-page__toolbar"
              :class="{
                'project-page__toolbar--collapsed': state.isBoardsPanelCollapsed
              }"
            >
              <YButton
                v-permission-disabled="PROJECTS_PERMISSIONS.create"
                class="project-page__add-board-button"
                data-testid="ProjectPage-AddBoardBtn"
                size="small"
                type="primary"
                :class="{
                  'project-page__add-board-button--collapsed':
                    state.isBoardsPanelCollapsed
                }"
                @click="openCreateBoard"
              >
                <template v-slot:left-icon>
                  <YIcon height="16" name="plus" width="16" />
                </template>
                <span v-if="!state.isBoardsPanelCollapsed">Добавить доску</span>
              </YButton>
            </div>

            <!-- Список досок -->
            <div
              ref="boardsListRef"
              class="project-page__boards"
              data-testid="ProjectPage-Boards"
              @scroll.passive="handleBoardsScroll"
            >
              <div
                v-for="(board, idx) in boards"
                :key="board.id"
                class="board-item"
                data-testid="ProjectPage-BoardItem"
                :class="{
                  'board-item--collapsed': state.isBoardsPanelCollapsed,
                  'board-item--active': selectedBoardId === board.id,
                  'board-item--drag-over': state.boardDropIndex === idx
                }"
                :draggable="!state.isBoardsPanelCollapsed && canUpdateProjects"
                @click="selectBoard(board.id)"
                @dragend="onBoardDragEnd"
                @dragleave="onBoardDragLeave"
                @dragover.prevent="onBoardDragOver(idx)"
                @dragstart.stop="onBoardDragStart(idx, $event)"
                @drop.prevent="onBoardDrop(idx)"
              >
                <div class="board-item__header">
                  <div class="board-item__avatar">
                    {{ getInitials(board.title) }}
                  </div>
                  <template v-if="!state.isBoardsPanelCollapsed">
                    <span class="board-item__title">{{ board.title }}</span>
                    <button
                      v-permission-disabled="PROJECTS_PERMISSIONS.update"
                      class="board-item__menu-btn"
                      data-testid="ProjectPage-BoardEdit"
                      @click.stop="openEditBoard(board)"
                    >
                      <YIcon
                        color="var(--text-secondary)"
                        name="editing"
                        :height="16"
                        :width="16"
                      />
                    </button>
                  </template>
                </div>
                <div
                  v-if="!state.isBoardsPanelCollapsed"
                  class="board-item__footer"
                >
                  <span class="board-item__date">{{
                    getBoardPeriod(board)
                  }}</span>
                  <span class="board-item__tasks"
                    >{{ board.tasksCount }} задач</span
                  >
                </div>
              </div>

              <YSkeleton
                v-for="index in boardSkeletonCount"
                :key="`board-skeleton-${index}`"
                class="project-page__board-skeleton"
              />

              <!-- Пустое состояние -->
            </div>
          </div>
        </div>

        <!-- Ареа колонок -->
        <div
          ref="columnsRef"
          class="project-page__columns"
          data-testid="ProjectPage-Columns"
          :aria-busy="state.isBoardLoading"
          @wheel.capture="handleColumnsWheel"
        >
          <div
            v-if="state.isBoardLoading"
            class="project-page__board-skeletons"
            data-testid="ProjectPage-BoardLoader"
            role="status"
          >
            <BoardLoadingColumn
              v-for="index in 3"
              :key="index"
              class="project-page__board-column-skeleton"
            />
          </div>
          <div
            v-if="!state.isBoardLoading && boards.length === 0"
            class="project-page__empty"
            data-testid="ProjectPage-Empty"
            role="status"
          >
            <span aria-hidden="true" class="project-page__empty-icon">
              <YIcon height="40" name="project" width="40" />
            </span>
            <h2 class="project-page__empty-title">Проект пустой</h2>
            <p class="project-page__empty-description">
              Создайте первую доску через кнопку «Добавить доску».
            </p>
          </div>

          <!-- Колонка -->
          <div
            v-for="col in boardColumns"
            v-show="!state.isBoardLoading"
            :key="col.id"
            class="board-column"
            data-testid="ProjectPage-Column"
            :class="{
              'board-column--dragging': state.draggedId === col.id,
              'board-column--drag-over':
                state.dragOverId === col.id && state.draggedId !== col.id
            }"
            :draggable="state.canDrag && canUpdateProjects"
            @dragend="onDragEnd"
            @dragover.prevent="onDragOver(col.id)"
            @dragstart="onDragStart(col.id, $event)"
            @drop.prevent="onDrop(col.id)"
          >
            <div
              class="board-column__header"
              :style="
                col.color ? { borderBottom: `3px solid ${col.color}` } : {}
              "
            >
              <div class="board-column__header-info">
                <!-- Иконка перетаскивания -->
                <YIcon
                  class="board-column__drag"
                  name="move"
                  :height="24"
                  :width="24"
                  @mousedown="state.canDrag = true"
                  @mouseup="state.canDrag = false"
                />

                <div class="board-column__title-wrap">
                  <!-- Название -->
                  <input
                    v-if="state.editingColumnId === col.id"
                    ref="editColumnInput"
                    class="board-column__title-input"
                    :value="col.title"
                    @blur="
                      saveColumnTitle(
                        col.id,
                        ($event.target as HTMLInputElement).value
                      )
                    "
                    @click.stop
                    @keydown.enter="($event.target as HTMLInputElement).blur()"
                  />
                  <YTooltip
                    v-else
                    v-permission-disabled="PROJECTS_PERMISSIONS.update"
                    class="board-column__title-tooltip"
                    position="bottom-center"
                    type="white"
                    :hint="col.title"
                  >
                    <p
                      class="board-column__title"
                      @click="state.editingColumnId = col.id"
                    >
                      {{ col.title }}
                    </p>
                  </YTooltip>
                  <span
                    v-if="state.editingColumnId !== col.id"
                    class="board-column__tasks-count"
                  >
                    {{ getColumnDisplayCount(col.id) }}
                  </span>
                </div>
              </div>
              <!-- Кнопки справа -->
              <div class="board-column__actions">
                <button
                  v-permission-disabled="PROJECTS_PERMISSIONS.create"
                  class="board-column__action-btn"
                  data-testid="ProjectPage-ColumnMenu"
                  @click.stop="toggleColumnMenu(col.id, $event)"
                >
                  <YIcon name="more-vertical" :height="16" :width="16" />
                </button>
                <button
                  class="board-column__action-btn"
                  data-testid="ProjectPage-ColumnAdd"
                  @click.stop="openCreateTask(col.id)"
                >
                  <YIcon name="plus" :height="16" :width="16" />
                </button>
              </div>
            </div>

            <!-- Popover настройки колонки -->
            <div
              v-if="state.columnMenuId === col.id"
              class="column-popover"
              data-testid="ProjectPage-ColumnPopover"
              @click.stop
            >
              <div class="column-popover__section-title">Цвет колонки</div>
              <div class="column-popover__colors">
                <button
                  v-for="c in COLUMN_COLORS"
                  :key="c.var"
                  v-permission-disabled="PROJECTS_PERMISSIONS.update"
                  class="column-popover__color"
                  :class="{
                    'column-popover__color--active': col.color === c.var
                  }"
                  :style="{ background: c.var }"
                  @click="setColumnColor(col.id, c.var)"
                >
                  <YIcon
                    v-if="col.color === c.var"
                    color="#fff"
                    name="delivered"
                    :height="16"
                    :width="16"
                  />
                </button>
              </div>
              <hr class="column-popover__divider" />
              <DeleteButton
                v-permission-disabled="PROJECTS_PERMISSIONS.archive"
                data-testid="ProjectPage-ColumnDelete"
                @click="askDeleteColumn(col.id, col.title)"
              />
            </div>

            <!-- Карточки задач -->
            <div
              :ref="element => setColumnBodyRef(col.id, element)"
              class="board-column__body"
              :class="{
                'board-column__body--drag-over':
                  state.taskDragOverColumnId === col.id
              }"
              :data-column-id="col.id"
              @dragleave="onTaskDragLeave(col.id, $event)"
              @dragover.prevent="onTaskDragOverBody(col.id, $event)"
              @drop.prevent="onTaskDrop(col.id)"
              @scroll.passive="handleColumnScroll(col.id, $event)"
            >
              <div
                v-for="task in getVisibleColumnTasks(col.id)"
                :key="task.id"
                class="task-card-wrapper"
                :class="{
                  'task-card-wrapper--drop-before':
                    state.taskDropTarget?.columnId === col.id &&
                    state.taskDropTarget?.taskId === task.id &&
                    state.taskDropTarget?.position === 'before',
                  'task-card-wrapper--drop-after':
                    state.taskDropTarget?.columnId === col.id &&
                    state.taskDropTarget?.taskId === task.id &&
                    state.taskDropTarget?.position === 'after'
                }"
                @dragover.prevent.stop="
                  onTaskDragOverCard(col.id, task.id, $event)
                "
              >
                <TaskCard
                  :draggable="canUpdateProjects"
                  :prefix="projectPrefix"
                  :tag-options="tagOptions"
                  :task="task"
                  :users="taskUsersOptions"
                  @click="openEditTask(task)"
                  @dragend="onTaskDragEnd"
                  @dragstart.stop="onTaskDragStart(task, $event)"
                  @update:assignee-ids="
                    val => handleTaskFieldUpdate(task.id, 'assigneeIds', val)
                  "
                  @update:due-date="
                    val => handleTaskFieldUpdate(task.id, 'dueDate', val)
                  "
                  @update:priority="
                    val => handleTaskFieldUpdate(task.id, 'priority', val)
                  "
                  @update:tags="
                    val => handleTaskFieldUpdate(task.id, 'tags', val)
                  "
                />
              </div>
              <YSkeleton
                v-for="index in getColumnSkeletonCount(col.id)"
                :key="`task-skeleton-${col.id}-${index}`"
                class="board-column__task-skeleton"
              />
            </div>
          </div>

          <!-- Плашка добавления колонки -->
          <div
            v-if="!state.isBoardLoading && selectedBoardId"
            class="board-column board-column--add"
          >
            <!-- Режим ввода названия -->
            <input
              v-if="state.isAddingColumn"
              ref="addColumnInput"
              v-model="state.newColumnTitle"
              class="board-column__add-input"
              data-testid="ProjectPage-AddColumnInput"
              placeholder="Название колонки"
              @blur="cancelAddColumn"
              @keydown.enter.prevent="confirmAddColumn"
              @keydown.esc="cancelAddColumn"
            />
            <!-- Режим кнопки -->
            <button
              v-else
              v-permission-disabled="PROJECTS_PERMISSIONS.create"
              class="board-column__add-btn"
              data-testid="ProjectPage-AddColumn"
              @click="openAddColumn"
            >
              <YIcon
                class="board-column__add-icon"
                name="plus"
                :height="16"
                :width="16"
              />
              <span>Добавить колонку</span>
            </button>
          </div>
        </div>
      </div>
    </template>
  </BasePage>

  <!-- ModalConfirm удаления колонки -->
  <ModalConfirm
    data-testid="ProjectPage-DeleteColumnConfirm"
    :open="state.isDeleteColumnConfirmOpen"
    @unmount-close="state.isDeleteColumnConfirmOpen = false"
    @unmount-confirm="confirmDeleteColumn"
  >
    <template #title>Архивирование колонки</template>
    Вы уверены, что хотите перенести колонку «{{ state.deletingColumnTitle }}» в
    архив?
  </ModalConfirm>

  <!-- ModalConfirm удаления задачи -->
  <ModalConfirm
    data-testid="ProjectPage-DeleteTaskConfirm"
    :open="state.isDeleteTaskConfirmOpen"
    @unmount-close="state.isDeleteTaskConfirmOpen = false"
    @unmount-confirm="confirmDeleteTask"
  >
    <template #title>Архивирование задачи</template>
    Вы уверены, что хотите перенести задачу №{{ state.deletingTaskNumber }} в
    архив?
  </ModalConfirm>

  <ModalConfirm
    data-testid="ProjectPage-DetachTaskConfirm"
    :open="state.isDetachTaskConfirmOpen"
    @unmount-close="closeDetachTaskConfirm"
    @unmount-confirm="confirmDetachTask"
  >
    <template #title>Открепить Задачу</template>
    Вы уверены, что хотите открепить задачу от родительской? После открепления
    эта подзадача станет самостоятельной задачей
  </ModalConfirm>
  <ModalBoard
    data-testid="ProjectPage-CreateBoardModal"
    :is-saving="state.isBoardSaving"
    :open="state.isCreateModalOpen"
    @unmount-close="state.isCreateModalOpen = false"
    @unmount-save="handleCreateBoard"
  />

  <ModalProject
    data-testid="ProjectPage-ProjectSettingsModal"
    :is-saving="state.isProjectSaving"
    :open="state.isProjectSettingsOpen"
    :project="currentProject"
    :users-options="usersOptions"
    @unmount-close="closeProjectSettings"
    @unmount-delete="handleDeleteProject"
    @unmount-save="handleSaveProject"
  />

  <!-- Модал редактирования доски -->
  <ModalBoard
    data-testid="ProjectPage-EditBoardModal"
    :board="state.editingBoard"
    :is-saving="state.isBoardSaving"
    :open="state.isEditModalOpen"
    @unmount-close="closeEditModal"
    @unmount-delete="handleDeleteBoard"
    @unmount-save="handleUpdateBoard"
  />

  <!-- Модал создания/редактирования задачи -->
  <ModalTask
    data-testid="ProjectPage-CreateTaskModal"
    draft-kind="task"
    :all-tasks="tasks"
    :board-id="selectedBoardId"
    :column-id="state.taskColumnId"
    :columns="taskBoardStore.columns"
    :draft-parent-task-id="state.pendingParentTaskId"
    :is-saving="state.isTaskSaving"
    :open="state.isTaskModalOpen"
    :prefix="projectPrefix"
    :project-id="projectId"
    :tag-options="projectTags"
    :task="state.editingTask"
    :users="taskUsersOptions"
    @change-parent="requestTaskParentChange"
    @create-subtask="createSubtask"
    @open-parent="openParentTask"
    @open-subtask="openSubtask"
    @unmount-close="closeTaskModal"
    @unmount-delete="askDeleteTask"
    @unmount-save="handleCreateTask"
    @update-subtask="updateSubtaskField"
  />

  <!-- Модал подзадачи (открывается поверх родительского) -->
  <ModalTask
    data-testid="ProjectPage-SubtaskModal"
    draft-kind="subtask"
    :all-tasks="tasks"
    :board-id="selectedBoardId"
    :column-id="state.subtaskColumnId"
    :columns="taskBoardStore.columns"
    :draft-parent-task-id="state.pendingParentTaskId"
    :is-saving="state.isSubtaskSaving"
    :open="state.isSubtaskModalOpen"
    :prefix="projectPrefix"
    :project-id="projectId"
    :tag-options="projectTags"
    :task="state.subtaskEditingTask"
    :users="taskUsersOptions"
    @change-parent="requestTaskParentChange"
    @create-subtask="createSubtask"
    @open-parent="openParentTask"
    @open-subtask="openSubtask"
    @unmount-close="closeSubtaskModal"
    @unmount-delete="askDeleteTask"
    @unmount-save="handleSaveSubtask"
    @update-subtask="updateSubtaskField"
  />
</template>

<script setup lang="ts">
import {
  reactive,
  ref,
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  watch
} from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalBoard from '@/views/TaskBoard/ModalBoard.vue';
import ModalProject from '@/views/TaskBoard/ModalProject.vue';
import ModalTask, {
  type ITaskSavePayload
} from '@/views/TaskBoard/ModalTask.vue';
import TaskCard from '@/views/TaskBoard/TaskCard.vue';
import BoardLoadingColumn from '@/views/TaskBoard/BoardLoadingColumn.vue';
import TaskBoardFilters from '@/views/TaskBoard/TaskBoardFilters.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import DeleteButton from '@/components/UI/DeleteButton.vue';
import { useBoardNotifications } from '@/views/TaskBoard/composables/useBoardNotifications';
import { useBoardSocket } from '@/views/TaskBoard/composables/useBoardSocket';
import {
  deleteTaskDraft,
  ITaskDraftContext
} from '@/views/TaskBoard/composables/useTaskDrafts';
import {
  ITaskBoardBoard,
  type ITaskFormPayload,
  ITaskBoardTask,
  useTaskBoardStore
} from '@/stores/task-board';
import {
  type IBoardProjectForm,
  useTaskBoardProjectsStore
} from '@/stores/task-board-projects';
import { useAuthStore } from '@/stores/auth';
import { usePermissionsStore } from '@/stores/permissions';
import type { ITaskBoardFilterValues } from '@/views/TaskBoard/interface/task-filters';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import type {
  IBoardTaskLookup,
  ITaskBoardQueryFilters
} from '@/views/TaskBoard/interface/board-pagination';

const taskBoardStore = useTaskBoardStore();
const taskBoardProjectsStore = useTaskBoardProjectsStore();
const authStore = useAuthStore();
const permissionsStore = usePermissionsStore();
const {
  boards,
  selectedBoardId,
  tasks,
  projectPrefix,
  projectTags,
  usersOptions,
  boardsHasMore,
  boardsLoading,
  columnPageStates
} = storeToRefs(taskBoardStore);
const { projects } = storeToRefs(taskBoardProjectsStore);
const { showError, showSuccess, showWarning, showWarnings } =
  useBoardNotifications();

const route = useRoute();
const router = useRouter();

const projectId = computed(() => Number(route.params.id));
const currentProject = computed(() =>
  projects.value.find(project => project.id === projectId.value)
);
const taskUsersOptions = computed(() => {
  const memberIds = new Set(currentProject.value?.membersIds || []);
  return usersOptions.value.filter(user => memberIds.has(user.key));
});
const projectTitle = computed(
  () => currentProject.value?.title || (route.query.title as string) || 'Проект'
);
const projectOptions = computed(() => {
  const options = projects.value.map(project => ({
    key: String(project.id),
    value: project.title
  }));

  // Даже при временной ошибке списка текущий проект остаётся выбранным.
  const currentKey = String(projectId.value);
  if (!options.some(option => option.key === currentKey)) {
    options.unshift({
      key: currentKey,
      value: (route.query.title as string) || 'Проект'
    });
  }

  return options;
});
const canEditCurrentProject = computed(
  () =>
    Number(authStore.getAuth?.id) === Number(currentProject.value?.createdById)
);

/** Разрешает операции drag-and-drop только роли с правом изменения проектов. */
const canUpdateProjects = computed(() =>
  permissionsStore.canRequirement(PROJECTS_PERMISSIONS.update)
);

const filterState = reactive<ITaskBoardFilterValues>({
  search: '',
  projectId: String(projectId.value),
  assigneeIds: [],
  priorities: [],
  tagIds: [],
  showSubtasks: false
});

/** Собирает единый снимок фильтров для первой и всех последующих страниц. */
const getTaskQueryFilters = (): ITaskBoardQueryFilters => ({
  search: filterState.search,
  assigneeIds: [...filterState.assigneeIds],
  priorities: [...filterState.priorities],
  tagIds: [...filterState.tagIds],
  includeSubtasks: filterState.showSubtasks
});

/**
 * Показывает ошибку открытия проекта и возвращает пользователя на безопасный
 * предыдущий маршрут без сброса ERP-авторизации.
 * @param message Сообщение о причине невозможности открыть проект.
 */
const leaveUnavailableProject = async (message: string): Promise<void> => {
  // Очищаем частично загруженные данные, чтобы они не попали в следующий проект.
  taskBoardStore.resetProjectState();
  // Уведомление хранится глобально и останется видимым после смены маршрута.
  showError(message);

  // Vue Router хранит предыдущий внутренний URL в состоянии браузерной истории.
  const previousRoute = router.options.history.state.back;
  const canReturnToPreviousRoute =
    typeof previousRoute === 'string' &&
    previousRoute.length > 0 &&
    previousRoute !== route.fullPath;

  try {
    // Заменяем нерабочий маршрут, чтобы кнопка «Назад» не открыла его повторно.
    await router.replace(
      canReturnToPreviousRoute ? previousRoute : { name: 'main' }
    );
  } catch {
    // При поврежденной истории остается гарантированный маршрут главной страницы.
    await router.replace({ name: 'main' });
  }
};

const getRouteTaskId = () => {
  const rawTaskId = Array.isArray(route.query.task)
    ? route.query.task[0]
    : route.query.task;
  const taskId = Number(rawTaskId);

  return Number.isInteger(taskId) && taskId > 0 ? taskId : null;
};

let taskLinkRequestId = 0;

// Палитра цветов из дизайн-системы
const COLUMN_COLORS: { var: string; dark: boolean }[] = [
  // Яркие (тёмные — белая галочка)
  { var: 'var(--neutral-text, var(--text-secondary))', dark: true },
  { var: 'var(--tag-pink, #FE3A8B)', dark: true },
  { var: 'var(--tag-purple, #793AFF)', dark: true },
  { var: 'var(--text-brand, #548CF6)', dark: true },
  { var: 'var(--tag-blue, #3AD8FF)', dark: true },
  { var: 'var(--semantic-success, #0FBE3F)', dark: true },
  { var: 'var(--tag-orange, #FFCC00)', dark: false },
  { var: 'var(--semantic-error, #FF6868)', dark: true },
  // Светлые (тёмная галочка)
  { var: 'var(--neutral-textLight, var(--text-disabled))', dark: false },
  { var: 'var(--tag-pinkLight, #FEDAE9)', dark: false },
  { var: 'var(--tag-purpleLight, #D8C8FF)', dark: false },
  { var: 'var(--surface-overlay, #D6E4FF)', dark: false },
  { var: 'var(--tag-blueLight, #C8F8FF)', dark: false },
  { var: 'var(--table-green, #D8F2DA)', dark: false },
  { var: 'var(--table-avaActive, #FFEBC1)', dark: false },
  { var: 'var(--table-banActive, #FFD3CA)', dark: false }
];

const addColumnInput = ref<HTMLInputElement | null>(null);
const editColumnInput = ref<HTMLInputElement | null>(null);
const columnsRef = ref<HTMLElement | null>(null);
const boardsListRef = ref<HTMLElement | null>(null);
const columnBodyElements = new Map<number, HTMLElement>();
const columnCapacities = reactive<Record<number, number>>({});
const boardCapacity = ref(1);
let viewportResizeObserver: ResizeObserver | null = null;
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

const state = reactive({
  isInitialLoading: true,
  isBoardLoading: false,
  isProjectSettingsOpen: false,
  isProjectSaving: false,
  isCreateModalOpen: false,
  isEditModalOpen: false,
  isBoardSaving: false,
  isAddingColumn: false,
  newColumnTitle: '',
  canDrag: false,
  draggedId: null as number | null,
  dragOverId: null as number | null,
  columnMenuId: null as number | null,
  editingColumnId: null as number | null,
  isDeleteColumnConfirmOpen: false,
  deletingColumnId: null as number | null,
  deletingColumnTitle: '',
  isTaskModalOpen: false,
  isTaskSaving: false,
  taskColumnId: null as number | null,
  editingTask: null as ITaskBoardTask | null,
  pendingParentTaskId: null as number | null,
  // Стек подзадач — второй модал поверх родительского
  isSubtaskModalOpen: false,
  isSubtaskSaving: false,
  subtaskColumnId: null as number | null,
  subtaskEditingTask: null as ITaskBoardTask | null,
  isDeleteTaskConfirmOpen: false,
  deletingTaskNumber: null as number | null,
  isDetachTaskConfirmOpen: false,
  detachingTaskId: null as number | null,
  draggedTask: null as ITaskBoardTask | null,
  taskDragOverColumnId: null as number | null,
  taskDropTarget: null as {
    columnId: number;
    taskId: number;
    position: 'before' | 'after';
  } | null,
  editingBoard: null as null | {
    id: number;
    title: string;
    createdAt: string;
    startDate: Date | null;
    endDate: Date | null;
  },
  boardDragIndex: null as number | null,
  boardDropIndex: null as number | null,
  isBoardsPanelCollapsed:
    typeof window !== 'undefined' &&
    window.localStorage.getItem('task-board-boards-collapsed') === 'true'
});

const toggleBoardsPanel = () => {
  state.isBoardsPanelCollapsed = !state.isBoardsPanelCollapsed;
};

/**
 * Преобразует Shift + колесо в горизонтальную прокрутку всей доски, даже если
 * курсор находится над вложенным вертикальным scroll-контейнером колонки.
 */
const handleColumnsWheel = (event: WheelEvent): void => {
  const columns = columnsRef.value;
  if (!event.shiftKey || !columns) {
    return;
  }

  const rawDelta =
    Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ? event.deltaX
      : event.deltaY;
  if (!rawDelta) {
    return;
  }

  const deltaMultiplier =
    event.deltaMode === WheelEvent.DOM_DELTA_LINE
      ? 16
      : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
        ? columns.clientWidth
        : 1;
  const delta = rawDelta * deltaMultiplier;
  const maxScrollLeft = Math.max(0, columns.scrollWidth - columns.clientWidth);
  const nextScrollLeft = Math.min(
    maxScrollLeft,
    Math.max(0, columns.scrollLeft + delta)
  );

  if (nextScrollLeft === columns.scrollLeft) {
    return;
  }

  event.preventDefault();
  columns.scrollLeft = nextScrollLeft;
};

/** Вычисляет число элементов, которые помещаются в вертикальную область списка. */
const getViewportCapacity = (
  container: HTMLElement,
  itemSelector: string,
  fallbackItemHeight: number
): number => {
  // Первый реальный элемент учитывает текущий масштаб браузера и фактический контент.
  const firstItem = container.querySelector<HTMLElement>(itemSelector);
  const itemHeight =
    firstItem?.getBoundingClientRect().height || fallbackItemHeight;
  const computedStyle = window.getComputedStyle(container);
  const gap = Number.parseFloat(computedStyle.rowGap || computedStyle.gap) || 0;

  // Округление вверх исключает незаполненную нижнюю часть видимой области.
  return Math.max(
    1,
    Math.ceil((container.clientHeight + gap) / Math.max(1, itemHeight + gap))
  );
};

/** Возвращает состояние загрузки конкретной колонки без создания копии. */
const getColumnPageState = (columnId: number) =>
  columnPageStates.value[columnId];

/** Показывает серверный итог, а в режиме подзадач — число развёрнутых карточек. */
const getColumnDisplayCount = (columnId: number): number => {
  // Без подзадач серверный total уже учитывает все фильтры и все страницы.
  if (!filterState.showSubtasks && getColumnPageState(columnId)?.initialized) {
    return getColumnPageState(columnId).total;
  }

  // Одна корневая запись API может раскрыться в несколько совпавших подзадач.
  return getVisibleColumnTasks(columnId).length;
};

/** Определяет число скелетонов для начальной или следующей страницы колонки. */
const getColumnSkeletonCount = (columnId: number): number => {
  const page = getColumnPageState(columnId);
  const capacity = columnCapacities[columnId] || 1;

  // До первого ответа скелетоны заполняют оценённую видимую область.
  if (!page?.initialized) {
    return Math.max(1, capacity);
  }

  // Следующая страница не занимает место, пока запрос действительно не начался.
  return page.isLoading ? 1 : 0;
};

/** Определяет число скелетонов в постраничном списке досок. */
const boardSkeletonCount = computed(() => {
  // Во время запроса заполняем всю видимую область, после него оставляем хвост.
  if (boardsLoading.value) {
    return Math.max(1, boardCapacity.value);
  }
  return 0;
});

/** Запоминает DOM-контейнер колонки и подключает наблюдение за его размером. */
const setColumnBodyRef = (columnId: number, element: unknown): void => {
  const previousElement = columnBodyElements.get(columnId);

  // Vue передаёт null при удалении колонки или переключении доски.
  if (!(element instanceof HTMLElement)) {
    if (previousElement) {
      viewportResizeObserver?.unobserve(previousElement);
      columnBodyElements.delete(columnId);
    }
    return;
  }

  // Повторный render с тем же узлом не требует новой подписки.
  if (previousElement === element) {
    return;
  }

  if (previousElement) {
    viewportResizeObserver?.unobserve(previousElement);
  }
  columnBodyElements.set(columnId, element);
  viewportResizeObserver?.observe(element);
};

/** Догружает недостающие карточки до нижней границы видимой области колонки. */
const fillColumnViewport = async (columnId: number): Promise<void> => {
  const container = columnBodyElements.get(columnId);
  const page = getColumnPageState(columnId);
  if (!container || !page || page.isLoading) {
    return;
  }

  // Размер первой карточки делает порцию зависимой от viewport и масштаба.
  const capacity = getViewportCapacity(container, '.task-card-wrapper', 112);
  columnCapacities[columnId] = capacity;
  const missingItems = Math.max(0, capacity - page.loaded);
  if (!page.hasMore || missingItems === 0) {
    return;
  }

  // Запрашиваем только реально недостающую часть, а не фиксированное число карточек.
  const result = await taskBoardStore.loadColumnTasks(columnId, missingItems);
  if (!result.ok) {
    showError(result.message);
  }
};

/** Догружает доски до высоты левой панели с учётом её свёрнутого режима. */
const fillBoardsViewport = async (): Promise<void> => {
  const container = boardsListRef.value;
  if (!container || boardsLoading.value) {
    return;
  }

  // Высота реальной карточки отличается в обычном и свёрнутом режимах.
  boardCapacity.value = getViewportCapacity(
    container,
    '.board-item',
    state.isBoardsPanelCollapsed ? 40 : 65
  );
  const missingItems = Math.max(0, boardCapacity.value - boards.value.length);
  if (!boardsHasMore.value || missingItems === 0) {
    return;
  }

  // Следующая порция равна только незаполненной части панели.
  const result = await taskBoardStore.loadMoreBoards(missingItems);
  if (!result.ok) {
    showError(result.message);
  }
};

/** Проверяет, приблизился ли пользователь к концу вертикального списка. */
const isNearListEnd = (container: HTMLElement): boolean => {
  // Порог в четверть viewport позволяет начать запрос до появления пустого места.
  const threshold = Math.max(80, container.clientHeight * 0.25);
  return (
    container.scrollHeight - container.scrollTop - container.clientHeight <=
    threshold
  );
};

/** Загружает следующую viewport-порцию при прокрутке колонки. */
const handleColumnScroll = async (
  columnId: number,
  event: Event
): Promise<void> => {
  const container = event.currentTarget as HTMLElement;
  const page = getColumnPageState(columnId);
  if (!page?.hasMore || page.isLoading || !isNearListEnd(container)) {
    return;
  }

  // Размер следующей страницы соответствует текущему числу видимых карточек.
  const result = await taskBoardStore.loadColumnTasks(
    columnId,
    columnCapacities[columnId] || 1
  );
  if (!result.ok) {
    showError(result.message);
  }
};

/** Загружает следующую viewport-порцию при прокрутке списка досок. */
const handleBoardsScroll = async (event: Event): Promise<void> => {
  const container = event.currentTarget as HTMLElement;
  if (
    !boardsHasMore.value ||
    boardsLoading.value ||
    !isNearListEnd(container)
  ) {
    return;
  }

  // Величина страницы пересчитывается после любого изменения масштаба.
  const result = await taskBoardStore.loadMoreBoards(boardCapacity.value);
  if (!result.ok) {
    showError(result.message);
  }
};

/** Выполняет двухфазную загрузку: один элемент для замера, затем заполнение viewport. */
const initializeViewportLoading = async (): Promise<void> => {
  const initialCapacities = Object.fromEntries(
    boardColumns.value.map(column => [column.id, 1])
  );

  // Первая лёгкая страница каждой колонки загружается параллельно.
  const result = await taskBoardStore.reloadVisibleColumns(
    initialCapacities,
    getTaskQueryFilters()
  );
  if (!result.ok) {
    showError(result.message);
  }

  // После render известны реальные высоты карточек и доступной панели.
  await nextTick();
  await Promise.all([
    fillBoardsViewport(),
    ...boardColumns.value.map(column => fillColumnViewport(column.id))
  ]);
};

/** Создаёт единый ResizeObserver для zoom, изменения окна и сворачивания панели. */
const setupViewportObserver = (): void => {
  // В среде без DOM наблюдатель не создаётся.
  if (typeof ResizeObserver === 'undefined') {
    return;
  }

  viewportResizeObserver?.disconnect();
  viewportResizeObserver = new ResizeObserver(entries => {
    entries.forEach(entry => {
      if (entry.target === boardsListRef.value) {
        void fillBoardsViewport();
        return;
      }

      // Колонка помечена id в шаблоне, поэтому не зависит от порядка DOM-узлов.
      const columnId = Number((entry.target as HTMLElement).dataset.columnId);
      if (Number.isInteger(columnId)) {
        void fillColumnViewport(columnId);
      }
    });
  });

  if (boardsListRef.value) {
    viewportResizeObserver.observe(boardsListRef.value);
  }
  columnBodyElements.forEach(element =>
    viewportResizeObserver?.observe(element)
  );
};

watch(
  () => state.editingColumnId,
  id => {
    if (id !== null) {
      nextTick(() => {
        const el = editColumnInput.value;
        if (Array.isArray(el)) {
          el[0]?.focus();
        } else {
          el?.focus();
        }
      });
    }
  }
);

watch(
  () => state.isBoardsPanelCollapsed,
  value => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem('task-board-boards-collapsed', String(value));
    // После анимации ширины карточки имеют другую высоту и требуют нового замера.
    void nextTick().then(() => fillBoardsViewport());
  }
);

const tagOptions = computed(() => projectTags.value);

const getColumnTasks = (columnId: number) =>
  taskBoardStore.getColumnTasks(columnId);

/** Проверяет отдельную карточку внутри отобранного сервером корневого контейнера. */
const matchesTaskFilters = (task: ITaskBoardTask): boolean => {
  // Внутри группы исполнителей достаточно совпадения хотя бы с одним id.
  if (
    filterState.assigneeIds.length &&
    !filterState.assigneeIds.some(id => task.assigneeIds.includes(id))
  ) {
    return false;
  }

  // Приоритет задачи одиночный, а фильтр допускает несколько значений.
  if (
    filterState.priorities.length &&
    !filterState.priorities.includes(task.priority)
  ) {
    return false;
  }

  // Внутри группы тегов также применяется логика OR.
  if (
    filterState.tagIds.length &&
    !filterState.tagIds.some(id => task.tags.includes(id))
  ) {
    return false;
  }

  return true;
};

/**
 * Возвращает карточки выбранной колонки с учётом режима показа подзадач.
 * Подзадачи идут после упорядоченных верхнеуровневых задач, потому что их
 * собственный order не участвует в ручной сортировке канбана.
 */
const getVisibleColumnTasks = (columnId: number): ITaskBoardTask[] => {
  const columnTasks = getColumnTasks(columnId);
  const columnSubtasks = filterState.showSubtasks
    ? tasks.value
        .filter(task => task.columnId === columnId && task.parentTaskId)
        .sort((left, right) => left.taskNumber - right.taskNumber)
    : [];

  return [...columnTasks, ...columnSubtasks].filter(matchesTaskFilters);
};

const boardColumns = computed(() => taskBoardStore.boardColumns);

/** Перезапрашивает видимые порции всех колонок по актуальному набору фильтров. */
const reloadFilteredColumns = async (): Promise<void> => {
  if (state.isInitialLoading || !selectedBoardId.value) {
    return;
  }

  const capacities = Object.fromEntries(
    boardColumns.value.map(column => [
      column.id,
      columnCapacities[column.id] || 1
    ])
  );
  const result = await taskBoardStore.reloadVisibleColumns(
    capacities,
    getTaskQueryFilters()
  );
  if (!result.ok) {
    showError(result.message);
  }

  // Пустое место после короткой страницы заполняется по фактической высоте.
  await nextTick();
  await Promise.all(
    boardColumns.value.map(column => fillColumnViewport(column.id))
  );
};

/** Планирует единственный запрос, отменяя ещё не запущенный запрос старого фильтра. */
const scheduleTaskFilterReload = (delay: number): void => {
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer);
  }

  searchDebounceTimer = setTimeout(() => {
    searchDebounceTimer = null;
    void reloadFilteredColumns();
  }, delay);
};

watch(
  () => filterState.search,
  () => scheduleTaskFilterReload(300)
);

watch(
  () => [
    filterState.assigneeIds.join(','),
    filterState.priorities.join(','),
    filterState.tagIds.join(','),
    filterState.showSubtasks
  ],
  () => scheduleTaskFilterReload(0)
);

watch(
  () => boardColumns.value.map(column => column.id).join(','),
  async () => {
    // Первичная загрузка и переключение доски сами запускают двухфазный поток.
    if (state.isInitialLoading || state.isBoardLoading) {
      return;
    }

    // Новые DOM-контейнеры появляются после создания колонки или смены доски.
    await nextTick();
    setupViewportObserver();
    const filters = getTaskQueryFilters();
    taskBoardStore.setTaskFilters(filters);

    // Инициализируем только ещё не загруженные колонки, не сбрасывая соседние.
    await Promise.all(
      boardColumns.value.map(async column => {
        const page = getColumnPageState(column.id);
        if (!page?.initialized && !page?.isLoading) {
          const result = await taskBoardStore.loadColumnTasks(column.id, 1, {
            filters
          });
          if (!result.ok) {
            showError(result.message);
          }
        }
        await nextTick();
        await fillColumnViewport(column.id);
      })
    );
  }
);

const replaceTaskQuery = async (taskId: number | null) => {
  const currentTaskId = getRouteTaskId();
  if (currentTaskId === taskId) {
    return;
  }

  const nextQuery = { ...route.query };
  if (taskId === null) {
    delete nextQuery.task;
  } else {
    nextQuery.task = String(taskId);
  }

  await router.replace({ query: nextQuery });
};

/** Переключает доску и сохраняет лоадер до завершения последнего запроса. */
const selectBoard = async (id: number): Promise<boolean> => {
  // Повторный клик по активной доске не запускает лишнюю загрузку.
  if (selectedBoardId.value === id) return true;

  const requestId = ++boardSwitchRequestId;
  state.isBoardLoading = true;

  try {
    const result = await taskBoardStore.selectBoard(id);
    // Только последний выбор управляет ошибкой и WebSocket-комнатой.
    if (requestId !== boardSwitchRequestId) return true;
    if (!result.ok) {
      showError(result.message);
      return false;
    }

    boardSocket.joinBoard(id);
    // Структура уже готова: показываем её, чтобы измерить доступную высоту колонок.
    state.isBoardLoading = false;
    await nextTick();
    setupViewportObserver();
    await initializeViewportLoading();
    return true;
  } finally {
    // Устаревший ответ не должен скрывать лоадер более новой доски.
    if (requestId === boardSwitchRequestId) {
      state.isBoardLoading = false;
    }
  }
};

const openTaskModal = async (
  task: ITaskBoardTask,
  options: { syncUrl?: boolean } = {}
) => {
  const { syncUrl = true } = options;

  if (task.parentTaskId) {
    const parentTask = tasks.value.find(
      parent => parent.id === task.parentTaskId
    );

    if (parentTask) {
      state.editingTask = parentTask;
      state.taskColumnId = parentTask.columnId as number;
      state.isTaskModalOpen = true;
    }

    state.subtaskEditingTask = task;
    state.subtaskColumnId = task.columnId;
    state.isSubtaskModalOpen = true;
  } else {
    state.subtaskEditingTask = null;
    state.subtaskColumnId = null;
    state.editingTask = task;
    state.taskColumnId = task.columnId as number;
    state.isSubtaskModalOpen = false;
    state.isTaskModalOpen = true;
  }

  if (syncUrl) {
    await replaceTaskQuery(task.id);
  }
};

const closeTaskLinkModal = async (
  modal: 'task' | 'subtask',
  options: { syncUrl?: boolean } = {}
) => {
  const { syncUrl = true } = options;

  if (modal === 'subtask') {
    state.isSubtaskModalOpen = false;
    state.subtaskEditingTask = null;
    state.subtaskColumnId = null;
    state.pendingParentTaskId = null;
  } else {
    state.isTaskModalOpen = false;
    state.editingTask = null;
  }

  if (syncUrl) {
    await replaceTaskQuery(null);
  }
};

/**
 * Добавляет полученную по прямой ссылке иерархию в текущее состояние без дублей.
 * Повторное добавление нужно после переключения доски, которое очищает карточки.
 */
const mergeLinkedTaskHierarchy = (
  lookup: IBoardTaskLookup<ITaskBoardTask>
): ITaskBoardTask => {
  // Сохраняем уже загруженные карточки и добавляем только отсутствующие элементы иерархии.
  const missingTasks = lookup.tasks.filter(
    task => !tasks.value.some(loadedTask => loadedTask.id === task.id)
  );
  taskBoardStore.tasks.push(...missingTasks);

  // Возвращаем реактивный объект хранилища, если он уже появился на доске.
  return tasks.value.find(task => task.id === lookup.task.id) || lookup.task;
};

/**
 * Фоном подготавливает доску открытой по ссылке задачи после показа модального окна.
 */
const prepareLinkedTaskBoard = async (
  lookup: IBoardTaskLookup<ITaskBoardTask>,
  requestId: number
): Promise<boolean> => {
  // Целевая доска может ещё не попасть в короткую страницу левого меню.
  const boardsResult = await taskBoardStore.loadAllBoards();
  // Устаревшая ссылка не должна переключать доску или показывать свою ошибку.
  if (requestId !== taskLinkRequestId || getRouteTaskId() !== lookup.task.id) {
    return false;
  }
  if (!boardsResult.ok) {
    showError(boardsResult.message);
    return false;
  }

  // Загружаем структуру именно той доски, где находится открытая задача.
  if (selectedBoardId.value !== lookup.boardId) {
    const isBoardSelected = await selectBoard(lookup.boardId);
    if (!isBoardSelected || requestId !== taskLinkRequestId) {
      return false;
    }
  }

  // Переключение доски очищает карточки, поэтому возвращаем открытую иерархию в состояние.
  mergeLinkedTaskHierarchy(lookup);
  return true;
};

/**
 * Открывает задачу из query-параметра сразу после её точечного запроса.
 * @param taskId Идентификатор задачи из прямой ссылки или null для закрытия модального окна.
 * @param prepareBoard Загружать ли доску задачи в рамках этого вызова.
 */
const openTaskFromRoute = async (
  taskId: number | null,
  prepareBoard = true
): Promise<IBoardTaskLookup<ITaskBoardTask> | null> => {
  const requestId = ++taskLinkRequestId;

  if (!taskId) {
    if (state.isSubtaskModalOpen) {
      await closeTaskLinkModal('subtask', { syncUrl: false });
    }
    if (state.isTaskModalOpen) {
      await closeTaskLinkModal('task', { syncUrl: false });
    }
    return null;
  }

  const currentTask = tasks.value.find(task => task.id === taskId);
  // На готовой доске повторный запрос не нужен; при первичной загрузке всё ещё получаем расположение.
  if (currentTask && prepareBoard) {
    await openTaskModal(currentTask, { syncUrl: false });
    return null;
  }

  // Сервер сразу возвращает расположение задачи, поэтому не перебираем все карточки досок.
  const lookupResult = await taskBoardStore.fetchTaskById(taskId);
  if (requestId !== taskLinkRequestId) {
    return null;
  }
  if (!lookupResult.ok || !lookupResult.data) {
    showError(lookupResult.message);
    await replaceTaskQuery(null);
    return null;
  }

  // Модальное окно не ждёт проект, список досок и остальные карточки канбана.
  const linkedTask = mergeLinkedTaskHierarchy(lookupResult.data);
  await openTaskModal(linkedTask, { syncUrl: false });

  // Обычная смена query на уже загруженной странице сохраняет прежнее полное поведение.
  if (prepareBoard) {
    await prepareLinkedTaskBoard(lookupResult.data, requestId);
  }

  return lookupResult.data;
};

// === Drag & Drop досок ===
const onBoardDragStart = (idx: number, e: DragEvent) => {
  state.boardDragIndex = idx;
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move';
  }
};

const onBoardDragOver = (idx: number) => {
  if (state.boardDragIndex === null || state.boardDragIndex === idx) return;
  state.boardDropIndex = idx;
};

const onBoardDragLeave = () => {
  state.boardDropIndex = null;
};

const onBoardDrop = async (dropIdx: number) => {
  const dragIdx = state.boardDragIndex;
  state.boardDropIndex = null;
  state.boardDragIndex = null;
  if (dragIdx === null || dragIdx === dropIdx) return;

  const result = await taskBoardStore.reorderBoards(dragIdx, dropIdx);
  if (!result.ok) {
    showError(result.message);
  }
};

const onBoardDragEnd = () => {
  state.boardDragIndex = null;
  state.boardDropIndex = null;
};

const formatDate = (dateStr: string | Date): string => {
  const d = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(2);
  return `${dd}.${mm}.${yy}`;
};

// Дата начала = startDate ?? createdAt; дата конца = endDate (если есть)
const getBoardPeriod = (board: ITaskBoardBoard): string => {
  const start = board.startDate ?? new Date(board.createdAt);
  const startStr = formatDate(start);
  if (board.endDate) {
    return `${startStr} - ${formatDate(board.endDate)}`;
  }
  return startStr;
};

const getTaskDraftContext = (): ITaskDraftContext => ({
  projectId: projectId.value,
  columnId: state.taskColumnId,
  taskId: state.editingTask?.id ?? null,
  parentTaskId:
    state.pendingParentTaskId ?? state.editingTask?.parentTaskId ?? null,
  modalKind: 'task'
});

const getSubtaskDraftContext = (): ITaskDraftContext => ({
  projectId: projectId.value,
  columnId: state.subtaskColumnId,
  taskId: state.subtaskEditingTask?.id ?? null,
  parentTaskId:
    state.pendingParentTaskId ?? state.subtaskEditingTask?.parentTaskId ?? null,
  modalKind: 'subtask'
});

const clearDraftSilently = async (context: ITaskDraftContext) => {
  try {
    await deleteTaskDraft(context);
  } catch {
    // ignore draft cleanup errors
  }
};

const getInitials = (title: string): string => {
  const words = title.trim().split(/\s+/);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return title.charAt(0).toUpperCase();
};

/** Открывает существующее окно редактирования проекта только его создателю. */
const openProjectSettings = (): void => {
  // Повторяем проверку в обработчике, даже если кнопка уже скрыта в шаблоне.
  if (!canEditCurrentProject.value || !currentProject.value) return;
  state.isProjectSettingsOpen = true;
};

/** Закрывает окно редактирования текущего проекта. */
const closeProjectSettings = (): void => {
  state.isProjectSettingsOpen = false;
};

/** Переключает страницу на проект, выбранный в обязательном фильтре. */
const changeProject = async (nextProjectId: string): Promise<void> => {
  // Не выполняем навигацию для повреждённого или текущего значения.
  const normalizedProjectId = Number(nextProjectId);
  if (!Number.isInteger(normalizedProjectId) || normalizedProjectId <= 0) {
    filterState.projectId = String(projectId.value);
    return;
  }
  if (normalizedProjectId === projectId.value) return;

  // После навигации компонент восстановит локальные фильтры нового проекта.
  closeProjectSettings();

  const targetProject = projects.value.find(
    project => project.id === normalizedProjectId
  );
  await router.push({
    name: 'project',
    params: { id: normalizedProjectId },
    query: targetProject ? { title: targetProject.title } : undefined
  });
};

/** Сохраняет настройки проекта через тот же store, что и страница проектов. */
const handleSaveProject = async (form: IBoardProjectForm): Promise<void> => {
  if (state.isProjectSaving) return;

  // Клиент не отправляет изменение от пользователя, который не создал проект.
  if (!canEditCurrentProject.value) {
    showError('Редактировать проект может только его создатель');
    closeProjectSettings();
    return;
  }

  state.isProjectSaving = true;
  try {
    const result = await taskBoardProjectsStore.saveProject(
      form,
      projectId.value
    );
    if (!result.ok) {
      showError(result.message);
      return;
    }

    // Обновляем данные, которые используются карточками и фильтрами текущей доски.
    await taskBoardStore.loadProjectInfo(projectId.value);
    await taskBoardStore.loadProjectTags(projectId.value);
    filterState.tagIds = filterState.tagIds.filter(id =>
      projectTags.value.some(tag => tag.value === id)
    );

    // Заголовок в URL остаётся синхронизирован с новым названием.
    await router.replace({
      query: { ...route.query, title: form.name }
    });
    showWarnings(result.warnings);
    showSuccess(result.message);
    closeProjectSettings();
  } finally {
    state.isProjectSaving = false;
  }
};

/** Архивирует текущий проект и возвращает пользователя к списку проектов. */
const handleDeleteProject = async (id: number): Promise<void> => {
  // Не разрешаем вызвать действие через скрытое модальное окно.
  if (!canEditCurrentProject.value || id !== projectId.value) {
    showError('Архивировать проект может только его создатель');
    closeProjectSettings();
    return;
  }

  const result = await taskBoardProjectsStore.deleteProject(id);
  if (!result.ok) {
    showError(result.message);
    return;
  }

  showSuccess(result.message);
  closeProjectSettings();
  await router.replace({ name: 'projects' });
};

const openCreateBoard = () => {
  state.isCreateModalOpen = true;
};

const openEditBoard = (board: ITaskBoardBoard) => {
  state.editingBoard = {
    id: board.id,
    title: board.title,
    createdAt: board.createdAt,
    startDate: board.startDate,
    endDate: board.endDate
  };
  state.isEditModalOpen = true;
};

const closeEditModal = () => {
  state.isEditModalOpen = false;
  state.editingBoard = null;
};

const handleCreateBoard = async (form: {
  name: string;
  startDate: Date | null;
  endDate: Date | null;
}) => {
  if (state.isBoardSaving) return;

  state.isBoardSaving = true;
  try {
    const result = await taskBoardStore.createBoard(form);
    if (!result.ok) {
      showError(result.message);
      return;
    }

    if (selectedBoardId.value) {
      boardSocket.joinBoard(selectedBoardId.value);
    }
    state.isCreateModalOpen = false;
  } finally {
    state.isBoardSaving = false;
  }
};

const handleUpdateBoard = async (form: {
  name: string;
  startDate: Date | null;
  endDate: Date | null;
}) => {
  if (!state.editingBoard || state.isBoardSaving) return;

  state.isBoardSaving = true;
  try {
    const result = await taskBoardStore.updateBoard(
      state.editingBoard.id,
      form
    );
    if (!result.ok) {
      showError(result.message);
      return;
    }

    closeEditModal();
  } finally {
    state.isBoardSaving = false;
  }
};

const handleDeleteBoard = async (id: number) => {
  const result = await taskBoardStore.deleteBoard(id);
  if (!result.ok) {
    showError(result.message);
    return;
  }

  if (selectedBoardId.value) {
    boardSocket.joinBoard(selectedBoardId.value);
  }

  closeEditModal();
};

const openAddColumn = async () => {
  state.isAddingColumn = true;
  state.newColumnTitle = '';
  await nextTick();
  addColumnInput.value?.focus();
};

const confirmAddColumn = async () => {
  const title = state.newColumnTitle.trim();
  if (!title) {
    cancelAddColumn();
    return;
  }

  // Убираем input до обновления колонок, чтобы текст и каретка не переехали.
  state.isAddingColumn = false;
  state.newColumnTitle = '';

  const result = await taskBoardStore.createColumn(title);
  if (!result.ok) {
    showError(result.message);
  }
};

const cancelAddColumn = () => {
  state.isAddingColumn = false;
  state.newColumnTitle = '';
};

// === Меню колонки ===
const toggleColumnMenu = (id: number, e: MouseEvent) => {
  e.stopPropagation();
  state.columnMenuId = state.columnMenuId === id ? null : id;
};

const setColumnColor = async (id: number, color: string) => {
  const col = taskBoardStore.columns.find(c => c.id === id);
  if (!col) return;
  const newColor = col.color === color ? '' : color;
  const result = await taskBoardStore.updateColumn(id, { color: newColor });
  if (!result.ok) {
    showError(result.message);
  }
};

const saveColumnTitle = async (id: number, newTitle: string) => {
  if (newTitle.trim()) {
    const result = await taskBoardStore.updateColumn(id, {
      title: newTitle.trim()
    });
    if (!result.ok) {
      showError(result.message);
    }
  }
  state.editingColumnId = null;
};

const deleteColumn = async (id: number) => {
  const result = await taskBoardStore.deleteColumn(id);
  if (!result.ok) {
    showError(result.message);
  }
  state.columnMenuId = null;
};

const askDeleteColumn = (id: number, title: string) => {
  state.deletingColumnId = id;
  state.deletingColumnTitle = title;
  state.isDeleteColumnConfirmOpen = true;
  state.columnMenuId = null;
};

const confirmDeleteColumn = () => {
  if (state.deletingColumnId !== null) {
    deleteColumn(state.deletingColumnId);
    state.deletingColumnId = null;
  }
  state.isDeleteColumnConfirmOpen = false;
};

const closeColumnMenu = () => {
  state.columnMenuId = null;
};

// === WebSocket ===
const boardSocket = useBoardSocket();
let projectLoadRequestId = 0;
let boardSwitchRequestId = 0;

/** Перепривязывает открытые окна к актуальному реактивному объекту задачи. */
const syncOpenTaskReference = (task: ITaskBoardTask): void => {
  // Родительское и дочернее окна могут быть открыты одновременно.
  if (state.editingTask?.id === task.id) {
    state.editingTask = task;
    state.taskColumnId = task.columnId;
  }
  if (state.subtaskEditingTask?.id === task.id) {
    state.subtaskEditingTask = task;
    state.subtaskColumnId = task.columnId;
  }
};

/** Применяет перемещение к открытой задаче, даже если её страница уже выгружена из store. */
const syncOpenTaskColumn = (taskId: number, columnId: number): void => {
  // Обновление выполняется на месте, чтобы ModalTask увидел изменение props.
  if (state.editingTask?.id === taskId) {
    state.editingTask.columnId = columnId;
    state.taskColumnId = columnId;
  }
  if (state.subtaskEditingTask?.id === taskId) {
    state.subtaskEditingTask.columnId = columnId;
    state.subtaskColumnId = columnId;
  }
};

/** Перечитывает с сервера только задачи, которые открыты во время восстановления связи. */
const refreshOpenTasks = async (): Promise<void> => {
  // Set исключает второй запрос, если обе ссылки временно указывают на одну задачу.
  const taskIds = [state.editingTask?.id, state.subtaskEditingTask?.id].filter(
    (taskId): taskId is number => Number.isInteger(taskId)
  );
  const uniqueTaskIds = [...new Set(taskIds)];
  const results = await Promise.all(
    uniqueTaskIds.map(taskId => taskBoardStore.fetchTaskById(taskId))
  );

  results.forEach(result => {
    // Ошибка одной модалки не отменяет успешную синхронизацию второй.
    if (result.ok && result.data?.task) {
      syncOpenTaskReference(result.data.task);
    } else if (!result.ok) {
      console.warn('[Доска] Не удалось обновить открытую задачу.', {
        message: result.message
      });
    }
  });
};

/** Регистрирует обработчики изменений текущей доски. */
function setupWsHandlers() {
  boardSocket.onUserAvailabilityChanged(data => {
    taskBoardStore.applyUserAvailabilityChanged(data);
    if (!data.ban) void taskBoardStore.loadUsers();
  });
  // Задачи
  boardSocket.onTaskCreated((task: any) => {
    taskBoardStore.applyTaskCreated(task);
  });

  boardSocket.onTaskUpdated((task: any) => {
    const updatedTask = taskBoardStore.applyTaskUpdated(task);
    syncOpenTaskReference(updatedTask);
  });

  boardSocket.onTaskDeleted((data: { id: number }) => {
    taskBoardStore.applyTaskDeleted(data);
  });

  boardSocket.onTaskMoved(data => {
    taskBoardStore.applyTaskMoved(data);
    syncOpenTaskColumn(data.taskId, data.toColumnId);
  });

  boardSocket.onTaskRelocated(data => {
    taskBoardStore.applyTaskRelocated(data);
  });

  // Колонки
  boardSocket.onColumnCreated((col: any) => {
    taskBoardStore.applyColumnCreated(col);
  });

  boardSocket.onColumnUpdated((col: any) => {
    taskBoardStore.applyColumnUpdated(col);
  });

  boardSocket.onColumnDeleted((data: { id: number }) => {
    taskBoardStore.applyColumnDeleted(data);
  });

  boardSocket.onColumnReordered((data: { ids: number[] }) => {
    taskBoardStore.applyColumnReordered(data);
  });

  boardSocket.onConnectionRestored(async () => {
    // Во время смены проекта новый HTTP-поток сам сформирует актуальное состояние.
    if (state.isInitialLoading || !selectedBoardId.value) {
      return;
    }

    // Повторный HTTP-запрос закрывает интервал событий, потерянных при разрыве.
    const capacities = Object.fromEntries(
      boardColumns.value.map(column => [
        column.id,
        Math.max(
          columnCapacities[column.id] || 1,
          getColumnPageState(column.id)?.loaded || 0
        )
      ])
    );
    const result = await taskBoardStore.reloadVisibleColumns(
      capacities,
      getTaskQueryFilters()
    );
    if (!result.ok) {
      showError(result.message);
      return;
    }

    // После успешной сверки пользователь снова может доверять данным на экране.
    await nextTick();
    await Promise.all(
      boardColumns.value.map(column => fillColumnViewport(column.id))
    );
    await refreshOpenTasks();
    await taskBoardStore.loadUsers();
    console.info('[Доска] Связь восстановлена, данные доски обновлены.');
  });
}

/** Загружает проект при первом открытии и после выбора в фильтре проектов. */
const loadProjectPage = async (targetProjectId: number): Promise<void> => {
  const requestId = ++projectLoadRequestId;
  // Смена проекта отменяет визуальное состояние переключения его досок.
  boardSwitchRequestId += 1;
  state.isBoardLoading = false;
  state.isInitialLoading = true;
  filterState.projectId = String(targetProjectId);
  boardSocket.leaveBoard();
  taskBoardStore.resetProjectState();

  try {
    // Некорректный id не должен запускать запросы и оставлять пустой экран проекта.
    if (!Number.isInteger(targetProjectId) || targetProjectId <= 0) {
      await leaveUnavailableProject(
        'Не удалось открыть проект: неверный адрес.'
      );
      return;
    }

    // Точечный запрос задачи запускается раньше загрузки окружения проекта.
    const initialRouteTaskId = getRouteTaskId();
    let linkedTaskPromise = openTaskFromRoute(initialRouteTaskId, false);
    let linkedTaskRequestId = taskLinkRequestId;

    // Список проектов нужен обязательному фильтру и проверке создателя.
    const projectsResult = await taskBoardProjectsStore.fetchProjects();
    if (!projectsResult.ok) {
      showError(projectsResult.message);
    }
    if (requestId !== projectLoadRequestId) return;

    const infoResult = await taskBoardStore.loadProjectInfo(targetProjectId);
    if (!infoResult.ok) {
      // Информация о проекте обязательна, дальнейшая загрузка бессмысленна.
      await leaveUnavailableProject(infoResult.message);
      return;
    }
    if (requestId !== projectLoadRequestId) return;

    const tagsResult = await taskBoardStore.loadProjectTags(targetProjectId);
    if (!tagsResult.ok) {
      showError(tagsResult.message);
    }

    const usersResult = await taskBoardStore.loadUsers();
    if (!usersResult.ok) {
      // Список пользователей не блокирует просмотр, но ошибка должна быть заметна.
      showError(usersResult.message);
    }

    const boardsResult = await taskBoardStore.loadBoardsPage(
      targetProjectId,
      1,
      true
    );
    if (!boardsResult.ok) {
      // Без досок раздел неработоспособен — возвращаемся на безопасную страницу.
      await leaveUnavailableProject(boardsResult.message);
      return;
    }
    if (requestId !== projectLoadRequestId) return;

    // Если query изменился во время загрузки проекта, открываем только последнюю задачу.
    const activeRouteTaskId = getRouteTaskId();
    if (activeRouteTaskId !== initialRouteTaskId) {
      linkedTaskPromise = openTaskFromRoute(activeRouteTaskId, false);
      linkedTaskRequestId = taskLinkRequestId;
    }
    const linkedTaskLookup = await linkedTaskPromise;
    if (requestId !== projectLoadRequestId) return;

    // Модалка уже открыта; теперь можно спокойно подготовить её доску в фоне экрана.
    if (linkedTaskLookup) {
      await prepareLinkedTaskBoard(linkedTaskLookup, linkedTaskRequestId);
      if (requestId !== projectLoadRequestId) return;
    }

    // После загрузки переключаем WebSocket на выбранную доску нового проекта.
    if (selectedBoardId.value) {
      boardSocket.joinBoard(selectedBoardId.value);
    }

    // Показываем каркас страницы до загрузки карточек, чтобы измерить viewport.
    state.isInitialLoading = false;
    await nextTick();
    setupViewportObserver();
    await initializeViewportLoading();
  } finally {
    // Устаревший запрос не должен скрывать loader более нового проекта.
    if (requestId === projectLoadRequestId) {
      state.isInitialLoading = false;
    }
  }
};

onMounted(async () => {
  document.addEventListener('click', closeColumnMenu);
  // WebSocket создаётся один раз, а при смене проекта меняется только комната.
  boardSocket.connect();
  setupWsHandlers();
  await loadProjectPage(projectId.value);
});
onUnmounted(() => {
  // Очищаем DOM-наблюдатели и отложенный поиск вместе со страницей.
  document.removeEventListener('click', closeColumnMenu);
  viewportResizeObserver?.disconnect();
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer);
  }
});

watch(
  () => route.params.id,
  async value => {
    // Vue Router переиспользует компонент для другого id, поэтому перезагружаем данные.
    await loadProjectPage(Number(value));
  }
);

watch(
  () => route.query.task,
  async () => {
    // Во время загрузки инвалидируем старый ответ; loadProjectPage откроет актуальную ссылку.
    if (state.isInitialLoading) {
      taskLinkRequestId += 1;
      return;
    }
    await openTaskFromRoute(getRouteTaskId());
  }
);

// === Drag & Drop колонок ===
const onDragStart = (id: number, e: DragEvent) => {
  if (!state.canDrag) {
    e.preventDefault();
    return;
  }
  state.draggedId = id;
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move';
  }
};

const onDragEnd = () => {
  state.draggedId = null;
  state.dragOverId = null;
  state.canDrag = false;
};

const onDragOver = (id: number) => {
  if (state.draggedId !== null && state.draggedId !== id) {
    state.dragOverId = id;
  }
};

const onDrop = async (targetId: number) => {
  if (state.draggedId === null || state.draggedId === targetId) return;
  const draggedId = state.draggedId;
  state.draggedId = null;
  state.dragOverId = null;
  state.canDrag = false;

  const result = await taskBoardStore.reorderColumns(draggedId, targetId);
  if (!result.ok) {
    showError(result.message);
  }
};

// === Drag & Drop задач между колонками и внутри ===
const onTaskDragStart = (task: ITaskBoardTask, event: DragEvent) => {
  state.draggedTask = task;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(task.id));
  }
};

const onTaskDragEnd = () => {
  state.draggedTask = null;
  state.taskDragOverColumnId = null;
  state.taskDropTarget = null;
};

const onTaskDragOverBody = (columnId: number, event: DragEvent) => {
  if (!state.draggedTask) return;
  event.preventDefault();
  state.taskDragOverColumnId = columnId;

  const columnBody = event.currentTarget as HTMLElement;
  const wrappers = Array.from(
    columnBody.querySelectorAll<HTMLElement>('.task-card-wrapper')
  );
  const visibleTasks = getVisibleColumnTasks(columnId);
  const nextTaskIndex = wrappers.findIndex(
    wrapper => event.clientY < wrapper.getBoundingClientRect().top
  );
  const nextTask = visibleTasks[nextTaskIndex];

  // Над первой карточкой и в промежутках вставляем перед следующей карточкой.
  // Свободная область после последней карточки по-прежнему означает конец.
  state.taskDropTarget = nextTask
    ? { columnId, taskId: nextTask.id, position: 'before' }
    : null;
};

const onTaskDragOverCard = (
  columnId: number,
  taskId: number,
  event: DragEvent
) => {
  if (!state.draggedTask) return;
  event.preventDefault();
  state.taskDragOverColumnId = columnId;

  const el = event.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  const midY = rect.top + rect.height / 2;
  let position: 'before' | 'after' = event.clientY < midY ? 'before' : 'after';

  if (state.draggedTask.columnId === columnId) {
    const columnTasks = getColumnTasks(columnId);
    const draggedIndex = columnTasks.findIndex(
      task => task.id === state.draggedTask?.id
    );
    const targetIndex = columnTasks.findIndex(task => task.id === taskId);

    // Для сортировки внутри колонки не требуем попадания в половину карточки:
    // движение вверх ставит перед целью, движение вниз — после неё.
    if (draggedIndex >= 0 && targetIndex >= 0) {
      position = draggedIndex > targetIndex ? 'before' : 'after';
    }
  }

  state.taskDropTarget = { columnId, taskId, position };
};

const onTaskDragLeave = (columnId: number, event: DragEvent) => {
  const relatedTarget = event.relatedTarget as HTMLElement | null;
  const currentTarget = event.currentTarget as HTMLElement;
  if (relatedTarget && currentTarget.contains(relatedTarget)) return;
  if (state.taskDragOverColumnId === columnId) {
    state.taskDragOverColumnId = null;
    state.taskDropTarget = null;
  }
};

const onTaskDrop = async (columnId: number) => {
  if (!state.draggedTask) return;

  const draggedTask = state.draggedTask;
  const columnTasks = getColumnTasks(columnId);

  // Определяем позицию вставки
  let insertIndex = columnTasks.length; // по умолчанию в конец

  if (state.taskDropTarget && state.taskDropTarget.columnId === columnId) {
    const targetIndex = columnTasks.findIndex(
      task => task.id === state.taskDropTarget?.taskId
    );
    if (targetIndex >= 0) {
      insertIndex = targetIndex;
    }
    if (targetIndex >= 0 && state.taskDropTarget.position === 'after') {
      insertIndex += 1;
    }
  }

  // Убираем задачу из старого списка (если перенос внутри колонки — корректируем индекс)
  if (draggedTask.columnId === columnId) {
    const currentIdx = columnTasks.findIndex(t => t.id === draggedTask.id);
    if (currentIdx >= 0 && currentIdx < insertIndex) {
      insertIndex -= 1;
    }
  }

  state.draggedTask = null;
  state.taskDragOverColumnId = null;
  state.taskDropTarget = null;

  const result = await taskBoardStore.moveTaskOptimistic(
    draggedTask.id,
    columnId,
    insertIndex
  );
  if (!result.ok) {
    showError(result.message);
  }
};

const handleTaskFieldUpdate = async (
  taskId: number,
  field: string,
  value: unknown
) => {
  const result = await taskBoardStore.updateTaskFieldOptimistic(
    taskId,
    field,
    value
  );
  if (!result.ok) {
    showError(result.message);
  }
};

// === Задачи ===
const openCreateTask = (columnId: number) => {
  state.editingTask = null;
  state.taskColumnId = columnId;
  state.isTaskModalOpen = true;
};

const openEditTask = (task: ITaskBoardTask) => {
  void openTaskModal(task);
};

const closeTaskModal = () => {
  void closeTaskLinkModal('task');
};

/** Сохраняет задачу и блокирует повторную отправку до ответа API. */
const handleCreateTask = async (payload: ITaskSavePayload): Promise<void> => {
  if (state.isTaskSaving) {
    return;
  }

  state.isTaskSaving = true;
  const columnId = payload.columnId as number;
  const targetLocation = payload.location;
  const targetColumnId = targetLocation.columnId || columnId;
  const isCrossProject = targetLocation.projectId !== projectId.value;
  const taskPayload: ITaskFormPayload = {
    title: payload.title,
    // Для существующей задачи не отправляем нетронутое описание.
    ...(!state.editingTask || payload.descriptionChanged
      ? { description: payload.description }
      : {}),
    priority: payload.priority,
    approvalStatus: payload.approvalStatus,
    dueDate: payload.dueDate,
    assigneeIds: payload.assigneeIds || [],
    tags: isCrossProject ? [] : payload.tags || []
  };

  const draftContext = getTaskDraftContext();

  try {
    const result = state.editingTask
      ? await taskBoardStore.updateTask(state.editingTask.id, taskPayload)
      : state.pendingParentTaskId || payload.parentTaskId
        ? await taskBoardStore.createSubtask(
            Number(state.pendingParentTaskId || payload.parentTaskId),
            taskPayload
          )
        : await taskBoardStore.createTask(targetColumnId, taskPayload);

    if (!result.ok) {
      showError(result.message);
      return;
    }

    if (state.editingTask && state.editingTask.columnId !== targetColumnId) {
      const moveResult = await taskBoardStore.relocateTask(
        state.editingTask.id,
        targetColumnId,
        targetLocation.boardId
      );
      if (!moveResult.ok) {
        showError(moveResult.message);
        return;
      }
    }

    if (payload.locationFallbackUsed) {
      showWarning(
        'Выбрана не вся цепочка расположения. Расположение задачи не изменилось.'
      );
    }

    state.pendingParentTaskId = null;
    closeTaskModal();
    void clearDraftSilently(draftContext);
  } finally {
    state.isTaskSaving = false;
  }
};

const openSubtask = (taskId: number) => {
  const task = tasks.value.find(t => t.id === taskId);
  if (task) {
    void openTaskModal(task);
  }
};

const createSubtask = (parentTaskId: number) => {
  const parentTask = tasks.value.find(t => t.id === parentTaskId);
  if (!parentTask) return;
  if (parentTask.parentTaskId) {
    showError('Для подзадачи нельзя создать вложенную подзадачу');
    return;
  }
  state.pendingParentTaskId = parentTaskId;
  state.subtaskEditingTask = null;
  state.subtaskColumnId = parentTask.columnId;
  state.isSubtaskModalOpen = true;
};

const closeSubtaskModal = () => {
  let fallbackTaskId: number | null = null;
  if (state.isTaskModalOpen) {
    fallbackTaskId = state.editingTask?.id ?? null;
  }

  if (fallbackTaskId) {
    void replaceTaskQuery(fallbackTaskId).then(() => {
      void closeTaskLinkModal('subtask', { syncUrl: false });
    });
    return;
  }

  void closeTaskLinkModal('subtask');
};

/** Возвращает задачу из текущей страницы или подгружает её иерархию по прямому ID. */
const ensureTaskLoaded = async (
  taskId: number
): Promise<ITaskBoardTask | null> => {
  // Уже загруженная карточка не требует дополнительного HTTP-запроса.
  const loadedTask = tasks.value.find(task => task.id === taskId);
  if (loadedTask) return loadedTask;

  const lookupResult = await taskBoardStore.fetchTaskById(taskId);
  if (!lookupResult.ok || !lookupResult.data) {
    // Ошибка объясняет, почему переход по номеру родителя не выполнен.
    showError(lookupResult.message);
    return null;
  }

  // Добавляем только отсутствующие элементы, сохраняя текущие реактивные ссылки.
  const missingTasks = lookupResult.data.tasks.filter(
    task => !tasks.value.some(loaded => loaded.id === task.id)
  );
  taskBoardStore.tasks.push(...missingTasks);
  return tasks.value.find(task => task.id === taskId) || lookupResult.data.task;
};

/** Открывает родительскую задачу, даже если она находится за пределами загруженной страницы. */
const openParentTask = async (parentId: number): Promise<void> => {
  // Новый родитель мог быть выбран из полного списка доски и ещё не попасть в колонку.
  const parent = await ensureTaskLoaded(parentId);
  if (!parent) return;

  if (state.editingTask?.id === parentId) {
    // Возвращаемся из подзадачи в уже открытого родителя без дублирования модалки.
    void replaceTaskQuery(parentId);
    closeSubtaskModal();
    return;
  }

  // Любой корневой родитель открывается как основная задача, а не как вложенная модалка.
  await openTaskModal(parent);
};

/** Сохраняет подзадачу и блокирует повторную отправку до ответа API. */
const handleSaveSubtask = async (payload: ITaskSavePayload): Promise<void> => {
  if (state.isSubtaskSaving) {
    return;
  }

  state.isSubtaskSaving = true;
  const subtaskPayload: ITaskFormPayload = {
    title: payload.title,
    // Для существующей подзадачи не отправляем нетронутое описание.
    ...(!state.subtaskEditingTask || payload.descriptionChanged
      ? { description: payload.description }
      : {}),
    priority: payload.priority,
    approvalStatus: payload.approvalStatus,
    dueDate: payload.dueDate,
    assigneeIds: payload.assigneeIds || [],
    tags: payload.tags || []
  };

  const draftContext = getSubtaskDraftContext();
  const editingSubtaskId = state.subtaskEditingTask?.id ?? null;
  const previousColumnId = state.subtaskEditingTask?.columnId ?? null;
  const targetColumnId = payload.location.columnId || previousColumnId;

  try {
    const result = state.subtaskEditingTask
      ? await taskBoardStore.updateTask(
          state.subtaskEditingTask.id,
          subtaskPayload
        )
      : await taskBoardStore.createSubtask(
          Number(state.pendingParentTaskId || payload.parentTaskId),
          subtaskPayload
        );

    if (!result.ok) {
      showError(result.message);
      return;
    }

    if (
      editingSubtaskId &&
      targetColumnId &&
      previousColumnId !== targetColumnId
    ) {
      const moveResult = await taskBoardStore.moveTaskOptimistic(
        editingSubtaskId,
        targetColumnId,
        0
      );
      if (!moveResult.ok) {
        showError(moveResult.message);
        return;
      }
    }

    if (payload.locationFallbackUsed) {
      showWarning(
        'Колонка выбрана не полностью. Расположение подзадачи не изменилось.'
      );
    }

    state.pendingParentTaskId = null;
    closeSubtaskModal();
    void clearDraftSilently(draftContext);
  } finally {
    state.isSubtaskSaving = false;
  }
};

const updateSubtaskField = async (
  taskId: number,
  field: string,
  value: unknown
) => {
  const task = tasks.value.find(t => t.id === taskId);
  if (task && field in task) {
    await handleTaskFieldUpdate(taskId, field, value);
  }
};

/** Изменяет родителя листовой задачи, не подменяя открытый контекст модальных окон. */
const handleTaskParentChange = async (
  taskId: number,
  parentTaskId: number
): Promise<void> => {
  const task = tasks.value.find(item => item.id === taskId);
  if (!task) {
    showError('Задача не найдена');
    return;
  }

  // Клиент повторяет главное бизнес-ограничение до отправки запроса.
  if (tasks.value.some(item => item.parentTaskId === taskId)) {
    showError('Нельзя изменить родителя задачи, у которой есть подзадачи');
    return;
  }

  const hadParent = Boolean(task.parentTaskId);
  const result = await taskBoardStore.changeTaskParent(taskId, parentTaskId);
  if (!result.ok || !result.data) {
    showError(result.message);
    return;
  }

  showSuccess(
    hadParent ? 'Родительская задача изменена' : 'Задача прикреплена'
  );
};

/** Разводит выбор нового родителя и подтверждаемый сценарий открепления. */
const requestTaskParentChange = (
  taskId: number,
  parentTaskId: number | null
): void => {
  if (parentTaskId === null) {
    // Существующее подтверждение открепления остаётся обязательным.
    askDetachTask(taskId);
    return;
  }

  // Прикрепление выполняется сразу после явного выбора задачи в фильтре.
  void handleTaskParentChange(taskId, parentTaskId);
};

const handleDetachSubtask = async (taskId: number) => {
  const task = tasks.value.find(item => item.id === taskId);
  if (!task?.parentTaskId) {
    showError('Подзадача не найдена');
    return;
  }

  const result = await taskBoardStore.detachSubtask(taskId);
  if (!result.ok) {
    showError(result.message);
    return;
  }

  state.pendingParentTaskId = null;
  const detachedTask =
    tasks.value.find(item => item.id === taskId) || result.data;

  if (!detachedTask) {
    showError('Не удалось открыть откреплённую задачу');
    return;
  }

  await openTaskModal(detachedTask);
};

const askDetachTask = (taskId: number) => {
  const task = tasks.value.find(item => item.id === taskId);
  if (!task?.parentTaskId) {
    showError('Подзадача не найдена');
    return;
  }
  if (tasks.value.some(item => item.parentTaskId === taskId)) {
    showError('Нельзя открепить задачу, у которой есть подзадачи');
    return;
  }

  state.detachingTaskId = taskId;
  if (state.isSubtaskModalOpen) {
    closeSubtaskModal();
  } else {
    closeTaskModal();
  }
  state.isDetachTaskConfirmOpen = true;
};

const closeDetachTaskConfirm = () => {
  state.isDetachTaskConfirmOpen = false;
  state.detachingTaskId = null;
};

const confirmDetachTask = async () => {
  if (state.detachingTaskId !== null) {
    await handleDetachSubtask(state.detachingTaskId);
  }

  closeDetachTaskConfirm();
};

const askDeleteTask = (taskNumber: number) => {
  state.deletingTaskNumber = taskNumber;
  if (state.isSubtaskModalOpen) {
    closeSubtaskModal();
  } else {
    closeTaskModal();
  }
  state.isDeleteTaskConfirmOpen = true;
};

const confirmDeleteTask = async () => {
  if (state.deletingTaskNumber !== null) {
    const task = tasks.value.find(
      t => t.taskNumber === state.deletingTaskNumber
    );
    if (task) {
      const result = await taskBoardStore.deleteTask(task.id);
      if (!result.ok) {
        showError(result.message);
      }
    }
  }
  state.isDeleteTaskConfirmOpen = false;
  state.deletingTaskNumber = null;
};
</script>

<style scoped>
:global(html:has(.project-page)),
:global(body:has(.project-page)) {
  overflow: hidden;
}

.project-page__initial-skeleton {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 100%;
  height: calc(100vh - 159px);
  box-sizing: border-box;
}

.project-page__initial-filters {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 50px;
  flex-shrink: 0;
  overflow: hidden;
}

.project-page__initial-filters > * {
  height: 40px;
  flex-shrink: 0;
  border-radius: 5px;
}

.project-page__initial-settings {
  width: 45px;
}

.project-page__initial-search {
  width: 220px;
}

.project-page__initial-filter {
  width: 175px;
}

.project-page__initial-project {
  width: 240px;
}

.project-page__initial-content {
  display: flex;
  gap: 10px;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.project-page__initial-sidebar {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  width: 263px;
  height: 100%;
  flex-shrink: 0;
  background: var(--surface-overlay);
  border-radius: 5px;
}

.project-page__initial-add-board {
  height: 40px;
  flex-shrink: 0;
  margin-bottom: 4px;
  border-radius: 5px;
}

.project-page__initial-columns {
  display: flex;
  gap: 12px;
  min-width: 0;
  flex: 1;
  overflow: hidden;
}

.project-page__initial-column,
.project-page__board-column-skeleton {
  width: 300px;
  height: 100%;
  flex-shrink: 0;
  border-radius: 5px;
}

.project-page__board-skeletons {
  display: flex;
  gap: 12px;
  height: 100%;
}

/* Основной контент */
.project-page {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  height: calc(100vh - 214px);
  margin-top: 5px;
  overflow: hidden;
}

/* Ареа колонок */
.project-page__columns {
  flex: 1;
  display: flex;
  gap: 12px;
  align-items: flex-start;
  height: 100%;
  margin-inline-end: -25px;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 4px;
  position: relative;
  z-index: 2;
}

.project-page__columns::-webkit-scrollbar {
  width: 0;
  height: 6px;
}

.project-page__columns::-webkit-scrollbar-button,
.project-page__columns::-webkit-scrollbar-button:single-button,
.project-page__columns::-webkit-scrollbar-button:horizontal:decrement,
.project-page__columns::-webkit-scrollbar-button:horizontal:increment {
  display: none !important;
  width: 0;
  height: 0;
  border: 0;
  background: transparent;
  -webkit-appearance: none;
}

.project-page__columns::-webkit-scrollbar-track {
  background: transparent;
}

.project-page__columns::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: rgba(117, 125, 138, 0.2);
  background: color-mix(
    in srgb,
    var(--text-light-color, #b8b8b8) 28%,
    transparent
  );
}

.project-page__columns::-webkit-scrollbar-thumb:hover {
  background: rgba(117, 125, 138, 0.25);
  background: color-mix(
    in srgb,
    var(--text-light-color, #b8b8b8) 35%,
    transparent
  );
}

@supports not selector(::-webkit-scrollbar) {
  .project-page__columns {
    scrollbar-width: thin;
    scrollbar-color: rgba(117, 125, 138, 0.25) transparent;
  }
}

.project-page__content-wrap {
  width: 263px;
  flex-shrink: 0;
  height: 100%;
  min-height: 0;
  position: relative;
  z-index: 1;
  background: var(--surface-overlay);
  border-radius: 5px;
  transition: width 0.25s ease;
}

.project-page__content-wrap--collapsed {
  width: 64px;
}

.project-page__content {
  width: 100%;
  flex-shrink: 0;
  box-sizing: border-box;
  background: var(--surface-input-primary);
  border-radius: 5px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  transition:
    padding 0.25s ease,
    background-color 0.25s ease;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.project-page__content::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
  background: transparent;
}

.project-page__content::-webkit-scrollbar-thumb {
  background: transparent;
}

.project-page__content--collapsed {
  padding: 10px 6px;
}

.project-page__collapse-button {
  position: absolute;
  right: -10px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  box-shadow: 0 0 22px 0 #00000012;
  border-radius: 50%;
  background-color: var(--surface-overlay);
  cursor: pointer;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 4;
  transition: all 0.2s ease;
  background-color: var(--surface-overlay);
  color: var(--text-primary);
}

.project-page__collapse-button:hover {
  background: var(--table-surface-hover);
}

/* Тулбар с кнопкой */
.project-page__toolbar {
  display: flex;
  align-items: center;
  width: 100%;
  height: 40px;
  flex-shrink: 0;
  transition: opacity 0.2s ease;
}

.project-page__toolbar--collapsed {
  justify-content: center;
}

.project-page__toolbar :deep(.button-yui-kit) {
  width: 100%;
  height: 40px;
  justify-content: center;
}

.project-page__toolbar
  :deep(.project-page__add-board-button--collapsed.button-yui-kit) {
  width: 40px;
  min-width: 40px;
  padding-inline: 0;
  gap: 0 !important;
}

/* Список досок */
.project-page__boards {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 8px;
  padding-bottom: 11px;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  transition: opacity 0.2s ease;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.project-page__board-skeleton {
  width: 100%;
  min-height: 65px;
  flex-shrink: 0;
  border-radius: 5px;
}

.project-page__content--collapsed .project-page__board-skeleton {
  width: 40px;
  min-height: 40px;
}

.project-page__content--collapsed .project-page__boards {
  align-self: center;
  width: 40px;
}

.project-page__boards::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
  background: transparent;
}

.project-page__boards::-webkit-scrollbar-thumb {
  background: transparent;
}

/* Карточка доски */
.board-item {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 100%;
  height: 65px;
  background: var(--surface-input-secondary);
  border-radius: 5px;
  border: 1px solid transparent;
  padding: 10px;
  cursor: pointer;
  transition: border-color 0.15s;
  box-sizing: border-box;
}

.board-item--collapsed {
  align-items: center;
  justify-content: center;
  width: 40px;
  min-width: 40px;
  height: 40px;
  padding: 10px;
}

.board-item:hover {
  border-color: var(--border-hover);
}

.board-item--active {
  border-color: var(--border-hover);
}

.board-item--drag-over {
  border-color: #4d8cf5;
  background: #eef4ff;
}

.board-item--active .board-item__menu-btn {
  opacity: 0;
}

/* Заголовок карточки */
.board-item__header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.board-item--collapsed .board-item__header {
  justify-content: center;
  width: 100%;
  margin: 0;
}

/* Аватар-буква */
.board-item__avatar {
  width: 25px;
  height: 20px;
  border-radius: 5px;
  background: var(--surface-brand);
  color: var(--text-link);
  font-size: 10px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding: 2.5px;
  letter-spacing: 0.5px;
  box-sizing: border-box;
}

.board-item__title {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.board-item__menu-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.15s;
  border-radius: 4px;
  flex-shrink: 0;
  margin-left: auto;
}

.board-item:hover .board-item__menu-btn {
  opacity: 1;
}

.board-item__menu-btn:hover {
  background: var(--surface-input-secondary);
}

/* Футер карточки */
.board-item__footer {
  display: flex;
  align-items: center;
  gap: 6px;
}

.board-item__date {
  font-size: 12px;
  color: var(--text-primary);
  background: var(--surface-overlay);
  border-radius: 5px;
  padding: 2px 4px;
}

.board-item__tasks {
  font-size: 12px;
  color: var(--text-secondary);
}

/* Пустое состояние */
.project-page__empty {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  padding: 32px;
  box-sizing: border-box;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-align: center;
}

.project-page__empty-icon {
  display: inline-flex;
  margin-bottom: 6px;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary, var(--text-secondary));
  filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.9));
  opacity: 0.28;
}

.project-page__empty-title {
  margin: 0;
  color: var(--text-secondary, var(--text-secondary));
  font-size: 18px;
  font-weight: 500;
  line-height: 24px;
  opacity: 0.56;
  text-shadow:
    0 1px 0 rgba(255, 255, 255, 0.95),
    0 -1px 0 rgba(24, 24, 24, 0.06);
  text-wrap: balance;
}

.project-page__empty-description {
  max-width: 360px;
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 20px;
  opacity: 0.62;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.9);
}

/* === Колонки === */
.board-column {
  width: 300px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 100%;
  min-height: 0;
  transition: opacity 0.15s;
}

.board-column--add {
  height: auto;
}

.board-column--dragging {
  opacity: 0.4;
}

.board-column--drag-over > .board-column__header {
  outline: 2px solid var(--border-hover);
  outline-offset: 2px;
}

.board-column__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-shrink: 0;
  height: 50px;
  background: var(--surface-overlay);
  border-radius: 5px;
  padding: 0 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.board-column__header-info {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  gap: 8px;
}

.board-column__title-wrap {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  gap: 5px;
}

/* Сжимается только название, счётчик и кнопки сохраняют своё место. */
.board-column__title-tooltip {
  display: block;
  flex: 1;
  min-width: 0;
}

.board-column__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
  flex: 1;
  min-height: 0;
  padding-bottom: 2px;
  border-radius: 5px;
  border: 2px dashed transparent;
  overflow-y: auto;
  overscroll-behavior: contain;
  transition:
    background 0.15s,
    border-color 0.15s;
}

.board-column__body::-webkit-scrollbar {
  width: 3px;
}

.board-column__body::-webkit-scrollbar-button,
.board-column__body::-webkit-scrollbar-button:single-button,
.board-column__body::-webkit-scrollbar-button:vertical:decrement,
.board-column__body::-webkit-scrollbar-button:vertical:increment {
  display: none !important;
  width: 0;
  height: 0;
  border: 0;
  background: transparent;
  -webkit-appearance: none;
}

.board-column__body::-webkit-scrollbar-track {
  background: transparent;
}

.board-column__body::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: rgba(117, 125, 138, 0.2);
  background: color-mix(
    in srgb,
    var(--text-light-color, #b8b8b8) 28%,
    transparent
  );
}

.board-column__body::-webkit-scrollbar-thumb:hover {
  background: rgba(117, 125, 138, 0.25);
  background: color-mix(
    in srgb,
    var(--text-light-color, #b8b8b8) 35%,
    transparent
  );
}

@supports not selector(::-webkit-scrollbar) {
  .board-column__body {
    scrollbar-width: thin;
    scrollbar-color: rgba(117, 125, 138, 0.25) transparent;
  }
}

.board-column__body:empty {
  min-height: 102px;
}

.board-column__body--drag-over {
  background: rgba(156, 190, 255, 0.12);
  border-color: var(--border-hover);
}

.board-column__task-skeleton {
  width: 100%;
  min-height: 112px;
  flex-shrink: 0;
  border-radius: 5px;
}

/* Обёртка карточки для DnD */
.task-card-wrapper {
  position: relative;
}

.task-card-wrapper--drop-before::before {
  content: '';
  position: absolute;
  top: -4px;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--border-hover);
  border-radius: 2px;
  z-index: 5;
}

.task-card-wrapper--drop-after::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--border-hover);
  border-radius: 2px;
  z-index: 5;
}

.board-column__drag {
  color: var(--text-disabled);
  cursor: grab;
  flex-shrink: 0;

  &:active {
    cursor: grabbing;
  }
}

.board-column__title {
  flex: 1;
  font-size: 14px;
  font-weight: 400;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: text;
  padding: 8px 4px;
  margin: -8px 0;
  border-radius: 4px;
}

.board-column__title-input {
  flex: 1;
  font-size: 14px;
  font-weight: 400;
  color: var(--text-primary);
  border: 1px solid var(--text-brand, #548cf6);
  outline: none;
  background: transparent;
  padding: 7px 4px;
  margin: -8px 0;
  min-width: 0;
  border-radius: 4px;
}

.board-column__actions {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.board-column__tasks-count {
  color: var(--text-disabled);
  flex-shrink: 0;
}

.board-column__action-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  color: var(--text-disabled);
  transition:
    background 0.15s,
    color 0.15s;

  &:hover {
    background: var(--surface-input-secondary);
    color: var(--text-brand);
  }
}

/* Плашка «Добавить колонку» */
.board-column__add-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 50px;
  border-radius: 5px;
  border: 1px dashed var(--text-disabled);
  background: transparent;
  padding: 13px 15px;
  cursor: pointer;
  font-weight: 700;
  font-size: 14px;
  color: var(--text-disabled);
  transition:
    background 0.15s,
    border-color 0.15s,
    color 0.15s;
  box-sizing: border-box;
}

.board-column__add-btn:hover {
  background: var(--surface-overlay);
  border-color: var(--border-hover);
  color: var(--border-hover);
}

.board-column__add-icon {
  flex-shrink: 0;
  color: inherit;
}

/* Инпут создания колонки */
.board-column__add-input {
  width: 100%;
  height: 50px;
  border-radius: 5px;
  border: 1px solid var(--border-hover);
  background: var(--surface-overlay);
  padding: 13px 15px;
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
  outline: none;
  box-sizing: border-box;
  caret-color: var(--text-brand);
}

.board-column__add-input::placeholder {
  color: var(--text-disabled);
  font-weight: 400;
}

/* === Popover \u043d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438 \u043a\u043e\u043b\u043e\u043d\u043a\u0438 === */
.column-popover {
  position: relative;
  z-index: 100;
  background: var(--surface-overlay);
  border: none;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  min-width: 220px;
}

.column-popover__section-title {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.column-popover__colors {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 6px;
  margin-bottom: 12px;
}

.column-popover__color {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    transform 0.1s,
    box-shadow 0.1s;

  &:hover {
    transform: scale(1.15);
  }

  &.column-popover__color--active {
    outline: none;
  }
}

.column-popover__divider {
  border: none;
  border-top: 1px solid var(--border-table, #e8e8e8);
  margin: 0 0 10px;
}
</style>
