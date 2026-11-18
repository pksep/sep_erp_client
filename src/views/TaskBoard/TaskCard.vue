<template>
  <KanbanCard
    class="task-card"
    :class="{
      'task-card--list': view === 'list',
      'task-card--compact': hideBottom
    }"
    :data-testid="dataTestid"
    @click.capture="handleTaskFieldClickCapture"
    @keyup.capture="handleTaskFieldClickCapture"
  >
    <!-- Верхняя строка: номер, срок выполнения и исполнители. -->
    <div class="task-card__top">
      <span class="task-card__number">{{
        number ?? `${prefix}-${task?.taskNumber}`
      }}</span>
      <TaskCardDate
        v-if="
          showStartDate &&
          readOnly &&
          view === 'list' &&
          !hideBottom &&
          !summaryOnly &&
          task
        "
        class="task-card__date"
        data-testid="TaskCard-Metadata-StartDate"
        label="Дата начала работ"
        :date="task.startDate"
      />
      <TaskCardDate
        v-if="
          !hideBottom &&
          !summaryOnly &&
          (task?.dueDate || (showStartDate && task)) &&
          readOnly &&
          view === 'list'
        "
        class="task-card__date"
        data-testid="TaskCard-Metadata-DueDate"
        label="Требуемое время готовности"
        :date="task?.dueDate ?? null"
      />
      <div
        v-else-if="!hideBottom && !summaryOnly && task?.dueDate"
        class="task-card__date"
        :inert="props.readOnly || !fieldPermissions.canEditDueDate || undefined"
        @click.stop="handleTaskCalendarOpen"
      >
        <YCalendar
          v-permission-disabled="PROJECTS_PERMISSIONS.update"
          is-small
          :set-date="task.dueDate"
          @change="val => $emit('update:dueDate', val)"
        />
      </div>
      <YTooltip
        v-if="readOnly && view === 'list' && !summaryOnly && assignees.length"
        class="task-card__assignees"
        data-testid="TaskCard-Metadata-Assignees"
        position="bottom-center"
        size="small"
        type="black"
        :hint="`Исполнители: ${assignees.map(user => user.value).join(', ')}`"
      >
        <BoardUserFilter
          data-testid="TaskCard-Assignees"
          data-tour-id="TaskCard-Filter-Filtr1-1"
          variant="task-card"
          read-only
          :model-value="assigneeIdsModel"
          :options="users"
        />
      </YTooltip>
      <BoardUserFilter
        v-else-if="!summaryOnly && assignees.length"
        v-model="assigneeIdsModel"
        v-permission-disabled="PROJECTS_PERMISSIONS.update"
        class="task-card__assignees"
        data-testid="TaskCard-Assignees"
        data-tour-id="TaskCard-Filter-Filtr1-1"
        variant="task-card"
        :inert="
          props.readOnly ||
          props.assigneesReadOnly ||
          !fieldPermissions.canEditAssignees ||
          undefined
        "
        :options="users"
      />
    </div>

    <!-- Заголовок -->
    <div class="task-card__title">{{ title ?? task?.title }}</div>

    <div v-if="$slots.details" class="task-card__number">
      <slot name="details" />
    </div>

    <YBadges
      v-if="view === 'list' && columnStatus !== undefined"
      class="task-card__column-status"
      :text="statusOption?.label || 'Без статуса'"
      :type="
        statusOption
          ? BadgesTypeEnum[statusOption.type]
          : BadgesTypeEnum.disabled
      "
    />

    <!-- Нижняя строка: приоритет, теги и показатели задачи. -->
    <div
      v-if="!hideBottom"
      class="task-card__bottom"
      :inert="(props.readOnly && view !== 'list') || undefined"
    >
      <div class="task-card__bottom-left">
        <slot name="bottom-left">
          <!-- Приоритет -->
          <div
            v-if="task"
            class="task-card__priority"
            :inert="
              props.readOnly || !fieldPermissions.canEditAttributes || undefined
            "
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
            v-if="!summaryOnly && (task?.tags ?? tags)?.length"
            class="task-card__tags"
            :inert="
              props.readOnly || !fieldPermissions.canEditAttributes || undefined
            "
            @click.stop
          >
            <TaskTagsSelect
              v-permission-disabled="
                task ? PROJECTS_PERMISSIONS.update : undefined
              "
              fixed-dropdown
              :disabled="tagsReadOnly"
              :disallow-null="disallowNullTag"
              :model-value="task?.tags ?? tags"
              :options="tagOptions"
              :semantic-colors="Boolean(task)"
              :single="singleTag"
              @update:model-value="val => $emit('update:tags', val)"
            />
          </div>
        </slot>
      </div>

      <div class="task-card__bottom-right">
        <slot name="bottom-right">
          <span
            v-if="!summaryOnly && (task?.parentTaskId || subtaskCounter?.total)"
            class="task-card__subtasks"
            role="img"
            :aria-label="
              task?.parentTaskId
                ? 'Подзадача'
                : `Подзадачи: выполнено ${subtaskCounter?.completed} из ${subtaskCounter?.total}`
            "
          >
            <YIcon
              color="var(--text-secondary)"
              name="git-pull-request"
              :height="16"
              :width="16"
            />
            <span v-if="!task?.parentTaskId && subtaskCounter">
              {{ subtaskCounter.completed }}/{{ subtaskCounter.total }}
            </span>
          </span>
          <YTooltip
            v-if="!summaryOnly && task"
            class="task-card__comments"
            data-testid="TaskCard-Metadata-Comments"
            position="bottom-center"
            size="small"
            type="black"
            :hint="`Комментарии: ${task.commentsCount ?? 0}, новых: ${commentCounter?.unread ?? 0}`"
            :is-can-show="readOnly && view === 'list'"
          >
            <CommentCounter
              :total="task.commentsCount ?? 0"
              :unread="commentCounter?.unread ?? 0"
            />
          </YTooltip>
        </slot>
      </div>
    </div>
  </KanbanCard>
</template>

<script setup lang="ts">
import { KanbanCard } from '@pksep/erp-widgets';
import '@pksep/erp-widgets/styles';
import { computed } from 'vue';
import { BadgesTypeEnum } from '@pksep/yui';
import TaskPrioritySelect from '@/views/TaskBoard/TaskPrioritySelect.vue';
import TaskTagsSelect from '@/views/TaskBoard/TaskTagsSelect.vue';
import TaskCardDate from './TaskCardDate.vue';
import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';
import {
  useTaskBoardProjectsStore,
  type IBoardUserOption
} from '@/stores/task-board-projects';
import { getTaskFieldPermissions } from './utils/task-field-permissions';
import CommentCounter from '@/components/Comments/CommentCounter.vue';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { handleTaskCalendarOpen } from './utils/task-calendar-position';
import { handleTaskFieldClickCapture } from './utils/task-field-popovers';
import { COLUMN_STATUS_OPTIONS } from './utils/column-status';
import type { ITaskCardProps } from './interface/task-card';

// Старые потребители типов сохраняют прежний путь импорта.
export type { ITask, TagOption } from './interface/task-card';

const props = withDefaults(defineProps<ITaskCardProps>(), {
  attributesOwnerOnly: true,
  hideBottom: false,
  summaryOnly: false,
  readOnly: false,
  assigneesReadOnly: false,
  tagsReadOnly: false,
  singleTag: false,
  disallowNullTag: false,
  tags: (): string[] => [],
  view: 'cards',
  prefix: 'PRJ',
  users: () => [],
  tagOptions: () => [],
  dataTestid: 'TaskCard'
});

const statusOption = computed(() =>
  COLUMN_STATUS_OPTIONS.find(option => option.value === props.columnStatus)
);

const emit = defineEmits<{
  (e: 'update:priority', value: string): void;
  (e: 'update:tags', value: string[]): void;
  (e: 'update:dueDate', value: Date | null): void;
  (e: 'update:assigneeIds', value: string[]): void;
}>();

const projectsStore = useTaskBoardProjectsStore();
const fieldPermissions = computed(() =>
  getTaskFieldPermissions(
    props.task,
    projectsStore.currentBoardUserId,
    props.attributesOwnerOnly
  )
);

const assigneeIdsModel = computed({
  get: (): string[] => props.task?.assigneeIds ?? props.assigneeIds ?? [],
  set: (value: string[]): void => emit('update:assigneeIds', value)
});

/**
 * Сопоставляет идентификаторы исполнителей с данными пользователей и аватарами.
 */
const assignees = computed(() =>
  assigneeIdsModel.value
    // Сохраняем порядок исполнителей из задачи.
    .map(id => props.users.find(user => user.key === id))
    // Не показываем удаленных или недоступных пользователей.
    .filter((user): user is IBoardUserOption => Boolean(user))
);
</script>

<style scoped>
/* Как у автора проекта: стандартная подсказка остаётся чёрной в обеих темах. */
:global(
    .tooltip-yui-kit__hint.tooltip-yui-kit__hint_black[data-testid^='TaskCard-Metadata-']
  ) {
  --tooltip-background-color: var(--text-black);
  --tooltip-color: var(--text-white);
}

.task-card.task-card--compact {
  min-height: 0;
}

/* === Top === */
.task-card__top {
  gap: 6px;
  flex-wrap: wrap;
}

.task-card__top > .task-card__number {
  margin-right: auto;
}

.task-card__bottom-right {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 5px;
  margin-left: auto;
}

.task-card__subtasks,
.task-card__comments {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  gap: 5px;
  min-height: 20px;
  padding: 0 5px;
  box-sizing: border-box;
  border: 0.5px solid var(--border-table);
  border-radius: 5px;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 16px;
  white-space: nowrap;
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
/* === Bottom === */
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

.task-card__tags :deep(.tags-select) {
  min-width: 0;
  max-width: 100%;
}

.task-card__tags :deep(.tags-select__trigger) {
  min-width: 0;
  max-width: 100%;
  height: 20px;
  padding: 0 4px;
  border-radius: 5px;
  background: var(--surface-overlay, #f8f9fd);
  border: none;
  gap: 3px;
  min-height: auto;
}

.task-card__tags :deep(.tags-select__trigger > .tags-select__badge) {
  min-width: 0;
}

.task-card__tags :deep(.tags-select__trigger > span.tags-select__badge),
.task-card__tags
  :deep(.tags-select__trigger > .tags-select__badge .badges-text) {
  overflow: hidden;
  text-overflow: ellipsis;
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
/* Модификатор сильнее базового KanbanCard при любом порядке CSS-чанков сборки. */
.task-card.task-card--list {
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

.task-card.task-card--list:hover {
  box-shadow: none;
}

.task-card.task-card--list .task-card__top,
.task-card.task-card--list .task-card__bottom,
.task-card.task-card--list .task-card__bottom-left,
.task-card.task-card--list .task-card__bottom-right {
  display: contents;
}

/* Один штатный редактор приоритета: в строке он предшествует номеру задачи. */
.task-card.task-card--list .task-card__priority {
  order: 0;
  margin-right: 15px;
}

.task-card.task-card--list .task-card__number {
  order: 1;
  flex: 0 0 auto;
  margin-right: 15px;
  font-weight: 400;
  white-space: nowrap;
}

.task-card.task-card--list .task-card__title {
  order: 2;
  flex: 1;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-card.task-card--list .task-card__tags {
  order: 6;
  max-width: 140px;
  margin-left: 12px;
}

.task-card.task-card--list .task-card__date {
  order: 4;
  margin-left: 12px;
}

.task-card.task-card--list .task-card__subtasks {
  order: 5;
  margin-left: 12px;
}

.task-card.task-card--list .task-card__comments {
  order: 7;
  margin-left: 12px;
}

.task-card.task-card--list .task-card__assignees {
  order: 8;
  margin-left: 12px;
}

.task-card.task-card--list .task-card__column-status {
  order: 3;
  flex-shrink: 0;
  margin-left: 12px;
  white-space: nowrap;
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
