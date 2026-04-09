<template>
  <BasePage data-testid="ProjectPage">
    <template #title>{{ projectTitle }}</template>

    <template #default>
      <div class="project-page" data-testid="ProjectPage-Main">
        <!-- Правая панель (позже будет канбан) -->
        <div class="project-page__content">
          <!-- Кнопка добавить доску -->
          <div class="project-page__toolbar">
            <YButton
              data-testid="ProjectPage-AddBoardBtn"
              size="small"
              type="primary"
              @click="openCreateBoard"
            >
              <template v-slot:left-icon>
                <YIcon height="16" name="plus" width="16" />
              </template>
              Добавить доску
            </YButton>
          </div>

          <!-- Список досок -->
          <div class="project-page__boards" data-testid="ProjectPage-Boards">
            <div
              v-for="board in state.boards"
              :key="board.id"
              class="board-item"
              data-testid="ProjectPage-BoardItem"
              :class="{
                'board-item--active': state.selectedBoardId === board.id
              }"
              @click="selectBoard(board.id)"
            >
              <div class="board-item__header">
                <div class="board-item__avatar">
                  {{ getInitials(board.title) }}
                </div>
                <span class="board-item__title">{{ board.title }}</span>
                <button
                  class="board-item__menu-btn"
                  data-testid="ProjectPage-BoardEdit"
                  @click.stop="openEditBoard(board)"
                >
                  <YIcon
                    color="var(--text-neutral-color)"
                    name="editing"
                    :height="16"
                    :width="16"
                  />
                </button>
              </div>
              <div class="board-item__footer">
                <span class="board-item__date">{{
                  getBoardPeriod(board)
                }}</span>
                <span class="board-item__tasks"
                  >{{ board.tasksCount }} задач</span
                >
              </div>
            </div>

            <!-- Пустое состояние -->
            <div
              v-if="!state.boards.length"
              class="project-page__empty"
              data-testid="ProjectPage-Empty"
            >
              <span>Нет досок. Создайте первую доску.</span>
            </div>
          </div>
        </div>

        <!-- Ареа колонок -->
        <div class="project-page__columns" data-testid="ProjectPage-Columns">
          <!-- Колонка -->
          <div
            v-for="col in boardColumns()"
            :key="col.id"
            class="board-column"
            data-testid="ProjectPage-Column"
            :class="{
              'board-column--dragging': state.draggedId === col.id,
              'board-column--drag-over':
                state.dragOverId === col.id && state.draggedId !== col.id
            }"
            :draggable="state.canDrag"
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
              <!-- Иконка перетаскивания -->
              <YIcon
                class="board-column__drag"
                name="move"
                :height="24"
                :width="24"
                @mousedown="state.canDrag = true"
                @mouseup="state.canDrag = false"
              />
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
              <span
                v-else
                class="board-column__title"
                @click="state.editingColumnId = col.id"
              >
                {{ col.title }}
              </span>
              <!-- Кнопки справа -->
              <div class="board-column__actions">
                <button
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
                data-testid="ProjectPage-ColumnDelete"
                @click="askDeleteColumn(col.id, col.title)"
              />
            </div>

            <!-- Карточки задач -->
            <div
              class="board-column__body"
              :class="{
                'board-column__body--drag-over':
                  state.taskDragOverColumnId === col.id
              }"
              @dragleave="onTaskDragLeave(col.id, $event)"
              @dragover.prevent="onTaskDragOverBody(col.id, $event)"
              @drop.prevent="onTaskDrop(col.id)"
            >
              <div
                v-for="(task, idx) in getColumnTasks(col.id)"
                :key="task.id"
                class="task-card-wrapper"
                :class="{
                  'task-card-wrapper--drop-before':
                    state.taskDropTarget?.columnId === col.id &&
                    state.taskDropTarget?.index === idx &&
                    state.taskDropTarget?.position === 'before',
                  'task-card-wrapper--drop-after':
                    state.taskDropTarget?.columnId === col.id &&
                    state.taskDropTarget?.index === idx &&
                    state.taskDropTarget?.position === 'after'
                }"
                @dragover.prevent.stop="onTaskDragOverCard(col.id, idx, $event)"
              >
                <TaskCard
                  draggable="true"
                  :tag-options="tagOptions"
                  :task="task"
                  :users="usersOptions"
                  @click="openEditTask(task)"
                  @dragend="onTaskDragEnd"
                  @dragstart.stop="onTaskDragStart(task, $event)"
                  @update:due-date="val => (task.dueDate = val)"
                  @update:priority="val => (task.priority = val)"
                  @update:tags="val => (task.tags = val)"
                />
              </div>
            </div>
          </div>

          <!-- Плашка добавления колонки -->
          <div v-if="state.selectedBoardId" class="board-column">
            <!-- Режим ввода названия -->
            <input
              v-if="state.isAddingColumn"
              ref="addColumnInput"
              v-model="state.newColumnTitle"
              class="board-column__add-input"
              data-testid="ProjectPage-AddColumnInput"
              placeholder="Название колонки"
              @blur="cancelAddColumn"
              @keydown.enter="confirmAddColumn"
              @keydown.esc="cancelAddColumn"
            />
            <!-- Режим кнопки -->
            <button
              v-else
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
    <template #title>Удаление колонки</template>
    Вы уверены, что хотите удалить колонку «{{ state.deletingColumnTitle }}»?
  </ModalConfirm>

  <!-- ModalConfirm удаления задачи -->
  <ModalConfirm
    data-testid="ProjectPage-DeleteTaskConfirm"
    :open="state.isDeleteTaskConfirmOpen"
    @unmount-close="state.isDeleteTaskConfirmOpen = false"
    @unmount-confirm="confirmDeleteTask"
  >
    <template #title>Удалить Задачу</template>
    Вы уверены, что хотите удалить задачу №{{ state.deletingTaskNumber }}?
  </ModalConfirm>
  <ModalBoard
    data-testid="ProjectPage-CreateBoardModal"
    :open="state.isCreateModalOpen"
    @unmount-close="state.isCreateModalOpen = false"
    @unmount-save="handleCreateBoard"
  />

  <!-- Модал редактирования доски -->
  <ModalBoard
    data-testid="ProjectPage-EditBoardModal"
    :board="state.editingBoard"
    :open="state.isEditModalOpen"
    @unmount-close="closeEditModal"
    @unmount-delete="handleDeleteBoard"
    @unmount-save="handleUpdateBoard"
  />

  <!-- Модал создания/редактирования задачи -->
  <ModalTask
    data-testid="ProjectPage-CreateTaskModal"
    :all-tasks="state.tasks"
    :column-id="state.taskColumnId"
    :open="state.isTaskModalOpen"
    :tag-options="state.projectTags"
    :task="state.editingTask"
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
    :all-tasks="state.tasks"
    :column-id="state.subtaskColumnId"
    :open="state.isSubtaskModalOpen"
    :tag-options="state.projectTags"
    :task="state.subtaskEditingTask"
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
import { useRoute } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalBoard from '@/views/TaskBoard/ModalBoard.vue';
import ModalTask from '@/views/TaskBoard/ModalTask.vue';
import TaskCard from '@/views/TaskBoard/TaskCard.vue';
import type { ITask } from '@/views/TaskBoard/TaskCard.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import DeleteButton from '@/components/UI/DeleteButton.vue';

interface IColumn {
  id: number;
  title: string;
  color: string;
  boardId: number;
}

interface IBoard {
  id: number;
  title: string;
  createdAt: string;
  tasksCount: number;
  startDate: Date | null;
  endDate: Date | null;
}

const route = useRoute();

const projectTitle = (route.query.title as string) || 'Проект';
const projectId = route.params.id;

// Загрузка тегов проекта из localStorage
const loadProjectTags = () => {
  try {
    const saved = localStorage.getItem(`project_tags_${projectId}`);
    if (saved) {
      state.projectTags = JSON.parse(saved);
    }
  } catch {
    /* ignore */
  }
};

// Палитра цветов из дизайн-системы
const COLUMN_COLORS: { var: string; dark: boolean }[] = [
  // Яркие (тёмные — белая галочка)
  { var: 'var(--neutral-text, #757D8A)', dark: true },
  { var: 'var(--tag-pink, #FE3A8B)', dark: true },
  { var: 'var(--tag-purple, #793AFF)', dark: true },
  { var: 'var(--primary-active, #548CF6)', dark: true },
  { var: 'var(--tag-blue, #3AD8FF)', dark: true },
  { var: 'var(--semantic-success, #0FBE3F)', dark: true },
  { var: 'var(--tag-orange, #FFCC00)', dark: false },
  { var: 'var(--semantic-error, #FF6868)', dark: true },
  // Светлые (тёмная галочка)
  { var: 'var(--neutral-textLight, #B8B8B8)', dark: false },
  { var: 'var(--tag-pinkLight, #FEDAE9)', dark: false },
  { var: 'var(--tag-purpleLight, #D8C8FF)', dark: false },
  { var: 'var(--primary-background, #D6E4FF)', dark: false },
  { var: 'var(--tag-blueLight, #C8F8FF)', dark: false },
  { var: 'var(--table-green, #D8F2DA)', dark: false },
  { var: 'var(--table-avaActive, #FFEBC1)', dark: false },
  { var: 'var(--table-banActive, #FFD3CA)', dark: false }
];

const addColumnInput = ref<HTMLInputElement | null>(null);
const editColumnInput = ref<HTMLInputElement | null>(null);

const state = reactive({
  isCreateModalOpen: false,
  isEditModalOpen: false,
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
  taskColumnId: null as number | null,
  editingTask: null as ITask | null,
  pendingParentTaskId: null as number | null,
  // Стек подзадач — второй модал поверх родительского
  isSubtaskModalOpen: false,
  subtaskColumnId: null as number | null,
  subtaskEditingTask: null as ITask | null,
  isDeleteTaskConfirmOpen: false,
  deletingTaskNumber: null as number | null,
  draggedTask: null as ITask | null,
  taskDragOverColumnId: null as number | null,
  taskDropTarget: null as {
    columnId: number;
    index: number;
    position: 'before' | 'after';
  } | null,
  editingBoard: null as null | {
    id: number;
    title: string;
    createdAt: string;
    startDate: Date | null;
    endDate: Date | null;
  },
  selectedBoardId: 1 as number | null,
  columns: [] as IColumn[],
  tasks: [] as ITask[],
  boards: [
    {
      id: 1,
      title: '[Название]',
      createdAt: '2025-05-02',
      tasksCount: 0,
      startDate: new Date('2023-08-12'),
      endDate: null
    }
  ] as IBoard[],
  projectTags: [] as {
    value: string;
    label: string;
    color: string;
    bg: string;
  }[]
});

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

const usersOptions = [
  { key: 'user1', value: 'Перов Д.А.' },
  { key: 'user2', value: 'Иванов И.И.' },
  { key: 'user3', value: 'Петров П.А.' },
  { key: 'user4', value: 'Сидоров С.С.' }
];

const tagOptions = computed(() => state.projectTags);

const getColumnTasks = (columnId: number) =>
  state.tasks
    .filter(t => t.columnId === columnId && !t.parentTaskId)
    .sort((a, b) => a.order - b.order);

const boardColumns = () =>
  state.columns.filter(c => c.boardId === state.selectedBoardId);

const selectBoard = (id: number) => {
  state.selectedBoardId = id;
};

const formatDate = (dateStr: string | Date): string => {
  const d = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(2);
  return `${dd}.${mm}.${yy}`;
};

// Дата начала = startDate ?? createdAt; дата конца = endDate (если есть)
const getBoardPeriod = (board: IBoard): string => {
  const start = board.startDate ?? new Date(board.createdAt);
  const startStr = formatDate(start);
  if (board.endDate) {
    return `${startStr} - ${formatDate(board.endDate)}`;
  }
  return startStr;
};

const getInitials = (title: string): string => {
  const words = title.trim().split(/\s+/);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return title.charAt(0).toUpperCase();
};

const openCreateBoard = () => {
  state.isCreateModalOpen = true;
};

const openEditBoard = (board: IBoard) => {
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

const handleCreateBoard = (form: {
  name: string;
  startDate: Date | null;
  endDate: Date | null;
}) => {
  const createdAt = new Date().toISOString().slice(0, 10);
  state.boards.push({
    id: Date.now(),
    title: form.name,
    createdAt,
    tasksCount: 0,
    // Если пользователь сбросил дату начала — подставляем дату создания
    startDate: form.startDate ?? new Date(createdAt),
    endDate: form.endDate
  });
  state.isCreateModalOpen = false;
};

const handleUpdateBoard = (form: {
  name: string;
  startDate: Date | null;
  endDate: Date | null;
}) => {
  const board = state.boards.find(b => b.id === state.editingBoard!.id);
  if (board) {
    board.title = form.name;
    // Если сброшена дата начала — откатываемся к дате создания
    board.startDate = form.startDate ?? new Date(board.createdAt);
    board.endDate = form.endDate;
  }
  closeEditModal();
};

const handleDeleteBoard = (id: number) => {
  state.boards = state.boards.filter(b => b.id !== id);
  closeEditModal();
};

const openAddColumn = async () => {
  state.isAddingColumn = true;
  state.newColumnTitle = '';
  await nextTick();
  addColumnInput.value?.focus();
};

const confirmAddColumn = () => {
  const title = state.newColumnTitle.trim();
  if (title && state.selectedBoardId) {
    state.columns.push({
      id: Date.now(),
      title,
      color: '',
      boardId: state.selectedBoardId
    });
  }
  state.isAddingColumn = false;
  state.newColumnTitle = '';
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

const setColumnColor = (id: number, color: string) => {
  const col = state.columns.find(c => c.id === id);
  if (col) col.color = col.color === color ? '' : color;
};

const saveColumnTitle = (id: number, newTitle: string) => {
  const col = state.columns.find(c => c.id === id);
  if (col && newTitle.trim()) {
    col.title = newTitle.trim();
  }
  state.editingColumnId = null;
};

const deleteColumn = (id: number) => {
  state.columns = state.columns.filter(c => c.id !== id);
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

onMounted(() => {
  document.addEventListener('click', closeColumnMenu);
  loadProjectTags();
});
onUnmounted(() => document.removeEventListener('click', closeColumnMenu));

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

const onDrop = (targetId: number) => {
  if (state.draggedId === null || state.draggedId === targetId) return;
  const fromIndex = state.columns.findIndex(c => c.id === state.draggedId);
  const toIndex = state.columns.findIndex(c => c.id === targetId);
  if (fromIndex === -1 || toIndex === -1) return;
  const cols = [...state.columns];
  const [moved] = cols.splice(fromIndex, 1);
  cols.splice(toIndex, 0, moved);
  state.columns = cols;
  state.draggedId = null;
  state.dragOverId = null;
  state.canDrag = false;
};

// === Drag & Drop задач между колонками и внутри ===
const onTaskDragStart = (task: ITask, event: DragEvent) => {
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
  // Если нет drop target (курсор не над карточкой) — вставим в конец
};

const onTaskDragOverCard = (
  columnId: number,
  index: number,
  event: DragEvent
) => {
  if (!state.draggedTask) return;
  event.preventDefault();
  state.taskDragOverColumnId = columnId;

  const el = event.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  const midY = rect.top + rect.height / 2;
  const position = event.clientY < midY ? 'before' : 'after';

  state.taskDropTarget = { columnId, index, position };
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

const onTaskDrop = (columnId: number) => {
  if (!state.draggedTask) return;

  const draggedTask = state.draggedTask;
  const columnTasks = getColumnTasks(columnId);

  // Определяем позицию вставки
  let insertIndex = columnTasks.length; // по умолчанию в конец

  if (state.taskDropTarget && state.taskDropTarget.columnId === columnId) {
    insertIndex = state.taskDropTarget.index;
    if (state.taskDropTarget.position === 'after') {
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

  // Переносим задачу
  draggedTask.columnId = columnId;

  // Перестраиваем order
  const updatedColumnTasks = state.tasks
    .filter(t => t.columnId === columnId && t.id !== draggedTask.id)
    .sort((a, b) => a.order - b.order);

  updatedColumnTasks.splice(insertIndex, 0, draggedTask);
  updatedColumnTasks.forEach((t, i) => {
    t.order = i;
  });

  state.draggedTask = null;
  state.taskDragOverColumnId = null;
  state.taskDropTarget = null;
};

// === Задачи ===
const openCreateTask = (columnId: number) => {
  state.editingTask = null;
  state.taskColumnId = columnId;
  state.isTaskModalOpen = true;
};

const openEditTask = (task: ITask) => {
  state.editingTask = task;
  state.taskColumnId = task.columnId as number;
  state.isTaskModalOpen = true;
};

const closeTaskModal = () => {
  state.isTaskModalOpen = false;
  state.editingTask = null;
};

const handleCreateTask = (payload: Record<string, unknown>) => {
  const taskData = {
    title: payload.title as string,
    description: payload.description as string,
    assigneeIds: (payload.assigneeIds as string[]) || [],
    priority: (payload.priority as string) || '',
    tags: (payload.tags as string[]) || [],
    dueDate: (payload.dueDate as Date | null) || null,
    approvalStatus: (payload.approvalStatus as string) || '',
    columnId: payload.columnId as number | null,
    parentTaskId:
      state.pendingParentTaskId ||
      (payload.parentTaskId as number | null) ||
      null
  };

  if (state.editingTask) {
    // Редактирование — обновляем существующую задачу
    Object.assign(state.editingTask, taskData);
  } else {
    // Создание — добавляем новую
    const columnTasks = getColumnTasks(taskData.columnId as number);
    const newTask: ITask = {
      id: Date.now(),
      taskNumber: payload.taskNumber as number,
      order: columnTasks.length,
      ...taskData
    };
    state.tasks.push(newTask);
  }
  state.pendingParentTaskId = null;
  closeTaskModal();
};

const openSubtask = (taskId: number) => {
  const task = state.tasks.find(t => t.id === taskId);
  if (task) {
    // Открываем подзадачу в отдельном модале, родительский остается открытым
    state.subtaskEditingTask = task;
    state.subtaskColumnId = task.columnId;
    state.isSubtaskModalOpen = true;
  }
};

const createSubtask = (parentTaskId: number) => {
  const parentTask = state.tasks.find(t => t.id === parentTaskId);
  if (!parentTask) return;
  // Открываем модал создания в стеке, родительский остается открытым
  state.pendingParentTaskId = parentTaskId;
  state.subtaskEditingTask = null;
  state.subtaskColumnId = parentTask.columnId;
  state.isSubtaskModalOpen = true;
};

const closeSubtaskModal = () => {
  state.isSubtaskModalOpen = false;
  state.subtaskEditingTask = null;
  state.subtaskColumnId = null;
  state.pendingParentTaskId = null;
};

const openParentTask = (parentId: number) => {
  const parent = state.tasks.find(t => t.id === parentId);
  if (!parent) return;

  // Если родитель — это уже то что в основном модале, просто закрываем подзадачу
  if (state.editingTask?.id === parentId) {
    closeSubtaskModal();
    return;
  }

  // Если модал подзадачи открыт — меняем его на родителя
  if (state.isSubtaskModalOpen) {
    state.subtaskEditingTask = parent;
    state.subtaskColumnId = parent.columnId;
    return;
  }

  // Если это из основного модала — открываем родителя в основном
  state.editingTask = parent;
  state.taskColumnId = parent.columnId;
};

const handleSaveSubtask = (payload: Record<string, unknown>) => {
  const taskData = {
    title: payload.title as string,
    description: payload.description as string,
    assigneeIds: (payload.assigneeIds as string[]) || [],
    priority: (payload.priority as string) || '',
    tags: (payload.tags as string[]) || [],
    dueDate: (payload.dueDate as Date | null) || null,
    approvalStatus: (payload.approvalStatus as string) || '',
    columnId: payload.columnId as number | null,
    parentTaskId:
      state.pendingParentTaskId ||
      (payload.parentTaskId as number | null) ||
      null
  };

  if (state.subtaskEditingTask) {
    Object.assign(state.subtaskEditingTask, taskData);
  } else {
    const columnTasks = getColumnTasks(taskData.columnId as number);
    const newTask: ITask = {
      id: Date.now(),
      taskNumber: payload.taskNumber as number,
      order: columnTasks.length,
      ...taskData
    };
    state.tasks.push(newTask);
  }
  state.pendingParentTaskId = null;
  closeSubtaskModal();
};

const updateSubtaskField = (taskId: number, field: string, value: unknown) => {
  const task = state.tasks.find(t => t.id === taskId);
  if (task && field in task) {
    (task as any)[field] = value;
  }
};

const askDeleteTask = (taskNumber: number) => {
  state.deletingTaskNumber = taskNumber;
  closeTaskModal();
  state.isDeleteTaskConfirmOpen = true;
};

const confirmDeleteTask = () => {
  if (state.deletingTaskNumber !== null) {
    state.tasks = state.tasks.filter(
      t => t.taskNumber !== state.deletingTaskNumber
    );
  }
  state.isDeleteTaskConfirmOpen = false;
  state.deletingTaskNumber = null;
};
</script>

<style scoped>
/* Основной контент */
.project-page {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  height: calc(100vh - 159px);
  overflow: hidden;
}

/* Ареа колонок */
.project-page__columns {
  flex: 1;
  display: flex;
  gap: 12px;
  align-items: flex-start;
  height: 100%;
  overflow-x: auto;
  padding-bottom: 4px;
  position: relative;
  z-index: 2;
}

.project-page__content {
  width: 253px;
  flex-shrink: 0;
  background: var(--white);
  border-radius: 5px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  overflow-y: auto;
  position: relative;
  z-index: 1;
}

/* Тулбар с кнопкой */
.project-page__toolbar {
  display: flex;
  align-items: center;
  width: 100%;
  flex-shrink: 0;
}

.project-page__toolbar :deep(.button-yui-kit) {
  width: 100%;
  height: 40px;
  justify-content: center;
}

/* Список досок */
.project-page__boards {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-bottom: 11px;
}

/* Карточка доски */
.board-item {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  width: 100%;
  height: 65px;
  background: #f8f9fd;
  border-radius: 5px;
  border: 1px solid transparent;
  padding: 10px;
  cursor: pointer;
  transition: border-color 0.15s;
  box-sizing: border-box;
}

.board-item:hover {
  border-color: #9cbeff;
}

.board-item--active {
  border-color: #9cbeff;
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

/* Аватар-буква */
.board-item__avatar {
  width: 25px;
  height: 20px;
  border-radius: 5px;
  background: #d6e4ff;
  color: #407bff;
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
  color: var(--text-black);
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
  background: var(--background-light-color);
}

/* Футер карточки */
.board-item__footer {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-left: 33px;
}

.board-item__date {
  font-size: 12px;
  color: var(--text-black);
  background: var(--white);
  border-radius: 5px;
  padding: 2px 4px;
}

.board-item__tasks {
  font-size: 12px;
  color: #757d8a;
}

/* Пустое состояние */
.project-page__empty {
  padding: 40px 0;
  text-align: center;
  font-size: 14px;
  color: var(--text-neutral-color);
}

/* === Колонки === */
.board-column {
  width: 300px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: opacity 0.15s;
}

.board-column--dragging {
  opacity: 0.4;
}

.board-column--drag-over > .board-column__header {
  outline: 2px solid #9cbeff;
  outline-offset: 2px;
}

.board-column__header {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 50px;
  background: var(--white);
  border-radius: 5px;
  padding: 0 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.board-column__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
  flex: 1;
  min-height: 102px;
  border-radius: 5px;
  border: 2px dashed transparent;
  transition:
    background 0.15s,
    border-color 0.15s;
}

.board-column__body--drag-over {
  background: rgba(156, 190, 255, 0.12);
  border-color: #9cbeff;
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
  background: #9cbeff;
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
  background: #9cbeff;
  border-radius: 2px;
  z-index: 5;
}

.board-column__drag {
  color: #b8b8b8;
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
  color: var(--text-black);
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
  color: var(--text-black);
  border: 1px solid var(--primary-active, #548cf6);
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
  color: #b8b8b8;
  transition:
    background 0.15s,
    color 0.15s;

  &:hover {
    background: var(--background-light-color);
    color: var(--primary-color);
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
  border: 1px dashed #b8b8b8;
  background: transparent;
  padding: 13px 15px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 700;
  color: #b8b8b8;
  transition:
    background 0.15s,
    border-color 0.15s,
    color 0.15s;
  box-sizing: border-box;
}

.board-column__add-btn:hover {
  background: var(--white);
  border-color: #9cbeff;
  color: #9cbeff;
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
  border: 1px solid #9cbeff;
  background: var(--white);
  padding: 13px 15px;
  font-size: 14px;
  font-weight: 700;
  color: var(--text-black);
  outline: none;
  box-sizing: border-box;
  caret-color: var(--primary-color);
}

.board-column__add-input::placeholder {
  color: #b8b8b8;
  font-weight: 400;
}

/* === Popover \u043d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438 \u043a\u043e\u043b\u043e\u043d\u043a\u0438 === */
.column-popover {
  position: relative;
  z-index: 100;
  background: var(--white);
  border: none;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  min-width: 220px;
}

.column-popover__section-title {
  font-size: 13px;
  color: #757d8a;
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
  border-top: 1px solid var(--border-color, #e8e8e8);
  margin: 0 0 10px;
}
</style>
