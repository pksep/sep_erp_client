<template>
  <details
    class="projects-tasks-section"
    :data-testid="`ProjectsPage-Tasks-${scope}`"
    :data-tour-id="`ProjectsPage-Tasks-${scope}`"
    :open="sectionPreferences.isOpen(scope)"
    @toggle="handleToggle"
  >
    <summary class="projects-tasks-section__summary">
      <AccordionButton
        aria-hidden="true"
        :is-open="sectionPreferences.isOpen(scope)"
      />
      <h3 class="projects-tasks-section__title">
        {{ title }}
        <span
          v-if="state.total !== null"
          class="projects-tasks-section__count"
          >{{ state.total }}</span
        >
      </h3>
      <div class="projects-tasks-section__actions">
        <div
          class="projects-tasks-section__filter"
          :style="{ '--status-filter-anchor': `--personal-status-${scope}` }"
          @click.stop.prevent
          @keydown.stop
        >
          <YFilterTag
            default-value="Все статусы"
            title=""
            show-clear-button
            :data-testid="`ProjectsPage-Tasks-${scope}-StatusFilter`"
            :icon-name="''"
            :max-show-count="1"
            :options="statusOptions"
            :selected-values="selectedStatuses"
            @change="setStatuses"
          />
        </div>
        <ProjectsTaskDateSort
          field="dueDate"
          label="Срок"
          title="Сортировка по сроку готовности"
          :active-sort="activeSort"
          :data-testid="`ProjectsPage-Tasks-${scope}-Sort`"
          :is-open="openSortField === 'dueDate'"
          @change="sort = $event"
          @open-change="handleSortMenu('dueDate', $event)"
        />
        <ProjectsTaskDateSort
          field="startDate"
          label="Начало"
          title="Сортировка по дате начала работ"
          :active-sort="activeSort"
          :data-testid="`ProjectsPage-Tasks-${scope}-StartDateSort`"
          :is-open="openSortField === 'startDate'"
          @change="sort = $event"
          @open-change="handleSortMenu('startDate', $event)"
        />
        <CommentCounter
          v-if="commentCounters.state.scopes[scope].loaded"
          class="projects-tasks-section__comments"
          :data-tour-id="`ProjectsPage-Comments-${scope}`"
          :total="commentCounters.state.scopes[scope].total"
          :unread="commentCounters.state.scopes[scope].unread"
        />
      </div>
    </summary>
    <div class="projects-tasks-section__body">
      <div
        class="projects-tasks-section__list"
        role="list"
        :aria-busy="state.loading"
        :aria-label="title"
      >
        <div v-for="item in visibleItems" :key="item.task.id" role="listitem">
          <TaskCard
            class="projects-tasks-section__row"
            role="button"
            tabindex="0"
            view="list"
            read-only
            show-start-date
            :aria-label="`${item.projectPrefix}-${item.task.taskNumber}: ${item.task.title}`"
            :column-status="item.columnStatus ?? null"
            :comment-counter="commentCounters.taskCounter(item.task.id)"
            :data-testid="`ProjectsPage-Tasks-${scope}-Task-${item.task.id}`"
            :prefix="item.projectPrefix"
            :subtask-counter="item.subtaskCounter"
            :tag-options="projectTags(item.projectId)"
            :task="item.task"
            :users="projectUsers(item.projectId)"
            @click="emit('openTask', item)"
            @keydown.enter.self.prevent="emit('openTask', item)"
            @keydown.space.self.prevent="emit('openTask', item)"
          />
        </div>
        <YSkeleton
          v-for="index in state.loading ? 3 : 0"
          :key="`skeleton-${index}`"
          class="projects-tasks-section__skeleton"
        />
        <p
          v-if="
            !visibleItems.length &&
            !state.loading &&
            !state.hasMore &&
            !state.failed
          "
          class="projects-tasks-section__empty"
        >
          Нет задач
        </p>
      </div>
      <div
        v-if="state.hasMore && !state.failed"
        ref="sentinel"
        aria-hidden="true"
        class="projects-tasks-section__sentinel"
      />
    </div>
  </details>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { BadgesTypeEnum } from '@pksep/yui';
import AccordionButton from '@/UI/AccordionButton.vue';
import {
  useTaskBoardProjectsStore,
  type IBoardUserOption
} from '@/stores/task-board-projects';
import { useTaskBoardStore } from '@/stores/task-board';
import TaskCard, { type TagOption } from './TaskCard.vue';
import ProjectsTaskDateSort from './ProjectsTaskDateSort.vue';
import type {
  IPersonalTaskItem,
  IPersonalTaskSectionProps,
  IPersonalTaskSort,
  TPersonalTaskSortField
} from './interface/personal-task';
import { usePersonalTaskList } from './composables/usePersonalTaskList';
import { useAuthStore } from '@/stores/auth';
import { getGanttSelfUser } from './utils/projects-gantt';
import { useProjectsSectionPreferences } from './composables/useProjectsSectionPreferences';
import CommentCounter from '@/components/Comments/CommentCounter.vue';
import { useTaskCommentCountersStore } from '@/stores/task-comment-counters';
import { COLUMN_STATUS_OPTIONS } from './utils/column-status';

const props = defineProps<IPersonalTaskSectionProps>();
const emit = defineEmits<{ openTask: [item: IPersonalTaskItem] }>();
const sectionPreferences = useProjectsSectionPreferences();
const selectedStatuses = computed(() =>
  sectionPreferences.statuses(props.scope)
);

/** Сохраняет только допустимые статусы из выбора в фильтре. */
function setStatuses(values: string[]): void {
  sectionPreferences.rememberStatuses(props.scope, values);
}

const statusOptions = COLUMN_STATUS_OPTIONS.map(option => ({
  value: option.value,
  label: option.label,
  type: BadgesTypeEnum[option.type]
}));
const sort = ref<IPersonalTaskSort | null>(null);
const openSortField = ref<TPersonalTaskSortField | null>(null);
const activeSort = computed(
  (): IPersonalTaskSort => sort.value ?? { field: 'dueDate', descending: false }
);

/** В одном разделе одновременно открывается только одно меню сортировки. */
function handleSortMenu(field: TPersonalTaskSortField, open: boolean): void {
  if (open) openSortField.value = field;
  else if (openSortField.value === field) openSortField.value = null;
}

const { state, loadMore, reload } = usePersonalTaskList(
  props.scope,
  selectedStatuses,
  sort
);
const { projects, usersOptions } = storeToRefs(useTaskBoardProjectsStore());
const board = useTaskBoardStore();
const auth = useAuthStore();
const commentCounters = useTaskCommentCountersStore();
let countersTimer: ReturnType<typeof setInterval> | null = null;
const sentinel = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | null = null;

// Уже открытая задача берётся из общего снимка, поэтому изменения модалки видны в строке.
const visibleItems = computed<IPersonalTaskItem[]>(() => {
  const accessible = new Set(projects.value.map(project => project.id));
  const snapshots = new Map(board.tasks.map(task => [task.id, task]));
  const columns = new Map(
    board.columns.map(column => [column.id, column.status])
  );
  const self = getGanttSelfUser(usersOptions.value, auth.getAuth?.tabel);

  return state.items
    .filter(item => accessible.has(item.projectId))
    .map(item => {
      const snapshot = snapshots.get(item.task.id);
      const snapshotTime = Date.parse(snapshot?.updatedAt ?? '') || 0;
      const loadedTime = Date.parse(item.task.updatedAt ?? '') || 0;

      // Кэш ранее посещённой доски не должен перекрывать свежую страницу списка.
      const task =
        snapshot && snapshotTime >= loadedTime ? snapshot : item.task;

      return {
        ...item,
        task,
        columnStatus:
          task.columnId !== null && columns.has(task.columnId)
            ? columns.get(task.columnId) ?? null
            : item.columnStatus ?? null
      };
    })
    .filter(item => !item.task.isArchived)
    .filter(
      item =>
        !selectedStatuses.value.length ||
        (item.columnStatus != null &&
          selectedStatuses.value.includes(item.columnStatus))
    )
    .filter(
      item =>
        props.scope !== 'assigned' ||
        !self ||
        item.task.assigneeIds.includes(self.key)
    )
    .sort((left, right) => {
      const { field, descending } = activeSort.value;
      const leftDate = left.task[field]?.getTime();
      const rightDate = right.task[field]?.getTime();
      if (leftDate == null || rightDate == null) {
        return (
          Number(leftDate == null) - Number(rightDate == null) ||
          left.task.id - right.task.id
        );
      }

      return (
        (descending ? rightDate - leftDate : leftDate - rightDate) ||
        left.task.id - right.task.id
      );
    });
});

/** Сохраняет тот же справочник участников проекта, что строки на его доске. */
function projectUsers(projectId: number): IBoardUserOption[] {
  const memberIds = new Set(
    projects.value.find(project => project.id === projectId)?.membersIds ?? []
  );

  return usersOptions.value.filter(user => memberIds.has(user.key));
}

/** Теги одной строки нельзя подменять тегами соседнего проекта. */
function projectTags(projectId: number): TagOption[] {
  return projects.value.find(project => project.id === projectId)?.tags ?? [];
}

/** Подгружает у нижнего края только раскрытого блока, без внешнего скролла страницы. */
function handleToggle(event: Event): void {
  sectionPreferences.remember(props.scope, event);
  if (!sectionPreferences.isOpen(props.scope)) openSortField.value = null;
  void loadVisiblePage();
}

/** Подгружает у нижнего края только раскрытого блока, без внешнего скролла страницы. */
async function loadVisiblePage(): Promise<void> {
  await nextTick();
  const element = sentinel.value;
  if (!element || !element.closest('details')?.open || state.loading) return;
  const root = element.closest('.projects-page');
  if (!root) return;
  const edge = element.getBoundingClientRect();
  const viewport = root.getBoundingClientRect();
  if (edge.top <= viewport.bottom + 150 && edge.bottom >= viewport.top)
    await loadMore();
}

/** После добавления страницы наблюдатель продолжает догрузку, пока не заполнен экран. */
function observeSentinel(): void {
  observer?.disconnect();
  if (sentinel.value) observer?.observe(sentinel.value);
  void loadVisiblePage();
}

onMounted(() => {
  countersTimer = setInterval(() => {
    if (!document.hidden) void commentCounters.refresh(props.scope);
  }, 20000);
  observer = new IntersectionObserver(
    () => {
      void loadVisiblePage();
    },
    {
      root: sentinel.value?.closest('.projects-page') ?? null,
      rootMargin: '150px'
    }
  );
  observeSentinel();
});

watch(
  () => auth._sessionRevision,
  () => {
    // Новый аккаунт сразу получает свои счётчики, без ожидания фонового интервала.
    void commentCounters.refresh(props.scope);
  },
  { immediate: true, flush: 'post' }
);

watch([sentinel, () => state.loading, () => state.offset], observeSentinel, {
  flush: 'post'
});

watch(
  () => board.columns.map(column => `${column.id}:${column.status}`).join(','),
  () => {
    void reload();
  }
);
onUnmounted(() => {
  if (countersTimer) clearInterval(countersTimer);
  observer?.disconnect();
});
</script>

<style scoped>
.projects-tasks-section {
  --size-accordion-button: 16px;
  --accordion-button-background-color: transparent;
  flex-shrink: 0;
  min-width: 0;
  padding: 15px;
  background: var(--surface-overlay);
  border-radius: 5px;
}

.projects-tasks-section__summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.projects-tasks-section__summary::-webkit-details-marker {
  display: none;
}

.projects-tasks-section__summary :deep(.accordion-button) {
  flex-shrink: 0;
}

.projects-tasks-section__title {
  flex: 1;
  flex-basis: 110px;
  min-width: 0;
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  color: var(--text-primary);
}

/* Правые элементы выравниваются по счётчику даже при переносе заголовка. */
.projects-tasks-section__actions {
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  max-width: 100%;
  align-items: stretch;
  justify-content: flex-end;
  gap: inherit;
  margin-inline-start: auto;
}

.projects-tasks-section__comments {
  flex-shrink: 0;
  padding: 5px;
  border: 0.5px solid var(--border-table);
  border-radius: 8px;
}

.projects-tasks-section__body {
  min-width: 0;
  margin-top: 12px;
  overflow-x: auto;
}

.projects-tasks-section__filter {
  display: flex;
  flex-shrink: 0;
}

.projects-tasks-section__filter :deep(.filter-yui-kit) {
  anchor-name: var(--status-filter-anchor);
}

/* Фильтр тянется вместе с правой группой и сохраняет минимум до загрузки счётчика. */
.projects-tasks-section
  .projects-tasks-section__filter
  :deep(.filter-yui-kit__wrapper) {
  height: auto;
  min-height: 24px;
  padding: 0 8px;
  border-radius: 5px;
}

.projects-tasks-section__filter :deep(.filter-yui-kit__select-wrapper) {
  box-sizing: border-box;
  position: fixed;
  position-anchor: var(--status-filter-anchor);
  position-try-fallbacks:
    flip-block,
    flip-inline,
    flip-block flip-inline;
  top: calc(anchor(bottom) + 5px);
  left: anchor(left);
  z-index: 2222;
  width: max-content;
  max-width: calc(100vw - 32px);
  max-height: calc(100vh - 32px);
  overflow-y: auto;
}

.projects-tasks-section__count {
  color: var(--text-secondary);
  font-size: 12px;
}

.projects-tasks-section__summary :deep(.accordion-button) {
  border: 0;
}

.projects-tasks-section__summary
  :deep(.accordion-button_open .accordion-button__arrow) {
  transform: rotate(-90deg);
}

.projects-tasks-section__list {
  min-width: 900px;
}

/* Общая строка задачи, без рамок и шапки прежней таблицы. */
.projects-tasks-section__row.task-card {
  padding: 0;
  border-bottom: 0;
}

.projects-tasks-section__row:focus-visible {
  outline: 2px solid var(--text-link);
  outline-offset: -2px;
}

.projects-tasks-section__skeleton {
  height: 40px;
  margin: 5px 0;
}

.projects-tasks-section__empty {
  color: var(--text-secondary);
  font-size: 14px;
}

.projects-tasks-section__sentinel {
  height: 1px;
}
</style>
