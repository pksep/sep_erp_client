<template>
  <!-- нужно публиковать тип в ActionEntityTypes tasks=tasks, чтобы комментарии работали -->
  <div
    v-if="!taskId"
    class="task-comments__empty"
    :data-testid="`${dataTestid}-Empty`"
  >
    Комментарии станут доступны после сохранения задачи
  </div>

  <CommentsPanel
    v-else
    class="task-comments__panel"
    :data-testid="dataTestid"
    :entity-id="taskId"
    :entity-type="ActionEntityTypes.tasks"
  />
</template>

<script setup lang="ts">
import { ActionEntityTypes } from '@pksep/zod-shared';
import CommentsPanel from '@/components/Comments/CommentsPanel.vue';

defineOptions({ name: 'TaskComments' });

withDefaults(
  defineProps<{
    taskId?: number | null;
    dataTestid?: string;
  }>(),
  {
    taskId: null,
    dataTestid: 'TaskComments'
  }
);
</script>

<style scoped>
.task-comments__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 160px;
  border: 1px dashed var(--border-color, #e8e8e8);
  border-radius: 8px;
  color: #757d8a;
  font-size: 14px;
  text-align: center;
  padding: 16px;
  background: var(--background-light-color, #f8f8f8);
}

/* В задаче пустая область комментариев не требует отдельной подписи. */
.task-comments__panel :deep(.center_block > span) {
  display: none;
}
</style>
