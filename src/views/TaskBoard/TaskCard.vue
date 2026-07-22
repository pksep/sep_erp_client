<template>
  <div class="task-card" :data-testid="dataTestid">
    <!-- Верхняя строка: номер + аватарки -->
    <div class="task-card__top">
      <div class="task-card__identity">
        <button
          aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
          class="task-card__drag-handle"
          draggable="true"
          type="button"
          :aria-label="`Переместить задачу ${prefix}-${task.taskNumber}`"
          :data-task-drag-handle="task.id"
          @click.stop
          @dragend.stop="emit('dragend')"
          @dragstart.stop="emit('dragstart', $event)"
          @keydown="onDragHandleKeydown"
        >
          <YIcon name="move" :height="18" :width="18" />
        </button>
        <span class="task-card__number"
          >{{ prefix }}-{{ task.taskNumber }}</span
        >
      </div>
      <BoardUserFilter
        v-if="assignees.length"
        v-model="assigneeIdsModel"
        data-testid="TaskCard-Assignees"
        variant="task-card"
        :options="users"
      />
    </div>

    <!-- Заголовок -->
    <div class="task-card__title">{{ task.title }}</div>

    <!-- Нижняя строка: приоритет + теги + дата -->
    <div class="task-card__bottom">
      <div class="task-card__bottom-left">
        <!-- Приоритет -->
        <div class="task-card__priority" @click.stop>
          <TaskPrioritySelect
            fixed-dropdown
            :model-value="task.priority"
            :placeholder="task.priority ? '' : '—'"
            @update:model-value="val => $emit('update:priority', val)"
          />
        </div>

        <!-- Теги (только если есть выбранные) -->
        <div v-if="task.tags.length" class="task-card__tags" @click.stop>
          <TaskTagsSelect
            fixed-dropdown
            :model-value="task.tags"
            :options="tagOptions"
            @update:model-value="val => $emit('update:tags', val)"
          />
        </div>
      </div>

      <!-- Дата -->
      <div v-if="task.dueDate" class="task-card__date" @click.stop>
        <YCalendar
          is-small
          :set-date="task.dueDate"
          @change="val => $emit('update:dueDate', val)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import TaskPrioritySelect from '@/views/TaskBoard/TaskPrioritySelect.vue';
import TaskTagsSelect from '@/views/TaskBoard/TaskTagsSelect.vue';
import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';
import type { IBoardUserOption } from '@/stores/task-board-projects';

export interface ITask {
  id: number;
  taskNumber: number;
  title: string;
  description: string;
  assigneeIds: string[];
  priority: string;
  tags: string[];
  dueDate: Date | null;
  approvalStatus: string;
  columnId: number | null;
  order: number;
  parentTaskId: number | null;
}

export interface TagOption {
  value: string;
  label: string;
  color: string;
  bg: string;
}

interface IProps {
  task: ITask;
  prefix?: string;
  users?: IBoardUserOption[];
  tagOptions?: TagOption[];
  dataTestid?: string;
}

const props = withDefaults(defineProps<IProps>(), {
  prefix: 'PRJ',
  users: () => [],
  tagOptions: () => [],
  dataTestid: 'TaskCard'
});

const emit = defineEmits<{
  (e: 'update:priority', value: string): void;
  (e: 'update:tags', value: string[]): void;
  (e: 'update:dueDate', value: Date | null): void;
  (e: 'update:assigneeIds', value: string[]): void;
  (e: 'dragstart', value: DragEvent): void;
  (e: 'dragend'): void;
  (e: 'move-keyboard', value: 'up' | 'down' | 'left' | 'right'): void;
}>();

const onDragHandleKeydown = (event: KeyboardEvent) => {
  const directionByKey = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right'
  } as const;
  const direction = directionByKey[event.key as keyof typeof directionByKey];
  if (!direction) return;

  event.preventDefault();
  event.stopPropagation();
  emit('move-keyboard', direction);
};

const assigneeIdsModel = computed({
  get: () => props.task.assigneeIds,
  set: (value: string[]) => emit('update:assigneeIds', value)
});

/**
 * Сопоставляет идентификаторы исполнителей с данными пользователей и аватарами.
 */
const assignees = computed(() =>
  props.task.assigneeIds
    // Сохраняем порядок исполнителей из задачи.
    .map(id => props.users.find(user => user.key === id))
    // Не показываем удаленных или недоступных пользователей.
    .filter((user): user is IBoardUserOption => Boolean(user))
);
</script>

<style scoped>
.task-card {
  width: 100%;
  min-height: 102px;
  background: var(--white, #fff);
  padding: 10px;
  border-radius: 5px;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: box-shadow 0.15s;
  box-sizing: border-box;
  position: relative;
}

.task-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

/* === Top === */
.task-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.task-card__identity {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 4px;
}

.task-card__drag-handle {
  display: inline-flex;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: transparent;
  color: var(--text-neutral-color, #757d8a);
  cursor: grab;
  opacity: 0.65;
}

.task-card__drag-handle:hover {
  background: var(--primary-backgroundLight, #f8f9fd);
  opacity: 1;
}

.task-card__drag-handle:active {
  cursor: grabbing;
}

.task-card__drag-handle:focus-visible {
  outline: 2px solid var(--primary-active, #548cf6);
  outline-offset: 2px;
  opacity: 1;
}

.task-card__number {
  font-size: 12px;
  color: #757d8a;
}

/* === Title === */
.task-card__title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-black, #1a1a1a);
  margin-top: 10px;
  line-height: 1.4;
  word-break: break-word;
}

/* === Bottom === */
.task-card__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 10px;
  gap: 6px;
}

.task-card__bottom-left {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

/* === Приоритет (компакт) === */
.task-card__priority {
  display: flex;
  flex-shrink: 0;
}

.task-card__priority :deep(.priority-select__trigger) {
  height: 20px;
  min-width: 20px;
  padding: 0 4px;
  border-radius: 5px;
  background: var(--primary-backgroundLight, #f8f9fd);
  border: none;
  gap: 2px;
  align-items: center;
  overflow: visible;
}

/* Скрыть текст и clear только ВНУТРИ trigger */
.task-card__priority :deep(.priority-select__trigger .priority-select__badge) {
  display: none;
}

.task-card__priority :deep(.priority-select__trigger .priority-select__clear) {
  display: none;
}

.task-card__priority :deep(.priority-select__placeholder) {
  font-size: 13px;
  font-weight: 400;
  padding: 0 2px;
  background: none;
  color: #b8b8b8;
  line-height: 20px;
}

.task-card__priority-dash {
  font-size: 12px;
  color: #b8b8b8;
  line-height: 20px;
}

/* === Теги (компакт, стиль как у приоритета) === */
.task-card__tags {
  display: flex;
  align-items: center;
  min-width: 0;
}

.task-card__tags :deep(.tags-select__trigger) {
  height: 20px;
  padding: 0 4px;
  border-radius: 5px;
  background: var(--primary-backgroundLight, #f8f9fd);
  border: none;
  gap: 3px;
  min-height: auto;
}

.task-card__tags :deep(.tags-select__trigger > .tags-select__badge) {
  padding: 0;
  font-size: 10px;
  font-weight: 700;
  border-radius: 3px;
  background: none !important;
}

.task-card__tags :deep(.tags-select__trigger .tags-select__count) {
  font-size: 10px;
}

.task-card__tags :deep(.tags-select__count) {
  font-size: 10px;
}

.task-card__tags :deep(.tags-select__clear) {
  display: none;
}

.task-card__tags :deep(.tags-select__placeholder) {
  font-size: 10px;
  padding: 0;
  background: none;
  color: #757d8a;
}

/* === Дата (компакт) === */
.task-card__date {
  flex-shrink: 0;
}

.task-card__date :deep(.date-picker-yui-kit__header-btn) {
  height: 20px;
  padding: 0 6px;
  border-radius: 5px;
  font-size: 11px;
  gap: 4px;
  border: 0.5px solid #e7e7e7;
  background: transparent;
  color: #757d8a;
}

.task-card__date :deep(.date-picker-yui-kit__header-btn:hover) {
  background: var(--primary-hover-light-color, #f5f5f5);
}

.task-card__date :deep(.date-picker-yui-kit__header-btn .icon-yui-kit) {
  width: 12px;
  height: 12px;
}

.task-card__date :deep(.date-picker-close-yui-kit) {
  display: none;
}

.task-card__date :deep(.date-picker-yui-kit__header-btn__dash) {
  font-size: 11px;
}
</style>

<!-- Unscoped: :has() для поднятия z-index при открытом dropdown -->
<style>
.task-card:has(.priority-select__dropdown),
.task-card:has(.tags-select__dropdown),
.task-card:has(.date-picker-yui-kit) {
  z-index: 100;
}
</style>
