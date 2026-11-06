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
      <CommentCounter
        v-if="commentCounters.state.scopes[scope].loaded"
        class="projects-tasks-section__comments"
        :data-tour-id="`ProjectsPage-Comments-${scope}`"
        :total="commentCounters.state.scopes[scope].total"
        :unread="commentCounters.state.scopes[scope].unread"
      />
    </summary>
    <div class="projects-tasks-section__body">
      <YTable
        class="projects-tasks-section__table"
        :aria-label="title"
        :column-count="columns.length"
        :is-show-vertical-scroll="false"
      >
        <template #colspan>
          <col
            v-for="column in columns"
            :key="column.label"
            :style="{ width: column.width }"
          />
        </template>
        <template #head>
          <YHeadTableRow>
            <template v-for="column in columns" :key="column.label">
              <TableThSort
                v-if="'sortField' in column"
                scope="col"
                :aria-sort="
                  sort?.field === column.sortField
                    ? sort.descending
                      ? 'descending'
                      : 'ascending'
                    : !sort && column.sortField === 'dueDate'
                      ? 'ascending'
                      : 'none'
                "
                :model-value="
                  sort?.field === column.sortField ? sort.descending : undefined
                "
                @unmount-change="
                  direction => setDateSort(column.sortField, direction)
                "
              >
                {{ column.label }}
              </TableThSort>
              <YTableTh v-else scope="col">{{ column.label }}</YTableTh>
            </template>
          </YHeadTableRow>
        </template>
        <template #body>
          <YTableRow
            v-for="item in visibleItems"
            :key="item.task.id"
            class="projects-tasks-section__row"
            @click="emit('openTask', item)"
          >
            <YTableTd
              >{{ item.projectPrefix }}-{{ item.task.taskNumber }}</YTableTd
            >
            <YTableTd>
              <button
                class="link projects-tasks-section__task-link"
                type="button"
                :title="item.task.title"
                @click.stop="emit('openTask', item)"
              >
                {{ item.task.title }}
              </button>
            </YTableTd>
            <YTableTd>
              <TaskPrioritySelect
                inert
                :model-value="item.task.priority"
                :placeholder="item.task.priority ? '' : '—'"
              />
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
            <YTableTd>
              {{
                item.task.dueDate
                  ? dateFormatter.format(item.task.dueDate)
                  : '—'
              }}
            </YTableTd>
            <YTableTd>{{
              item.task.startDate
                ? dateFormatter.format(item.task.startDate)
                : '—'
            }}</YTableTd>
            <YTableTd>
              <YTooltip
                v-if="item.task.assigneeIds.length"
                class="projects-tasks-section__assignee-tooltip"
                position="top-center"
                size="small"
                type="black"
                :hint="assigneeHint(item)"
              >
                <BoardUserFilter
                  variant="task-card"
                  inert
                  :model-value="item.task.assigneeIds"
                  :options="projectUsers(item.projectId)"
                />
              </YTooltip>
            </YTableTd>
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
            <YTableTd>
              <CommentCounter
                v-if="commentCounters.taskCounter(item.task.id)"
                v-bind="commentCounters.taskCounter(item.task.id)"
              />
            </YTableTd>
          </YTableRow>
          <YTableRow
            v-for="index in state.loading ? 3 : 0"
            :key="`skeleton-${index}`"
          >
            <YTableTd v-for="column in columns" :key="column.label">
              <YSkeleton class="projects-tasks-section__skeleton" />
            </YTableTd>
          </YTableRow>
          <YTableRow
            v-if="
              !visibleItems.length &&
              !state.loading &&
              !state.hasMore &&
              !state.failed
            "
          >
            <YTableTd :colspan="columns.length">Нет задач</YTableTd>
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
import TaskPrioritySelect from './TaskPrioritySelect.vue';
import TaskTagsSelect from './TaskTagsSelect.vue';
import BoardUserFilter from './BoardUserFilter.vue';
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
import {
  COLUMN_STATUS_OPTIONS,
  normalizeColumnStatus
} from './utils/column-status';
import type { TColumnStatus } from './interface/column-status';

const props = defineProps<IPersonalTaskSectionProps>();
const emit = defineEmits<{ openTask: [item: IPersonalTaskItem] }>();
const selectedStatuses = ref<TColumnStatus[]>([]);

/** Сохраняет только допустимые статусы из выбора в фильтре. */
function setStatuses(values: string[]): void {
  selectedStatuses.value = values
    .map(normalizeColumnStatus)
    .filter((status): status is TColumnStatus => status !== null);
}

const statusOptions = COLUMN_STATUS_OPTIONS.map(option => ({
  value: option.value,
  label: option.label,
  type: BadgesTypeEnum[option.type]
}));
const statusByValue = new Map<string, (typeof statusOptions)[number]>(
  statusOptions.map(option => [option.value, option])
);

const columns = [
  { label: 'Номер', width: '88px' },
  { label: 'Задача', width: 'auto' },
  { label: 'Приоритет', width: '112px' },
  { label: 'Теги', width: '92px' },
  { label: 'Требуемое время готовности', width: '126px', sortField: 'dueDate' },
  { label: 'Дата начала работ', width: '110px', sortField: 'startDate' },
  { label: 'Исполнители', width: '100px' },
  { label: 'Статус', width: '114px' },
  { label: 'Комментарии', width: '105px' }
] as const;

const dateFormatter = new Intl.DateTimeFormat('ru-RU');
const sort = ref<IPersonalTaskSort | null>(null);

/** Сброс стрелки возвращает стандартный порядок по ближайшей готовности. */
function setDateSort(
  field: TPersonalTaskSortField,
  descending: boolean | undefined
): void {
  sort.value = descending === undefined ? null : { field, descending };
}

const { state, loadMore, reload } = usePersonalTaskList(
  props.scope,
  selectedStatuses,
  sort
);
const { projects, usersOptions } = storeToRefs(useTaskBoardProjectsStore());
const board = useTaskBoardStore();
const auth = useAuthStore();
const sectionPreferences = useProjectsSectionPreferences();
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
      const field = sort.value?.field ?? 'dueDate';
      const leftDate = left.task[field]?.getTime();
      const rightDate = right.task[field]?.getTime();
      if (leftDate == null || rightDate == null) {
        return (
          Number(leftDate == null) - Number(rightDate == null) ||
          left.task.id - right.task.id
        );
      }

      return (
        (sort.value?.descending
          ? rightDate - leftDate
          : leftDate - rightDate) || left.task.id - right.task.id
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

/** Показывает имена исполнителей, включая скрытых за счётчиком аватаров. */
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
  gap: 15px;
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

.projects-tasks-section__comments {
  flex-shrink: 0;
}

.projects-tasks-section__body {
  min-width: 0;
  margin-top: 15px;
}

.projects-tasks-section__filter {
  flex-shrink: 0;
}

.projects-tasks-section__filter :deep(.filter-yui-kit) {
  anchor-name: var(--status-filter-anchor);
}

/* Компактный тег сохраняет высоту соседних заголовков вместо фильтра панели на 44px. */
.projects-tasks-section
  .projects-tasks-section__filter
  :deep(.filter-yui-kit__wrapper) {
  height: 24px;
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

.projects-tasks-section__skeleton {
  min-height: 1lh;
}

.projects-tasks-section__table :deep(.table__table) {
  min-width: 992px;
}

/* Размеры шапки и ячеек совпадают с таблицей результатов в «Производстве». */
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

.projects-tasks-section__assignee-tooltip {
  display: inline-flex;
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

.projects-tasks-section__row :deep(.tags-select__badge) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.projects-tasks-section__task-link {
  display: block;
  max-width: 100%;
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
.projects-tasks-section__sentinel {
  height: 1px;
}
</style>
