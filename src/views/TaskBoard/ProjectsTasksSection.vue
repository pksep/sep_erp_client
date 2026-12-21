<template>
  <details
    class="projects-tasks-section"
    :data-testid="`ProjectsPage-Tasks-${scope}`"
    :data-tour-id="`ProjectsPage-Tasks-${scope}`"
    :open="sectionPreferences.isOpen(scope)"
    @toggle="handleToggle"
  >
    <summary
      class="projects-tasks-section__summary"
      data-tour-id="ProjectsTasksSection-Title"
    >
      <AccordionButton
        aria-hidden="true"
        :is-open="sectionPreferences.isOpen(scope)"
      />
      <h3 class="projects-tasks-section__title">{{ title }}</h3>
    </summary>
    <div class="projects-tasks-section__body">
      <div class="projects-tasks-section__actions">
        <YBaseFilter
          v-for="filter in filterGroups"
          :key="filter.field"
          class="projects-tasks-section__filter"
          title=""
          is-posible-to-clear
          is-search
          is-show-mini-options
          :data-testid="`ProjectsPage-Tasks-${scope}-${filter.testId}`"
          :data-tour-id="`ProjectsTasksSection-${filter.testId}`"
          :default-option="filter.label"
          :disabled="
            !filter.options.length && !selectedFilters[filter.field].length
          "
          :model-value="selectedFilters[filter.field].map(String)"
          :options="filter.options"
          @update:model-value="value => setFilter(filter.field, value)"
        />
        <CommentCounter
          v-if="sectionComments.loaded && sectionComments.unread > 0"
          class="projects-tasks-section__comments"
          data-tour-id="ProjectsTasksSection-NewComments"
          unread-only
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
                :data-tour-id="`ProjectsTasksSection-${column.tourId}`"
                :disabled="state.loading"
                :model-value="
                  activeSort.field === column.sortField
                    ? activeSort.descending
                    : undefined
                "
                @unmount-change="setTaskSort(column.sortField, $event)"
              >
                {{ column.label }}
              </TableThSort>
              <YTableTh
                v-else
                scope="col"
                :data-tour-id="`ProjectsTasksSection-${column.tourId}`"
              >
                {{ column.label }}
              </YTableTh>
            </template>
          </YHeadTableRow>
        </template>
        <template #search>
          <YSearch
            v-model="searchInput"
            class="projects-tasks-section__search"
            data-tour-id="ProjectsTasksSection-Search"
            placeholder="Поиск по названию задачи"
            :data-testid="`ProjectsPage-Tasks-${scope}-Search`"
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
            <YTableTd>{{ item.task.timeNormMinutes ?? '-' }}</YTableTd>
            <YTableTd>{{
              formatTaskProductionDelayMinutes(productionDelay(item))
            }}</YTableTd>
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
  IPersonalTaskColumnOption,
  IPersonalTaskFilterGroup,
  IPersonalTaskItem,
  IPersonalTaskQuery,
  IPersonalTaskSectionProps,
  IPersonalTaskSort,
  TPersonalTaskFilterField,
  TPersonalTaskFilters,
  TPersonalTaskSortField
} from './interface/personal-task';
import { usePersonalTaskList } from './composables/usePersonalTaskList';
import { useAuthStore } from '@/stores/auth';
import { getGanttSelfUser } from './utils/projects-gantt';
import { useProjectsSectionPreferences } from './composables/useProjectsSectionPreferences';
import CommentCounter from '@/components/Comments/CommentCounter.vue';
import { useTaskCommentCountersStore } from '@/stores/task-comment-counters';
import {
  formatTaskProductionDelayMinutes,
  getTaskCalculatedFinish,
  getTaskProductionDelayMinutes
} from './utils/task-production-delay';

const props = defineProps<IPersonalTaskSectionProps>();
const emit = defineEmits<{ openTask: [item: IPersonalTaskItem] }>();
const sectionPreferences = useProjectsSectionPreferences();
const dateColumns = [
  {
    label: 'Дата начала работ',
    width: '116px',
    sortField: 'startDate',
    tourId: 'StartDate'
  },
  {
    label: 'Требуемое время готовности',
    width: '132px',
    sortField: 'dueDate',
    tourId: 'DueDate'
  }
] as const;
const tableColumns = [
  { label: 'Номер', width: '86px', tourId: 'Number' },
  { label: 'Задача', width: 'auto', tourId: 'Task' },
  { label: 'Приоритет', width: '124px', tourId: 'Priority' },
  { label: 'Теги', width: '92px', tourId: 'Tags' },
  ...dateColumns,
  { label: 'Норма времени, мин', width: '108px', tourId: 'TimeNorm' },
  {
    label: 'Просрочка изготовления, ч',
    width: '125px',
    sortField: 'productionDelay',
    tourId: 'ProductionDelay'
  },
  { label: 'Исполнители', width: '100px', tourId: 'Assignees' },
  { label: 'Колонка', width: '120px', tourId: 'Column' }
] as const;
const defaultSort: IPersonalTaskSort = {
  field: 'dueDate',
  descending: false
};
const activeSort = ref<IPersonalTaskSort>(defaultSort);
const searchInput = ref('');
const search = ref('');
const selectedFilters = ref<TPersonalTaskFilters>(
  sectionPreferences.readFilters(props.scope)
);
const query = computed(
  (): IPersonalTaskQuery => ({
    ...selectedFilters.value,
    sort: activeSort.value,
    search: search.value
  })
);
const auth = useAuthStore();
const dateFormatter = new Intl.DateTimeFormat('ru-RU');

watch(
  [() => auth.getAuth?.id, () => auth._sessionRevision],
  () => {
    selectedFilters.value = sectionPreferences.readFilters(props.scope);
    searchInput.value = '';
    search.value = '';
  },
  { flush: 'sync' }
);

/** Просрочка сначала показывает самые отрицательные значения, потом обратный порядок. */
function setTaskSort(
  field: TPersonalTaskSortField,
  descending: boolean | undefined
): void {
  if (field === 'productionDelay') {
    activeSort.value =
      activeSort.value.field !== field
        ? { field, descending: false }
        : activeSort.value.descending
          ? defaultSort
          : { field, descending: true };
    return;
  }

  activeSort.value =
    field !== defaultSort.field && descending === undefined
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

const { state, loadMore } = usePersonalTaskList(props.scope, query);
const columnById = computed(
  () => new Map((state.columnOptions ?? []).map(column => [column.id, column]))
);

// Проверяем сохранённый выбор только после успешной загрузки справочника этой сессии.
watch(
  () => state.columnOptions,
  columns => {
    if (!columns) return;

    const selected = selectedFilters.value.columnIds;
    const available = selected.filter(id => columnById.value.has(id));
    if (available.length === selected.length) return;

    selectedFilters.value = { ...selectedFilters.value, columnIds: available };
    sectionPreferences.rememberFilters(props.scope, selectedFilters.value);
  }
);

const { projects, usersOptions } = storeToRefs(useTaskBoardProjectsStore());

/** Возвращает колонки выбранных проектов, включая колонки без задач. */
function filterColumns(
  projectIds: ReadonlySet<number>
): IPersonalTaskColumnOption[] {
  const columns = state.columnOptions ?? [];
  if (!projectIds.size) return columns;

  return columns.filter(column => projectIds.has(column.projectId));
}

/** Берёт всех участников выбранных проектов, независимо от назначений на задачи. */
function filterAssignees(projectIds: ReadonlySet<number>): IBoardUserOption[] {
  if (!projectIds.size) return usersOptions.value;

  const memberIds = new Set(
    projects.value
      .filter(project => projectIds.has(project.id))
      .flatMap(project => project.membersIds)
  );

  return usersOptions.value.filter(user => memberIds.has(user.key));
}

/** Принимает множественный выбор и штатный сброс любого фильтра. */
function setFilter(
  field: TPersonalTaskFilterField,
  value: string | string[]
): void {
  const keys = Array.isArray(value) ? value : [value];
  const ids = [
    ...new Set(
      keys.map(Number).filter(id => Number.isSafeInteger(id) && id > 0)
    )
  ];

  if (field !== 'projectIds') {
    selectedFilters.value[field] = ids;
    sectionPreferences.rememberFilters(props.scope, selectedFilters.value);
    return;
  }

  const projectIds = new Set(ids);
  const columnIds = new Set(filterColumns(projectIds).map(column => column.id));
  const assigneeIds = new Set(
    filterAssignees(projectIds).map(user => user.key)
  );

  // Обновляем вместе, чтобы не отправлять запрос со старыми зависимыми фильтрами.
  selectedFilters.value = {
    projectIds: ids,
    columnIds: selectedFilters.value.columnIds.filter(id => columnIds.has(id)),
    assigneeIds: selectedFilters.value.assigneeIds.filter(id =>
      assigneeIds.has(String(id))
    )
  };
  sectionPreferences.rememberFilters(props.scope, selectedFilters.value);
}

const filterGroups = computed((): IPersonalTaskFilterGroup[] => {
  const projectIds = new Set(selectedFilters.value.projectIds);

  return [
    {
      field: 'projectIds',
      label: 'Все проекты',
      testId: 'ProjectFilter',
      options: projects.value.map(project => ({
        key: String(project.id),
        value: project.title
      }))
    },
    {
      field: 'columnIds',
      label: 'Все колонки',
      testId: 'ColumnFilter',
      options: filterColumns(projectIds).map(column => ({
        key: String(column.id),
        value: `${column.title} · ${column.projectTitle} / ${column.boardTitle}`
      }))
    },
    {
      field: 'assigneeIds',
      label: 'Все исполнители',
      testId: 'AssigneeFilter',
      options: filterAssignees(projectIds)
    }
  ];
});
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
  const selectedColumns = new Set(selectedFilters.value.columnIds);
  const selectedProjects = new Set(selectedFilters.value.projectIds);
  const selectedAssignees = new Set(
    selectedFilters.value.assigneeIds.map(String)
  );
  const snapshots = new Map(board.tasks.map(task => [task.id, task]));
  const columns = new Map(
    board.columns.map(column => [column.id, column.status])
  );
  const self = getGanttSelfUser(usersOptions.value, auth.getAuth?.tabel);

  const rows = state.items
    .filter(
      item =>
        accessible.has(item.projectId) &&
        (!selectedProjects.size || selectedProjects.has(item.projectId))
    )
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
        !selectedAssignees.size ||
        item.task.assigneeIds.some(id => selectedAssignees.has(id))
    )
    .filter(
      item =>
        props.scope !== 'assigned' ||
        !self ||
        item.task.assigneeIds.includes(self.key)
    );

  const { field, descending } = activeSort.value;
  const values = new Map(
    rows.map(item => [
      item.task.id,
      field === 'productionDelay'
        ? productionDelay(item)
        : item.task[field]?.getTime()
    ])
  );

  return rows.sort((left, right) => {
    const leftValue = values.get(left.task.id) ?? null;
    const rightValue = values.get(right.task.id) ?? null;
    if (leftValue === null || rightValue === null) {
      return (
        Number(leftValue === null) - Number(rightValue === null) ||
        left.task.id - right.task.id
      );
    }

    return (
      (descending ? rightValue - leftValue : leftValue - rightValue) ||
      left.task.id - right.task.id
    );
  });
});

/** Оценивает срок по датам самой задачи, со знаком и единицами таблицы ПЗ. */
function productionDelay(item: IPersonalTaskItem): number | null {
  // В производственном планировании завершённые и архивные задачи не участвуют.
  if (item.columnStatus === 'completed' || item.columnStatus === 'archived')
    return null;

  const { startDate, dueDate, timeNormMinutes } = item.task;

  return getTaskProductionDelayMinutes(
    getTaskCalculatedFinish(startDate, timeNormMinutes),
    dueDate
  );
}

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
  box-sizing: border-box;
  max-width: min(260px, 100%);
  width: auto;
}

.projects-tasks-section__filter :deep(.filter__header) {
  min-height: 24px;
  height: 100%;
  padding: 0 8px;
  border-radius: 5px;
}

.projects-tasks-section__filter :deep(.filter__options) {
  width: max-content;
  max-width: min(420px, calc(100vw - 32px));
}

.projects-tasks-section__table {
  min-width: 0;
}

.projects-tasks-section__table :deep(.table__table) {
  min-width: 1195px;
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
