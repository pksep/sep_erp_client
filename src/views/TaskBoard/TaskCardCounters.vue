<template>
  <div class="task-card-counters">
    <YTooltip
      v-if="parentTaskId || subtaskCounter?.total"
      class="task-card__subtasks"
      position="bottom-center"
      role="img"
      size="small"
      type="black"
      :aria-label="subtaskLabel"
      :hint="subtaskLabel"
      :is-can-show="showSubtasksTooltip"
    >
      <span class="task-card-counters__subtask-value">
        <YIcon
          color="var(--text-secondary)"
          name="git-pull-request"
          :height="16"
          :width="16"
        />
        <span v-if="!parentTaskId && subtaskCounter">
          {{ subtaskCounter.completed }}/{{ subtaskCounter.total }}
        </span>
      </span>
    </YTooltip>
    <YTooltip
      v-if="commentsCount !== undefined"
      class="task-card__comments"
      data-testid="TaskCard-Metadata-Comments"
      position="bottom-center"
      size="small"
      type="black"
      :hint="`Комментарии: ${commentsCount}, новых: ${unreadComments}`"
      :is-can-show="showCommentsTooltip"
    >
      <CommentCounter :total="commentsCount" :unread="unreadComments" />
    </YTooltip>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import CommentCounter from '@/components/Comments/CommentCounter.vue';
import type { ITaskCardCountersProps } from './interface/task-card';

const props = withDefaults(defineProps<ITaskCardCountersProps>(), {
  unreadComments: 0,
  showCommentsTooltip: false,
  showSubtasksTooltip: false
});

/** Подзадача помечается иконкой, а родитель показывает прогресс своих подзадач. */
const subtaskLabel = computed((): string =>
  props.parentTaskId
    ? 'Подзадача'
    : `Подзадачи: выполнено ${props.subtaskCounter?.completed ?? 0} из ${props.subtaskCounter?.total ?? 0}`
);
</script>

<style scoped>
.task-card-counters {
  display: contents;
}

.task-card__subtasks,
.task-card__comments {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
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

.task-card-counters__subtask-value {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
</style>
