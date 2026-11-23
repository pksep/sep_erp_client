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
      <h3 class="projects-tasks-section__title">{{ title }}</h3>
    </summary>
    <div class="projects-tasks-section__body">
      <div class="projects-tasks-section__actions">
        <div
          class="projects-tasks-section__filter"
          :style="{ '--status-filter-anchor': `--personal-status-${scope}` }"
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
        <YBaseFilter
          class="projects-tasks-section__column-filter"
          default-option="Все колонки"
          title=""
          is-posible-to-clear
          is-search
          is-show-mini-options
          :data-testid="`ProjectsPage-Tasks-${scope}-ColumnFilter`"
          :disabled="!state.columnOptions.length && !selectedColumnIds.length"
          :model-value="selectedColumnKeys"
          :options="columnOptions"
          @update:model-value="setColumns"
        />
        <CommentCounter
          v-if="sectionComments.loaded && sectionComments.unread > 0"
          class="projects-tasks-section__comments"
          unread-only
          :data-tour-id="`ProjectsPage-Comments-${scope}`"
          :total="sectionComments.total"
          :unread="sectionComments.unread"
        />
      </div>
      <YTable
        class="projects-tasks-section__table"
        :aria-busy="state.loading"
        :aria-label="title"
        :column-count="tableColumns.length"
        :is-show-vertical-scroll="false"
      >
        <template #colspan>
          <col
            v-for="column in tableColumns"
            :key="column.label"
            :style="{ width: column.width }"
          />
        </template>
        <template #head>
          <YHeadTableRow>
            <template v-for="column in tableColumns" :key="column.label">
              <TableThSort
                v-if="'sortField' in column"
                scope="col"
                interactive-header
                :aria-label="column.label"
                :aria-sort="
                  activeSort.field === column.sortField
                    ? activeSort.descending
                      ? 'descending'
                      : 'ascending'
                    : undefined
                "
                :data-testid="`ProjectsPage-Tasks-${scope}-Sort-${column.sortField}`"
                :data-tour-id="`ProjectsPage-Tasks-${scope}-Sort-${column.sortField}`"
                :disabled="state.loading"
                :model-value="
                  activeSort.field === column.sortField
                    ? activeSort.descending
                    : undefined
                "
                @unmount-change="setDateSort(column.sortField, $event)"
              >
                {{ column.label }}
              </TableThSort>
              <YTableTh v-else scope="col">{{ column.label }}</YTableTh>
            </template>
          </YHeadTableRow>
        </template>
        <template #search>
          <YSearch
            v-model="searchInput"
            class="projects-tasks-section__search"
            placeholder="Поиск по названию задачи"
            :data-testid="`ProjectsPage-Tasks-${scope}-Search`"
            :data-tour-id="`ProjectsPage-Tasks-${scope}-Search`"
            :show-history="false"
            @choosed="setSearch"
            @enter="setSearch"
          />
        </template>
        <template #body>
          <YTableRow
            v-for="item in visibleItems"
            :key="item.task.id"
            class="projects-tasks-section__row"
            :data-testid="`ProjectsPage-Tasks-${scope}-Task-${item.task.id}`"
            @click="emit('openTask', item)"
          >
            <YTableTd
              >{{ item.projectPrefix }}-{{ item.task.taskNumber }}</YTableTd
            >
            <YTableTd>
              <div class="projects-tasks-section__task">
                <button
                  class="link projects-tasks-section__task-link"
                  type="button"
                  :title="item.task.title"
                  @click.stop="emit('openTask', item)"
                >
                  {{ item.task.title }}
                </button>
                <div class="projects-tasks-section__task-counters">
                  <TaskCardCounters
                    show-comments-tooltip
                    show-subtasks-tooltip
                    :comments-count="item.task.commentsCount ?? 0"
                    :parent-task-id="item.task.parentTaskId"
                    :subtask-counter="item.subtaskCounter"
                    :unread-comments="
                      commentCounters.taskCounter(item.task.id)?.unread
                    "
                  />
                </div>
              </div>
            </YTableTd>
            <YTableTd class="projects-tasks-section__priority">
              <TaskPrioritySelect inert :model-value="item.task.priority" />
            </YTableTd>
            <YTableTd>
              <TaskTagsSelect
                v-if="item.task.tags?.length"
                inert
                semantic-colors
                :model-value="item.task.tags"
                :options="projectTags(item.projectId)"
              />
            </YTableTd>
            <YTableTd v-for="column in dateColumns" :key="column.sortField">
              <YTooltip
                class="projects-tasks-section__date"
                position="bottom-center"
                size="small"
                type="black"
                :hint="column.label"
              >
                {{ formatTaskDate(item.task[column.sortField]) }}
              </YTooltip>
            </YTableTd>
            <YTableTd>
              <YTooltip
                v-if="item.task.assigneeIds.length"
                class="projects-tasks-section__assignees"
                position="bottom-center"
                size="small"
                type="black"
                :hint="assigneeHint(item)"
              >
                <BoardUserFilter
                  variant="task-card"
                  read-only
                  :model-value="item.task.assigneeIds"
                  :options="projectUsers(item.projectId)"
                />
              </YTooltip>
            </YTableTd>
            <YTableTd>{{
              columnById.get(item.task.columnId ?? 0)?.title ?? 'Нет данных'
            }}</YTableTd>
            <YTableTd>
              <YBadges
                :text="
                  statusByValue.get(item.columnStatus ?? '')?.label ??
                  'Без статуса'
                "
                :type="
                  statusByValue.get(item.columnStatus ?? '')?.type ??
                  BadgesTypeEnum.disabled
                "
              />
            </YTableTd>
          </YTableRow>
          <YTableRow
            v-for="index in state.loading ? 3 : 0"
            :key="`skeleton-${index}`"
          >
            <YTableTd v-for="column in tableColumns" :key="column.label">
              <YSkeleton class="projects-tasks-section__skeleton" />
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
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
import TableThSort from '@/UI/Table/TableThSort.vue';
import {
  useTaskBoardProjectsStore,
  type IBoardUserOption
} from '@/stores/task-board-projects';
import { useTaskBoardStore } from '@/stores/task-board';
import type { TagOption } from './TaskCard.vue';
import BoardUserFilter from './BoardUserFilter.vue';
import TaskCardCounters from './TaskCardCounters.vue';
import TaskPrioritySelect from './TaskPrioritySelect.vue';
import TaskTagsSelect from './TaskTagsSelect.vue';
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
const statusByValue = new Map<string, (typeof statusOptions)[number]>(
  statusOptions.map(option => [option.value, option])
);
const dateColumns = [
  { label: 'Дата начала работ', width: '116px', sortField: 'startDate' },
  { label: 'Требуемое время готовности', width: '132px', sortField: 'dueDate' }
] as const;
const tableColumns = [
  { label: 'Номер', width: '86px' },
  { label: 'Задача', width: 'auto' },
  { label: 'Приоритет', width: '124px' },
  { label: 'Теги', width: '92px' },
  ...dateColumns,
  { label: 'Исполнители', width: '100px' },
  { label: 'Колонка', width: '120px' },
  { label: 'Статус', width: '108px' }
] as const;
const defaultSort: IPersonalTaskSort = {
  field: 'startDate',
  descending: false
};
const activeSort = ref<IPersonalTaskSort>(defaultSort);
const searchInput = ref('');
const search = ref('');
const selectedColumnIds = ref<number[]>([]);
const selectedColumnKeys = computed((): string[] =>
  selectedColumnIds.value.map(String)
);
const auth = useAuthStore();
const dateFormatter = new Intl.DateTimeFormat('ru-RU');

watch(
  () => auth._sessionRevision,
  () => {
    selectedColumnIds.value = [];
    searchInput.value = '';
    search.value = '';
  },
  { flush: 'sync' }
);

/** При сбросе срока таблица возвращается к порядку по дате начала работ. */
function setDateSort(
  field: TPersonalTaskSortField,
  descending: boolean | undefined
): void {
  activeSort.value =
    field === 'dueDate' && descending === undefined
      ? defaultSort
      : { field, descending: descending ?? true };
}

/** Применяет поиск ко всему списку и соблюдает предел запроса доски. */
function setSearch(value: string): void {
  search.value = value.trim().slice(0, 200);
}

watch(searchInput, value => {
  if (!value.trim()) setSearch('');
});

/** Выводит дату обычным текстом и учитывает старые задачи без даты. */
function formatTaskDate(date: Date | null): string {
  return date && Number.isFinite(date.getTime())
    ? dateFormatter.format(date)
    : 'Нет даты';
}

const { state, loadMore, reload } = usePersonalTaskList(
  props.scope,
  selectedStatuses,
  activeSort,
  selectedColumnIds,
  search
);
const columnById = computed(
  () => new Map(state.columnOptions.map(column => [column.id, column]))
);
const columnOptions = computed(() =>
  state.columnOptions.map(column => ({
    key: String(column.id),
    value: `${column.title} · ${column.projectTitle} / ${column.boardTitle}`
  }))
);

/** Различает одноимённые колонки разных досок и принимает штатный сброс фильтра. */
function setColumns(value: string | string[]): void {
  const keys = Array.isArray(value) ? value : [value];

  selectedColumnIds.value = [
    ...new Set(keys.map(Number).filter(id => columnById.value.has(id)))
  ];
}

const { projects, usersOptions } = storeToRefs(useTaskBoardProjectsStore());
const board = useTaskBoardStore();
const commentCounters = useTaskCommentCountersStore();
const sectionComments = computed(
  () => commentCounters.state.scopes[props.scope]
);
let countersTimer: ReturnType<typeof setInterval> | null = null;
const sentinel = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | null = null;

// Уже открытая задача берётся из общего снимка, поэтому изменения модалки видны в строке.
const visibleItems = computed<IPersonalTaskItem[]>(() => {
  const accessible = new Set(projects.value.map(project => project.id));
  const selectedColumns = new Set(selectedColumnIds.value);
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
        selectedColumns.size === 0 ||
        (item.task.columnId !== null && selectedColumns.has(item.task.columnId))
    )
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

/** Показывает имена всех исполнителей, включая скрытых за счётчиком аватаров. */
function assigneeHint(item: IPersonalTaskItem): string {
  return projectUsers(item.projectId)
    .filter(user => item.task.assigneeIds.includes(user.key))
    .map(user => user.value)
    .join(', ');
}

/** Теги одной строки нельзя подменять тегами соседнего проекта. */
function projectTags(projectId: number): TagOption[] {
  return projects.value.find(project => project.id === projectId)?.tags ?? [];
}

/** Подгружает у нижнего края только раскрытого блока, без внешнего скролла страницы. */
function handleToggle(event: Event): void {
  sectionPreferences.remember(props.scope, event);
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
  --size-accordion-button: 25px;
  --accordion-button-background-color: var(--action-secondary-bg);
  flex-shrink: 0;
  min-width: 0;
  padding: 15px;
  background: var(--surface-overlay);
  border-radius: 5px;
}

.projects-tasks-section__summary {
  display: flex;
  align-items: center;
  gap: 10px;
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
  min-width: 0;
  margin: 0;
  font-size: 18px;
  font-weight: 400;
  color: var(--text-primary);
}

.projects-tasks-section__actions {
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  max-width: 100%;
  align-items: stretch;
  gap: 8px;
}

.projects-tasks-section__comments {
  align-self: center;
}

.projects-tasks-section__comments.comment-counter {
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
}

.projects-tasks-section__body {
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-width: 0;
  margin-top: 15px;
}

.projects-tasks-section__filter {
  display: flex;
  flex-shrink: 0;
}

.projects-tasks-section__column-filter {
  box-sizing: border-box;
  max-width: min(260px, 100%);
  width: auto;
}

.projects-tasks-section__column-filter :deep(.filter__header) {
  min-height: 24px;
  height: 100%;
  padding: 0 8px;
  border-radius: 5px;
}

.projects-tasks-section__column-filter :deep(.filter__options) {
  width: max-content;
  max-width: min(420px, calc(100vw - 32px));
}

.projects-tasks-section__filter :deep(.filter-yui-kit) {
  anchor-name: var(--status-filter-anchor);
}

/* Фильтры остаются одной высоты при загрузке списка. */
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

.projects-tasks-section__table {
  min-width: 0;
}

.projects-tasks-section__table :deep(.table__table) {
  min-width: 1070px;
}

.projects-tasks-section__table :deep(.table-th) {
  --th-horizontal-padding: 4px;
  height: 66px;
}

.projects-tasks-section__table :deep(.table-td) {
  --td-vertical-padding: 2px;
  height: 40px;
}

.projects-tasks-section__row {
  cursor: pointer;
}

.projects-tasks-section__search {
  width: min(100%, 380px);
}

.projects-tasks-section__date {
  white-space: nowrap;
}

.projects-tasks-section__priority :deep(.priority-select) {
  max-width: 100%;
  margin-inline-start: 0;
}

.projects-tasks-section__priority :deep(.priority-select__trigger) {
  justify-content: flex-start;
}

.projects-tasks-section__priority :deep(.priority-select__icon) {
  flex-shrink: 0;
}

.projects-tasks-section__task {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 4px;
}

.projects-tasks-section__task-counters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 5px;
}

.projects-tasks-section__assignees {
  display: inline-flex;
}

.projects-tasks-section__task-link {
  min-width: 0;
  overflow: hidden;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

.projects-tasks-section__row :deep(.priority-select__trigger),
.projects-tasks-section__row :deep(.tags-select__trigger) {
  min-width: 0;
  min-height: 0;
  max-width: 100%;
  height: auto;
  padding: 0;
  border: 0;
  background: transparent;
}

.projects-tasks-section__row :deep(.priority-select__clear),
.projects-tasks-section__row :deep(.tags-select__clear) {
  display: none;
}

.projects-tasks-section__skeleton {
  min-height: 1lh;
}

.projects-tasks-section__sentinel {
  height: 1px;
}
</style>
