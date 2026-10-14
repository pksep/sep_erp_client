<template>
  <div
    class="task-card"
    :class="{ 'task-card--list': view === 'list' }"
    :data-testid="dataTestid"
    @click.capture="handleTaskFieldClickCapture"
    @keyup.capture="handleTaskFieldClickCapture"
  >
    <!-- Верхняя строка: номер + аватарки -->
    <div class="task-card__top">
      <span class="task-card__number">{{ prefix }}-{{ task.taskNumber }}</span>
      <BoardUserFilter
        v-if="!summaryOnly && assignees.length"
        v-model="assigneeIdsModel"
        v-permission-disabled="PROJECTS_PERMISSIONS.update"
        class="task-card__assignees"
        data-testid="TaskCard-Assignees"
        data-tour-id="TaskCard-Filter-Filtr1-1"
        variant="task-card"
        :inert="props.readOnly || !fieldPermissions.canEditFields || undefined"
        :options="users"
      />
    </div>

    <!-- Заголовок -->
    <div class="task-card__title">{{ task.title }}</div>

    <!-- Нижняя строка: приоритет + теги + дата -->
    <CommentCounter
      v-if="commentCounter"
      v-bind="commentCounter"
      class="task-card__comments"
    />
    <div class="task-card__bottom" :inert="props.readOnly || undefined">
      <div class="task-card__bottom-left">
        <!-- Приоритет -->
        <div
          class="task-card__priority"
          :inert="!fieldPermissions.canEditFields || undefined"
          @click.stop
        >
          <TaskPrioritySelect
            v-permission-disabled="PROJECTS_PERMISSIONS.update"
            fixed-dropdown
            :model-value="task.priority"
            :placeholder="task.priority ? '' : '—'"
            @update:model-value="val => $emit('update:priority', val)"
          />
        </div>

        <!-- Теги (только если есть выбранные) -->
        <div
          v-if="!summaryOnly && task.tags.length"
          class="task-card__tags"
          :inert="!fieldPermissions.canEditFields || undefined"
          @click.stop
        >
          <TaskTagsSelect
            v-permission-disabled="PROJECTS_PERMISSIONS.update"
            fixed-dropdown
            :model-value="task.tags"
            :options="tagOptions"
            @update:model-value="val => $emit('update:tags', val)"
          />
        </div>
      </div>

      <!-- Дата -->
      <div
        v-if="!summaryOnly && task.dueDate"
        class="task-card__date"
        :inert="!fieldPermissions.canEditDueDate || undefined"
        @click.stop="handleTaskCalendarOpen"
      >
        <YCalendar
          v-permission-disabled="PROJECTS_PERMISSIONS.update"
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
import {
  useTaskBoardProjectsStore,
  type IBoardUserOption
} from '@/stores/task-board-projects';
import { getTaskFieldPermissions } from './utils/task-field-permissions';
import CommentCounter from '@/components/Comments/CommentCounter.vue';
import type { ICommentCounter } from '@/components/Comments/interfaces/comment-counter';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import type { TTaskBoardView } from './interface/task-board-view';
import { handleTaskCalendarOpen } from './utils/task-calendar-position';
import { handleTaskFieldClickCapture } from './utils/task-field-popovers';
import type { TTaskAttributeValues } from './interface/task-attribute';
import type { ITaskEntity } from './interface/task-entity';

export interface ITask {
  linkedEntity?: ITaskEntity | null;
  createdById?: number;
  isArchived?: boolean;
  id: number;
  taskNumber: number;
  title: string;
  description: string;
  assigneeIds: string[];
  priority: string;
  tags: string[];
  dueDate: Date | null;
  startDate: Date;
  customAttributeValues: TTaskAttributeValues;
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
  commentCounter?: ICommentCounter;
  summaryOnly?: boolean;
  readOnly?: boolean;
  task: ITask;
  view?: TTaskBoardView;
  prefix?: string;
  users?: IBoardUserOption[];
  tagOptions?: TagOption[];
  dataTestid?: string;
}

const props = withDefaults(defineProps<IProps>(), {
  summaryOnly: false,
  readOnly: false,
  view: 'cards',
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
}>();

const projectsStore = useTaskBoardProjectsStore();
const fieldPermissions = computed(() =>
  getTaskFieldPermissions(props.task, projectsStore.currentBoardUserId)
);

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
  background: var(--surface-overlay, #fff);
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

.task-card__number {
  font-size: 12px;
  color: var(--text-secondary);
}

.task-card__avatars {
  display: flex;
  align-items: center;
  gap: 2px;
}

.task-card__avatar {
  width: 15px;
  height: 15px;
  border-radius: 2.5px;
  background: var(--table-surface-hover, #eef4ff);
  color: var(--text-link, #4880ff);
  font-size: 7px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  text-transform: uppercase;
}

.task-card__avatar-count {
  font-size: 8px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-left: 1px;
}

/* === Title === */
.task-card__title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary, #1a1a1a);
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
  background: var(--surface-input-secondary, #f8f9fd);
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
  color: var(--text-disabled);
  line-height: 20px;
}

.task-card__priority-dash {
  font-size: 12px;
  color: var(--text-disabled);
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
  background: var(--surface-overlay, #f8f9fd);
  border: none;
  gap: 3px;
  min-height: auto;
}

.task-card__tags :deep(.tags-select__trigger > .tags-select__badge) {
  padding: 2px 6px 3px;
  font-size: 12px;
  font-weight: 700;
  border-radius: 5px;
}

.task-card__tags :deep(.tags-select__trigger .tags-select__count) {
  font-size: 12px;
}

.task-card__tags :deep(.tags-select__clear) {
  display: none;
}

.task-card__tags :deep(.tags-select__placeholder) {
  font-size: 10px;
  padding: 0;
  background: none;
  color: var(--text-secondary);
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
  border: 0.5px solid var(--border-table);
  background: transparent;
  color: var(--text-secondary);
}

.task-card__date :deep(.date-picker-yui-kit__header-btn:hover) {
  background: var(--table-surface-hover, #f5f5f5);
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

/* Те же поля и редакторы в одной строке; высота не зависит от длины названия. */
.task-card--list {
  flex-direction: row;
  align-items: center;
  gap: 0;
  height: 50px;
  min-height: 50px;
  max-height: 50px;
  padding: 0 10px 0 16px;
  border-radius: 0;
  border-bottom: 1px solid var(--border-table, #e7e7e7);
}

.task-card--list .task-card__top,
.task-card--list .task-card__bottom,
.task-card--list .task-card__bottom-left {
  display: contents;
}

/* Один штатный редактор приоритета: в строке он предшествует номеру задачи. */
.task-card--list .task-card__priority {
  order: 0;
  margin-right: 15px;
}

.task-card--list .task-card__number {
  order: 1;
  flex: 0 0 auto;
  margin-right: 15px;
  font-weight: 400;
  white-space: nowrap;
}

.task-card--list .task-card__title {
  order: 2;
  flex: 1;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-card--list .task-card__tags {
  order: 3;
  max-width: 140px;
  margin-left: 12px;
}

.task-card--list .task-card__date {
  order: 4;
  margin-left: 12px;
}

.task-card--list .task-card__assignees {
  order: 5;
  margin-left: 12px;
}

.task-card--list .task-card__comments {
  order: 6;
  margin-left: 12px;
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
