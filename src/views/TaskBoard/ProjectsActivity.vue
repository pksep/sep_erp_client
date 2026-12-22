<template>
  <aside class="projects-activity" data-testid="ProjectsPage-Activity">
    <h3 class="projects-activity__title" data-tour-id="ProjectsActivity-Title">
      История изменений
    </h3>
    <YSwitch
      class="projects-activity__switch"
      data-testid="ProjectsActivity-Scope"
      data-tour-id="ProjectsActivity-Scope"
      theme="contrast"
      :default-value="activity.scope === 'all' ? 'Общие' : 'Мои'"
      :items="['Мои', 'Общие']"
      @change="handleScopeChange"
    />
    <div
      ref="content"
      class="projects-activity__content"
      @scroll.passive="loadVisiblePage"
    >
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
      <TaskHistory
        v-else
        data-testid="ProjectsActivity-History"
        interactive
        :events="activity.events"
        :task-id="0"
        :users="usersOptions"
        @open-event="openEvent($event.id)"
        @rendered="loadVisiblePage"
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
        data-tour-id="ProjectsActivity-More"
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
import type { ISwitchEmitItem } from '@/extensions/interface/interface';
import type { ITaskActivityEvent } from './interface/task-activity';
import { useBoardNotifications } from './composables/useBoardNotifications';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TaskHistory from './TaskHistory.vue';

const emit = defineEmits<{ openTask: [event: ITaskActivityEvent] }>();
const activity = useTaskActivityStore();
const { showError } = useBoardNotifications();
const { usersOptions } = storeToRefs(useTaskBoardProjectsStore());
const route = useRoute();
const content = ref<HTMLElement | null>(null);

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

/** Переключает стандартный компонент без изменения персонального прочтения. */
async function handleScopeChange(
  event: ISwitchEmitItem<string>
): Promise<void> {
  await activity.setScope(event.value === 'Общие' ? 'all' : 'mine');
  if (content.value) content.value.scrollTop = 0;
}

/** Догружает одну небольшую страницу у нижнего края, не отмечая её прочитанной. */
async function loadVisiblePage(): Promise<void> {
  await nextTick();
  const element = content.value;
  if (!element || activity.loading || activity.error || !activity.nextCursor)
    return;
  if (element.scrollHeight - element.scrollTop - element.clientHeight <= 200) {
    await activity.loadMore();
  }
}

onMounted(() => {
  activity.feedActive = true;
  void activity.refresh();
});

onUnmounted(() => {
  activity.feedActive = false;
});

/** Ошибка не заменяет историю: используем только штатное уведомление и не дублируем повторы. */
watch(
  () => activity.error,
  (message): void => {
    if (message) showError(message);
  },
  { immediate: true }
);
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

.projects-activity__switch {
  flex-shrink: 0;
  margin-bottom: 10px;
  align-self: flex-start;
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
</style>
