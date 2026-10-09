<template>
  <aside class="projects-activity" data-testid="ProjectsPage-Activity">
    <h3 class="projects-activity__title">История изменений</h3>
    <MiniLoader v-if="activity.loading" />
    <div v-else-if="activity.error" class="projects-activity__error">
      <span>{{ activity.error }}</span>
      <YButton size="small" type="outline" @click="activity.refresh"
        >Повторить</YButton
      >
    </div>
    <TaskHistory
      v-else
      interactive
      :events="activity.events"
      :task-id="0"
      :users="usersOptions"
      @open-event="openEvent($event.id)"
    >
      <template #event-heading="{ event }">
        <span
          class="projects-activity__task"
          :class="{
            'projects-activity__task--unread': !findEvent(event.id)?.readAt
          }"
        >
          {{ taskLabel(event.id) }}
        </span>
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
  </aside>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useTaskActivityStore } from '@/stores/task-activity';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import type { ITaskActivityEvent } from './interface/task-activity';
import MiniLoader from '@/UI/MiniLoader.vue';
import TaskHistory from './TaskHistory.vue';

const emit = defineEmits<{ openTask: [event: ITaskActivityEvent] }>();
const activity = useTaskActivityStore();
const { usersOptions } = storeToRefs(useTaskBoardProjectsStore());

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

/** Родитель открывает штатное окно задачи поверх списка проектов. */
function openEvent(id: number): void {
  const event = findEvent(id);
  if (event) emit('openTask', event);
}

onMounted(() => {
  activity.feedActive = true;
  void activity.refresh();
});

onUnmounted(() => {
  activity.feedActive = false;
});
</script>

<style scoped>
.projects-activity {
  min-width: 0;
  padding: 15px;
  background: var(--surface-overlay);
  border-radius: 10px;
  align-self: start;
  max-height: calc(100vh - 200px);
  overflow-y: auto;
}

.projects-activity__title {
  margin: 0 0 12px;
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 400;
}

.projects-activity__task {
  display: block;
  padding: 0;
  margin: 0 0 8px;
  border: none;
  background: none;
  color: var(--text-link);
  font: inherit;
  font-size: 13px;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}

.projects-activity__task--unread::before {
  display: inline-block;
  width: 6px;
  height: 6px;
  margin-right: 6px;
  border-radius: 50%;
  background: var(--text-link);
  content: '';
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
