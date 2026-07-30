<template>
  <div class="task-comments">
    <YSwitch
      class="task-comments__switch"
      :data-testid="`${props.dataTestid}-Switch`"
      :default-value="activeViewLabel"
      :items="viewLabels"
      @change="handleViewChange"
    />

    <div class="task-comments__content">
      <div
        v-if="!props.taskId"
        class="task-comments__empty"
        :data-testid="`${props.dataTestid}-Empty`"
      >
        {{
          state.activeView === 'comments'
            ? 'Комментарии станут доступны после сохранения задачи'
            : 'История станет доступна после сохранения задачи'
        }}
      </div>

      <!-- Для комментариев задачи используется общий ActionEntityTypes.tasks. -->
      <CommentsPanel
        v-else-if="state.activeView === 'comments'"
        class="task-comments__panel"
        :data-testid="props.dataTestid"
        :entity-id="props.taskId"
        :entity-type="ActionEntityTypes.tasks"
      />

      <TaskHistory
        v-else
        :board-id="props.boardId"
        :data-testid="`${props.dataTestid}-History`"
        :project-id="props.projectId"
        :tags="props.tags"
        :task-id="props.taskId"
        :users="props.users"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ActionEntityTypes } from '@pksep/zod-shared';
import { computed, reactive } from 'vue';
import CommentsPanel from '@/components/Comments/CommentsPanel.vue';
import TaskHistory from '@/views/TaskBoard/TaskHistory.vue';
import type { ISwitchEmitItem } from '@/extensions/interface/interface';
import type {
  ITaskCommentsProps,
  TTaskCommentsView
} from '@/views/TaskBoard/interface/task-history';

defineOptions({ name: 'TaskComments' });

const props = withDefaults(defineProps<ITaskCommentsProps>(), {
  boardId: null,
  dataTestid: 'TaskComments',
  projectId: null,
  tags: () => [],
  taskId: null,
  users: () => []
});

const COMMENTS_LABEL = 'Комментарии';
const HISTORY_LABEL = 'История';
const viewLabels = [COMMENTS_LABEL, HISTORY_LABEL];

const state = reactive({
  activeView: 'comments' as TTaskCommentsView
});

const activeViewLabel = computed(() =>
  state.activeView === 'comments' ? COMMENTS_LABEL : HISTORY_LABEL
);

/**
 * Переключает содержимое между комментариями и историей.
 */
const handleViewChange = (item: ISwitchEmitItem<string>): void => {
  // YSwitch возвращает выбранную текстовую подпись.
  state.activeView = item.value === HISTORY_LABEL ? 'history' : 'comments';
};
</script>

<style scoped>
.task-comments {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  flex-direction: column;
}

.task-comments__switch {
  flex: 0 0 auto;
  width: max-content;
  max-width: 100%;
  margin-bottom: 16px;
}

.task-comments__switch.switch-yui-kit-list_default {
  background-color: var(--background-light-color);
}

.task-comments__content {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}

.task-comments__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 160px;
  border: 1px dashed var(--border-table, #e8e8e8);
  border-radius: 8px;
  color: #757d8a;
  font-size: 14px;
  text-align: center;
  padding: 16px;
  background: var(--background-light-color, #f8f8f8);
}

.task-comments__panel {
  min-height: 0;
}

/* В задаче пустая область комментариев не требует отдельной подписи. */
.task-comments__panel :deep(.center_block > span) {
  display: none;
}
</style>
