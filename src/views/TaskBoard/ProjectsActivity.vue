<template>
  <aside class="projects-activity" data-testid="ProjectsPage-Activity">
    <h3 class="projects-activity__title">История изменений</h3>
    <div ref="content" class="projects-activity__content">
      <div
        v-if="activity.loading"
        aria-hidden="true"
        class="projects-activity__skeletons"
      >
        <YSkeleton
          v-for="index in 5"
          :key="index"
          class="projects-activity__skeleton"
        />
      </div>
      <div v-else-if="activity.error" class="projects-activity__error">
        <span>{{ activity.error }}</span>
        <YButton size="small" type="outline" @click="activity.refresh()"
          >Повторить</YButton
        >
      </div>
      <TaskHistory
        v-else
        data-testid="ProjectsActivity-History"
        interactive
        :events="activity.events"
        :task-id="0"
        :users="usersOptions"
        @open-event="openEvent($event.id)"
        @rendered="observeVisibleEvents"
      >
        <template #event-heading="{ event }">
          <TableNameCell
            class="projects-activity__task"
            :is-show-readness="false"
          >
            <RouterLink
              :to="taskLocation(event.id)"
              @click.stop.prevent="openEvent(event.id)"
              @keydown.stop
              >{{ taskLabel(event.id) }}</RouterLink
            >
          </TableNameCell>
        </template>
      </TaskHistory>
      <YButton
        v-if="activity.nextCursor && !activity.error"
        class="projects-activity__more"
        size="small"
        type="outline"
        :disabled="activity.loadingMore"
        @click="activity.loadMore"
        >Показать ещё</YButton
      >
    </div>
  </aside>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, type RouteLocationRaw } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useTaskActivityStore } from '@/stores/task-activity';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import type { ITaskActivityEvent } from './interface/task-activity';
import { useAuthStore } from '@/stores/auth';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TaskHistory from './TaskHistory.vue';

const emit = defineEmits<{ openTask: [event: ITaskActivityEvent] }>();
const activity = useTaskActivityStore();
const { usersOptions } = storeToRefs(useTaskBoardProjectsStore());
const route = useRoute();
const auth = useAuthStore();
const content = ref<HTMLElement | null>(null);
let visibilityObserver: IntersectionObserver | null = null;
let observationRevision = 0;

/** Разрешает запись по ID, не подменяя контракт существующего TaskHistory. */
function findEvent(id: number): ITaskActivityEvent | undefined {
  return activity.events.find(event => event.id === id);
}

/** Показывает номер на момент действия и название задачи рядом с автором истории. */
function taskLabel(id: number): string {
  const event = findEvent(id);

  return event
    ? `${event.projectPrefix}-${event.taskNumber} — ${event.taskTitle}`
    : '';
}

/** Штатная ссылка также сохраняет адрес задачи для копирования и отдельной вкладки. */
function taskLocation(id: number): RouteLocationRaw {
  const event = findEvent(id);

  return {
    path: '/projects',
    query: {
      ...route.query,
      view: 'main',
      taskProject: event ? String(event.taskProjectId) : undefined,
      task: event ? String(event.taskId) : undefined
    }
  };
}

/** Родитель открывает штатное окно задачи поверх списка проектов. */
function openEvent(id: number): void {
  const event = findEvent(id);
  if (event) emit('openTask', event);
}

/** Прочтение относится к реально видимой задаче, не ко всем страницам ленты. */
function readVisibleEntries(entries: IntersectionObserverEntry[]): void {
  // Фоновой вкладке и истории за открытым окном задачи прочтение не приписываем.
  if (document.hidden || route.query.task) return;

  const tasks = new Map<number, number>();
  for (const entry of entries) {
    if (!entry.isIntersecting || entry.intersectionRatio < 0.25) continue;
    const id = Number(
      entry.target.getAttribute('data-testid')?.split('-').at(-1)
    );
    const event = findEvent(id);
    if (!event || event.readAt) continue;
    tasks.set(event.taskId, Math.max(tasks.get(event.taskId) || 0, event.id));
    visibilityObserver?.unobserve(entry.target);
  }

  // Для нескольких действий одной задачи используем один канонический запрос.
  for (const [taskId, throughEventId] of tasks) {
    void activity.markTaskRead(taskId, throughEventId);
  }
}

/** Переподключает наблюдение только при смене списка, аккаунта или открытого окна. */
async function observeVisibleEvents(): Promise<void> {
  const revision = ++observationRevision;
  visibilityObserver?.disconnect();
  visibilityObserver = null;
  await nextTick();
  if (
    revision !== observationRevision ||
    !content.value ||
    typeof IntersectionObserver === 'undefined'
  )
    return;

  visibilityObserver = new IntersectionObserver(readVisibleEntries, {
    root: content.value,
    threshold: 0.25
  });
  content.value
    .querySelectorAll('[data-testid^="ProjectsActivity-History-Item-"]')
    .forEach(element => visibilityObserver?.observe(element));
}

watch(
  [
    () => activity.events,
    () => activity.loading,
    () => route.query.task,
    () => auth._sessionRevision
  ],
  observeVisibleEvents,
  { flush: 'post' }
);

onMounted(() => {
  activity.feedActive = true;
  void activity.refresh();
  document.addEventListener('visibilitychange', observeVisibleEvents);
  void observeVisibleEvents();
});

onUnmounted(() => {
  activity.feedActive = false;
  observationRevision += 1;
  visibilityObserver?.disconnect();
  document.removeEventListener('visibilitychange', observeVisibleEvents);
});
</script>

<style scoped>
.projects-activity {
  min-width: 0;
  padding: 15px;
  background: var(--surface-overlay);
  border-radius: 10px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.projects-activity__content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

/* Выравниваем только личную ленту; история внутри задачи сохраняет свои отступы. */
.projects-activity__content :deep(.task-history__item) {
  padding-left: 0;
}

.projects-activity__content :deep(.task-history__item:last-child) {
  border-bottom: 0;
}

.projects-activity__title {
  margin: 0 0 12px;
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 400;
  flex-shrink: 0;
}

.projects-activity__task {
  display: block;
  padding: 0;
  margin: 0 0 8px;
  height: auto;
  overflow-wrap: anywhere;
}

.projects-activity__task :deep(a) {
  color: inherit;
  font: inherit;
}

.projects-activity__skeletons {
  display: grid;
  gap: 12px;
}

.projects-activity__skeleton {
  height: 110px;
  border-radius: 5px;
}

.projects-activity__more {
  margin-top: 12px;
}

.projects-activity__error {
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--text-secondary);
}
</style>
