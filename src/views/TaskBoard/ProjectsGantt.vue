<template>
  <section
    aria-label="Диаграмма Ганта проектов"
    class="projects-gantt"
    data-testid="ProjectsGantt"
  >
    <div class="projects-gantt__toolbar">
      <YButton
        data-testid="ProjectsGantt-Today"
        type="outline"
        @click="scrollToToday"
        >Сегодня</YButton
      >
      <YBaseFilter
        v-model="selectedProjectId"
        class="projects-gantt__filter"
        data-testid="ProjectsGantt-ProjectFilter"
        default-option="Все"
        is-search
        title="Проект:"
        :options="projectOptions"
      />
      <BoardUserFilter
        v-model="selectedAssignees"
        class="projects-gantt__filter"
        data-testid="ProjectsGantt-AssigneeFilter"
        default-option="Все"
        fixed-options
        title="Исполнители:"
        :options="assigneeOptions"
      />
    </div>
    <div class="projects-gantt__sidebar">
      <div
        ref="sidebarRef"
        class="projects-gantt__list"
        :style="{ height: `${viewportHeight}px` }"
        @scroll.passive="syncScroll($event, 'sidebar')"
      >
        <div
          class="projects-gantt__list-content"
          :style="{ height: `${contentHeight}px` }"
        >
          <div
            v-for="item in visibleRows"
            :key="item.row.key"
            class="projects-gantt__left-row"
            :class="{
              'projects-gantt__left-row--task': item.row.kind === 'task'
            }"
            :style="{ top: `${item.index * GANTT_ROW_HEIGHT}px` }"
          >
            <div
              v-if="item.row.kind === 'project'"
              class="projects-gantt__project"
              :class="{
                'projects-gantt__project--first': item.index === 0,
                'projects-gantt__project--last-rounded':
                  shouldRoundGanttProjectBottom(
                    item.row.project.id,
                    filteredProjects,
                    expanded,
                    filteredProjectStates
                  )
              }"
              :data-testid="`ProjectsGantt-Project-${item.row.project.id}`"
            >
              <button
                class="projects-gantt__project-toggle"
                type="button"
                :aria-expanded="expanded.has(item.row.project.id)"
                :aria-label="`${expanded.has(item.row.project.id) ? 'Свернуть' : 'Развернуть'} проект ${item.row.project.title}`"
                @click="toggleProject(item.row.project.id)"
              >
                <YIcon
                  class="projects-gantt__chevron"
                  name="chevron-right"
                  :height="16"
                  :width="16"
                />
              </button>
              <RouterLink
                class="projects-gantt__project-title"
                :to="{
                  name: 'project',
                  params: { id: item.row.project.id },
                  query: { title: item.row.project.title }
                }"
                >{{ item.row.project.title }}</RouterLink
              >
              <span class="projects-gantt__count">{{
                filteredProjectStates[item.row.project.id]?.count ?? ''
              }}</span>
            </div>
            <TaskCard
              v-else-if="item.row.kind === 'task'"
              class="projects-gantt__task"
              read-only
              summary-only
              tabindex="0"
              view="list"
              role="button"
              :aria-label="`${item.row.project.prefix}-${item.row.entry.task.taskNumber} ${item.row.entry.task.title}`"
              :data-testid="`ProjectsGantt-Task-${item.row.entry.task.id}`"
              :prefix="item.row.project.prefix"
              :task="item.row.entry.task"
              :title="item.row.entry.task.title"
              @click="openTask(item.row)"
              @keydown.enter.prevent="openTask(item.row)"
              @keydown.space.prevent="openTask(item.row)"
            />
            <div v-else class="projects-gantt__status">
              <YSkeleton
                v-if="projectStates[item.row.project.id]?.loading"
                class="projects-gantt__skeleton"
              />
              <YButton
                v-else-if="projectStates[item.row.project.id]?.error"
                type="ghost"
                @click="loadProject(item.row.project.id)"
                >Повторить загрузку</YButton
              >
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="projects-gantt__calendar">
      <div class="projects-gantt__header">
        <div
          class="projects-gantt__header-content"
          :style="{
            width: `${timelineWidth}px`,
            transform: `translateX(${-scrollLeft}px)`
          }"
        >
          <div class="projects-gantt__months">
            <div
              v-for="month in months"
              :key="month.key"
              class="projects-gantt__month"
              :style="{ width: `${month.width}px` }"
            >
              {{ month.label }}
            </div>
          </div>
          <div class="projects-gantt__days">
            <div
              v-for="day in days"
              :key="day.ordinal"
              class="projects-gantt__day"
              :class="{
                'projects-gantt__day--month': day.monthStart,
                'projects-gantt__day--today': day.today
              }"
              :aria-current="day.today ? 'date' : undefined"
            >
              <span>{{ day.number }}</span>
            </div>
          </div>
        </div>
      </div>
      <div
        ref="timelineRef"
        aria-label="Календарь задач"
        class="projects-gantt__timeline"
        :class="{ 'projects-gantt__timeline--panning': isPanning }"
        tabindex="0"
        @pointerdown="startPan"
        @click.capture="suppressPanClick"
        @scroll.passive="syncScroll($event, 'timeline')"
      >
        <div
          class="projects-gantt__grid"
          :style="{ width: `${timelineWidth}px`, height: `${contentHeight}px` }"
        >
          <div
            v-for="month in monthBoundaries"
            :key="month"
            class="projects-gantt__month-line"
            :style="{ left: `${month}px` }"
          />
          <div
            v-for="item in visibleRows"
            :key="item.row.key"
            class="projects-gantt__calendar-row"
            :style="{ top: `${item.index * GANTT_ROW_HEIGHT}px` }"
          >
            <button
              v-if="item.row.kind === 'task' && item.bar"
              class="projects-gantt__bar"
              type="button"
              :aria-label="item.bar.label"
              :data-testid="`ProjectsGantt-Bar-${item.row.entry.task.id}`"
              :style="{
                left: `${item.bar.left}px`,
                width: `${item.bar.width}px`,
                '--gantt-bar-color': getGanttTaskBackground(
                  item.row.entry,
                  today
                )
              }"
              :title="item.bar.label"
              @click="openTask(item.row)"
            />
          </div>
          <!-- Та же красная точка и линия, что в календаре, повёрнутая по оси дней. -->
          <div
            class="projects-gantt__today-line"
            data-testid="ProjectsGantt-TodayLine"
            :style="{ left: `${todayPosition}px` }"
          />
        </div>
      </div>
    </div>
    <div v-if="!filteredProjects.length" class="projects-gantt__empty">
      Нет доступных проектов
    </div>
  </section>
  <ProjectPage
    v-if="taskContext"
    :key="`${projectsStore.sessionRevision}:${taskContext.projectId}`"
    modal-only
    :modal-project-id="taskContext.projectId"
  />
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  watch
} from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import useBoardApi from '@/api/board';
import { useAuthStore } from '@/stores/auth';
import { mapTaskBoardTask } from '@/stores/task-board';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import type {
  IBoardProjectItem,
  IBoardUserOption
} from '@/stores/task-board-projects';
import type { ITaskBoardSelectOption } from './interface/task-filters';
import TaskCard from './TaskCard.vue';
import BoardUserFilter from './BoardUserFilter.vue';
import ProjectPage from './ProjectPage.vue';
import { useGanttPan } from './composables/useGanttPan';
import { normalizeColumnStatus } from './utils/column-status';
import type {
  IGanttBoardSummary,
  IGanttColumnSummary,
  IGanttDay,
  IGanttMonth,
  IGanttProjectState,
  IGanttRange,
  IGanttTask,
  IGanttTaskContext,
  IGanttVisibleRow,
  IProjectsGanttProps,
  TGanttRow
} from './interface/projects-gantt';
import {
  GANTT_DAY_WIDTH,
  GANTT_ROW_HEIGHT,
  GANTT_SELF_ASSIGNEE,
  filterGanttProjectStates,
  ganttDayOrdinal,
  getGanttAssigneeIds,
  getGanttAssigneeOptions,
  getGanttBar,
  getGanttTaskBackground,
  getGanttDays,
  getGanttMonths,
  getGanttRange,
  getGanttRows,
  getGanttSelfUser,
  getGanttTaskContext,
  getGanttWindow,
  shouldRoundGanttProjectBottom
} from './utils/projects-gantt';

const props = defineProps<IProjectsGanttProps>();
const api = useBoardApi();
const router = useRouter();
const route = useRoute();
const projectsStore = useTaskBoardProjectsStore();
const authStore = useAuthStore();
const selectedProjectId = ref('');
const selectedAssignees = ref<string[]>([GANTT_SELF_ASSIGNEE]);
const expanded = ref(new Set<number>());
const projectStates = reactive<Record<number, IGanttProjectState>>({});
const today = ref(new Date());
const sidebarRef = ref<HTMLElement | null>(null);
const timelineRef = ref<HTMLElement | null>(null);
const {
  isPanning,
  start: startPan,
  suppressClick: suppressPanClick
} = useGanttPan(timelineRef);
const viewportHeight = ref(400);
const scrollTop = ref(0);
const scrollLeft = ref(0);
let generation = 0;
let hasPositionedTaskDates = false;
let resizeObserver: ResizeObserver | null = null;
let todayTimer: ReturnType<typeof setInterval> | null = null;

const taskContext = computed<IGanttTaskContext | null>(() =>
  getGanttTaskContext(route.query.taskProject, route.query.task, props.projects)
);

const selfUser = computed<IBoardUserOption | null>(() =>
  getGanttSelfUser(
    projectsStore.usersOptions,
    authStore.getAuth?.tabel || authStore.getAuth?.serviceNumber
  )
);
const assigneeOptions = computed<IBoardUserOption[]>(() =>
  getGanttAssigneeOptions(projectsStore.usersOptions, selfUser.value)
);
const assigneeIds = computed<string[]>(() =>
  getGanttAssigneeIds(selectedAssignees.value, selfUser.value)
);
const filteredProjectStates = computed<Record<number, IGanttProjectState>>(() =>
  filterGanttProjectStates(projectStates, assigneeIds.value)
);

const projectOptions = computed<ITaskBoardSelectOption[]>(() =>
  props.projects.map(project => ({
    key: String(project.id),
    value: project.title
  }))
);
const filteredProjects = computed<IBoardProjectItem[]>(() =>
  selectedProjectId.value
    ? props.projects.filter(
        project => String(project.id) === selectedProjectId.value
      )
    : props.projects
);
const rows = computed<TGanttRow[]>(() =>
  getGanttRows(
    filteredProjects.value,
    expanded.value,
    filteredProjectStates.value
  )
);
const allTasks = computed<IGanttTask[]>(() =>
  filteredProjects.value.flatMap(
    project => filteredProjectStates.value[project.id]?.tasks ?? []
  )
);
const range = computed<IGanttRange>(() =>
  getGanttRange(allTasks.value, today.value)
);
const days = computed<IGanttDay[]>(() =>
  getGanttDays(range.value, today.value)
);
const months = computed<IGanttMonth[]>(() => getGanttMonths(days.value));
const timelineWidth = computed<number>(
  () => days.value.length * GANTT_DAY_WIDTH
);
const contentHeight = computed<number>(() =>
  Math.max(rows.value.length * GANTT_ROW_HEIGHT, viewportHeight.value)
);
const todayPosition = computed<number>(
  () =>
    ((ganttDayOrdinal(today.value) ?? range.value.start) - range.value.start) *
      GANTT_DAY_WIDTH +
    GANTT_DAY_WIDTH / 2
);
const monthBoundaries = computed<number[]>(() =>
  days.value
    .filter(day => day.monthStart)
    .map(day => (day.ordinal - range.value.start) * GANTT_DAY_WIDTH)
);
const visibleRows = computed<IGanttVisibleRow[]>(() => {
  const window = getGanttWindow(
    scrollTop.value,
    viewportHeight.value,
    rows.value.length
  );

  // Меню и полосы берут одно окно, поэтому строки не расходятся при прокрутке.
  return rows.value.slice(window.start, window.end).map((row, offset) => ({
    row,
    index: window.start + offset,
    bar: row.kind === 'task' ? getGanttBar(row.entry, range.value) : null
  }));
});

/** Проверяет, что ответ всё ещё относится к этому экрану и текущему аккаунту. */
function isCurrentRequest(version: number, projectId: number): boolean {
  return (
    version === generation &&
    props.projects.some(project => project.id === projectId)
  );
}

/** Загружает активные доски и задачи через существующие операции с проверкой доступа. */
async function loadProject(
  projectId: number,
  withTasks = true,
  refresh = false
): Promise<void> {
  const previous = projectStates[projectId];
  if (previous?.loading || (!refresh && withTasks && previous?.loaded)) return;

  const version = generation;
  projectStates[projectId] = {
    tasks: refresh ? previous?.tasks ?? [] : [],
    count: previous?.count ?? null,
    loading: true,
    loaded: refresh ? previous?.loaded ?? false : false,
    error: false
  };

  try {
    const boardResult = await api.fetchProjectBoards(projectId);
    if (!isCurrentRequest(version, projectId)) return;
    if (!boardResult.ok || !Array.isArray(boardResult.data))
      throw new Error('boards');

    const boards: IGanttBoardSummary[] = boardResult.data;
    projectStates[projectId].count = boards.reduce(
      (count, board) => count + Number(board.tasksCount || 0),
      0
    );
    if (!withTasks && !expanded.value.has(projectId)) return;

    const entries: IGanttTask[] = [];
    // Доски обрабатываются последовательно: большой проект не создаёт лавину запросов.
    for (const board of boards) {
      const [details, tasks] = await Promise.all([
        api.fetchBoard(board.id),
        api.fetchBoardTasks(board.id)
      ]);
      if (!isCurrentRequest(version, projectId)) return;
      if (!details.ok || !tasks.ok || !Array.isArray(tasks.data))
        throw new Error('tasks');

      const columns: IGanttColumnSummary[] = details.data?.columns ?? [];
      const columnMap = new Map(columns.map(column => [column.id, column]));
      // Сохраняем порядок досок, колонок и задач, принятый в списочном виде.
      const mappedTasks = tasks.data
        .map(mapTaskBoardTask)
        .filter(task => !task.isArchived);
      mappedTasks.sort(
        (left, right) =>
          (columnMap.get(left.columnId ?? 0)?.order ?? 0) -
            (columnMap.get(right.columnId ?? 0)?.order ?? 0) ||
          left.order - right.order ||
          left.id - right.id
      );

      for (const task of mappedTasks) {
        entries.push({
          task,
          boardId: board.id,
          columnStatus: normalizeColumnStatus(
            columnMap.get(task.columnId ?? 0)?.status
          )
        });
      }
    }

    // Показываем готовый снимок целиком: задачи не меняют порядок по мере ответов.
    projectStates[projectId].tasks = entries;
    projectStates[projectId].count = entries.length;
    projectStates[projectId].loaded = true;
  } catch {
    if (isCurrentRequest(version, projectId))
      projectStates[projectId].error = true;
  } finally {
    if (isCurrentRequest(version, projectId))
      projectStates[projectId].loading = false;
  }
}

/** Сворачивает проект либо загружает его задачи при раскрытии. */
function toggleProject(projectId: number): void {
  const next = new Set(expanded.value);
  if (next.has(projectId)) next.delete(projectId);
  else next.add(projectId);

  expanded.value = next;
  if (next.has(projectId)) void loadProject(projectId);
}

/** Синхронизирует вертикальную прокрутку, оставляя календарю отдельную горизонтальную. */
function syncScroll(event: Event, source: 'sidebar' | 'timeline'): void {
  const element = event.currentTarget;
  if (!(element instanceof HTMLElement)) return;

  scrollTop.value = element.scrollTop;
  const peer = source === 'sidebar' ? timelineRef.value : sidebarRef.value;
  if (peer && peer.scrollTop !== element.scrollTop)
    peer.scrollTop = element.scrollTop;
  if (source === 'timeline') scrollLeft.value = element.scrollLeft;
}

/** Возвращает календарь к сегодняшнему дню, не меняя свёрнутые проекты. */
function scrollToToday(): void {
  today.value = new Date();
  const timeline = timelineRef.value;
  if (!timeline) return;

  timeline.scrollTo({
    left: Math.max(0, todayPosition.value - timeline.clientWidth / 2),
    behavior: 'smooth'
  });
}

/** Открывает штатную карточку поверх диаграммы, не теряя её фильтры и прокрутку. */
function openTask(row: TGanttRow): void {
  if (row.kind !== 'task') return;

  void router.push({
    query: {
      ...route.query,
      view: 'gantt',
      taskProject: row.project.id,
      task: row.entry.task.id
    }
  });
}

watch(taskContext, (current, previous) => {
  // После работы в карточке перечитываем сроки и назначения, не сбрасывая фильтры.
  if (previous && (!current || current.projectId !== previous.projectId)) {
    void loadProject(previous.projectId, true, true);
  }
});

/** Загружает счётчики проектов и первые раскрытые группы с ограниченной параллельностью. */
async function initializeProjects(): Promise<void> {
  const version = ++generation;
  hasPositionedTaskDates = false;
  for (const id of Object.keys(projectStates)) delete projectStates[Number(id)];
  expanded.value = new Set(
    props.projects.slice(0, 2).map(project => project.id)
  );
  selectedProjectId.value = '';
  const projects = [...props.projects];

  for (let index = 0; index < projects.length; index += 2) {
    await Promise.all(
      projects
        .slice(index, index + 2)
        .map(project => loadProject(project.id, expanded.value.has(project.id)))
    );
    if (version !== generation) return;
  }
}

watch(
  () => projectsStore.sessionRevision,
  () => {
    // Новый аккаунт начинает с «Я», а не с исполнителей предыдущей сессии.
    selectedAssignees.value = [GANTT_SELF_ASSIGNEE];
  }
);

watch(
  () =>
    `${projectsStore.sessionRevision}:${props.projects.map(project => project.id).join(',')}`,
  () => {
    void initializeProjects();
  },
  { immediate: true }
);

// Изменение начала диапазона сохраняет день на экране, а не сдвигает календарь.
watch(
  () => range.value.start,
  async (start, previous): Promise<void> => {
    let nextLeft = scrollLeft.value + (previous - start) * GANTT_DAY_WIDTH;
    if (!hasPositionedTaskDates && allTasks.value.length) {
      // При первом открытии видны сроки первой задачи, даже если они уже в прошлом.
      const firstTask = allTasks.value[0].task;
      const firstDay = Math.min(
        ganttDayOrdinal(firstTask.startDate) ?? start,
        ganttDayOrdinal(firstTask.dueDate) ??
          ganttDayOrdinal(firstTask.startDate) ??
          start
      );
      nextLeft = (firstDay - start - 3) * GANTT_DAY_WIDTH;
      hasPositionedTaskDates = true;
    }
    await nextTick();
    if (timelineRef.value) timelineRef.value.scrollLeft = Math.max(0, nextLeft);
  }
);

// После сворачивания длинного списка оба viewport ограничиваются новым размером.
watch(
  () => rows.value.length,
  async (): Promise<void> => {
    await nextTick();
    const top = timelineRef.value?.scrollTop ?? 0;
    scrollTop.value = top;
    if (sidebarRef.value) sidebarRef.value.scrollTop = top;
  }
);

onMounted(() => {
  const timeline = timelineRef.value;
  if (!timeline) return;

  resizeObserver = new ResizeObserver(() => {
    viewportHeight.value = timeline.clientHeight;
  });
  resizeObserver.observe(timeline);
  viewportHeight.value = timeline.clientHeight;
  // Обновляем маркер после полуночи без перезагрузки страницы.
  todayTimer = setInterval(() => {
    today.value = new Date();
  }, 60_000);
});

onUnmounted(() => {
  // Поздние ответы не попадают в снятый экран или в следующий аккаунт.
  generation += 1;
  resizeObserver?.disconnect();
  if (todayTimer) clearInterval(todayTimer);
});
</script>

<style scoped>
.projects-gantt {
  --gantt-row-height: 50px;
  --gantt-day-width: 30px;
  display: grid;
  grid-template-columns: 550px minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr);
  position: relative;
  box-sizing: border-box;
  height: clamp(300px, calc(100dvh - 240px), 760px);
  min-width: 0;
  padding: 15px;
  gap: 10px;
  background: var(--surface-overlay);
  border-radius: 5px;
}

.projects-gantt__sidebar,
.projects-gantt__calendar {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.projects-gantt__header {
  flex: 0 0 50px;
  height: 50px;
  min-width: 0;
}

.projects-gantt__toolbar {
  grid-column: 1;
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.projects-gantt__sidebar {
  grid-column: 1;
  grid-row: 2;
  width: 550px;
}

.projects-gantt__calendar {
  grid-column: 2;
  grid-row: 1 / span 2;
}

.projects-gantt__toolbar > :deep(.button-yui-kit) {
  flex-shrink: 0;
}

.projects-gantt__toolbar :deep(.button-yui-kit) {
  min-width: 0;
  min-height: 40px;
  height: 40px;
  max-height: 40px;
  padding: 0 12px;
  font-size: 14px;
}

.projects-gantt__filter {
  flex: 0 1 auto;
  width: fit-content;
  min-width: 0;
  max-width: 100%;
}

.projects-gantt__filter :deep(.filter__header-tooltip) {
  min-width: 0;
  overflow: hidden;
}

.projects-gantt__filter :deep(.badges-text) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Размер тот же, что у стандартного фильтра проекта в панели списка задач. */
.projects-gantt__filter :deep(.select-list-yui-kit__current.filter__header) {
  width: 100%;
  max-width: 100%;
  height: 40px;
  min-height: 40px;
  box-sizing: border-box;
  border-radius: 10px;
}

.projects-gantt__filter :deep(.filter__options) {
  min-width: max-content;
}

.projects-gantt__list,
.projects-gantt__timeline {
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
}

.projects-gantt__list {
  flex: 0 0 auto;
  overflow-x: hidden;
  scrollbar-width: none;
}

.projects-gantt__list::-webkit-scrollbar {
  display: none;
}

.projects-gantt__list-content,
.projects-gantt__grid {
  position: relative;
}

.projects-gantt__left-row,
.projects-gantt__calendar-row {
  position: absolute;
  left: 0;
  right: 0;
  height: var(--gantt-row-height);
  box-sizing: border-box;
}

.projects-gantt__left-row--task {
  border-left: 1px solid var(--border-table);
}

.projects-gantt__project {
  display: flex;
  align-items: center;
  width: 100%;
  height: 50px;
  gap: 5px;
  padding: 0 15px;
  border: 0;
  border-bottom: 1px solid var(--border-table);
  border-left: 5px solid var(--text-brand);
  border-radius: 0;
  background: color-mix(in srgb, var(--text-brand) 14%, var(--surface-overlay));
  color: var(--text-primary);
  font: inherit;
  font-size: 14px;
  text-align: left;
  box-sizing: border-box;
}

.projects-gantt__project--first {
  border-radius: 5px 5px 0 0;
}

.projects-gantt__project--last-rounded {
  border-radius: 0 0 5px 5px;
}

.projects-gantt__project-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 16px;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.projects-gantt__chevron {
  flex-shrink: 0;
}
.projects-gantt__project-toggle[aria-expanded='true']
  :deep(.projects-gantt__chevron) {
  transform: rotate(90deg);
}
.projects-gantt__project-title {
  color: inherit;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-decoration: underline;
}
.projects-gantt__count {
  color: var(--text-disabled);
  flex-shrink: 0;
}
.projects-gantt__task {
  border-bottom-color: var(--border-table);
}
.projects-gantt__task:focus-visible,
.projects-gantt__project-toggle:focus-visible,
.projects-gantt__project-title:focus-visible,
.projects-gantt__bar:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: -2px;
}

.projects-gantt__status {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 15px;
  color: var(--text-secondary);
  font-size: 12px;
}

.projects-gantt__skeleton {
  width: 100%;
  height: 20px;
}
.projects-gantt__header {
  overflow: hidden;
}
.projects-gantt__header-content {
  height: 100%;
  will-change: transform;
}
.projects-gantt__months {
  display: flex;
  height: 20px;
}
.projects-gantt__month {
  flex-shrink: 0;
  color: var(--action-primary-bg, #77a6ff);
  font-size: 12px;
  font-weight: 400;
  font-style: normal;
  padding-left: 0;
  box-sizing: border-box;
}
.projects-gantt__days {
  display: flex;
  height: 30px;
  background-image: linear-gradient(
    to right,
    var(--border-table) 1px,
    transparent 1px
  );
  background-size: var(--gantt-day-width) 30px;
}
.projects-gantt__day {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  flex: 0 0 var(--gantt-day-width);
  box-sizing: border-box;
  color: var(--text-secondary, #757d8a);
  font-size: 14px;
  font-weight: 400;
}
.projects-gantt__day span {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
}
.projects-gantt__day--month::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 1.5px;
  background: var(--border-hover, #9cbeff);
  pointer-events: none;
}
.projects-gantt__day--today span {
  background: var(--action-primary-bg);
  color: #fff;
}
.projects-gantt__timeline {
  flex: 1;
  cursor: grab;
  user-select: none;
}
.projects-gantt__timeline:focus {
  outline: none;
}
.projects-gantt__timeline--panning,
.projects-gantt__timeline--panning .projects-gantt__bar {
  cursor: grabbing;
}
.projects-gantt__grid {
  background-image: linear-gradient(
    to right,
    var(--border-table) 1px,
    transparent 1px
  );
  background-size: var(--gantt-day-width) var(--gantt-row-height);
}
.projects-gantt__month-line {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1.5px;
  background: var(--border-hover, #9cbeff);
  pointer-events: none;
}
.projects-gantt__bar {
  position: absolute;
  top: 10px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: var(--gantt-bar-color);
  cursor: pointer;
}
.projects-gantt__bar:hover {
  filter: brightness(0.96);
}
.projects-gantt__today-line {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  transform: translateX(-50%);
  background: var(--status-error, #ff6868);
  z-index: 2;
  pointer-events: none;
}
.projects-gantt__today-line::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--status-error, #ff6868);
}
.projects-gantt__empty {
  position: absolute;
  top: 90px;
  left: 30px;
  color: var(--text-secondary);
  font-size: 14px;
}

@media (max-width: 800px) {
  .projects-gantt {
    padding: 10px;
  }
}
</style>
