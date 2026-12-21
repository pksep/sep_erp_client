<template>
  <div class="task-comments">
    <YSwitch
      class="task-comments__switch"
      data-tour-id="TaskComments-View"
      theme="contrast"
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
            ? `Комментарии станут доступны после сохранения ${props.recordLabel}`
            : `История станет доступна после сохранения ${props.recordLabel}`
        }}
      </div>

      <!-- Для комментариев задачи используется общий ActionEntityTypes.tasks. -->
      <KeepAlive v-else>
        <CommentsPanel
          v-if="state.activeView === 'comments' && isCommentsReady"
          class="task-comments__panel"
          data-tour-id="TaskComments-Discussion"
          :active="isCurrentTaskComments"
          :data-testid="props.dataTestid"
          :entity-id="props.taskId"
          :entity-type="props.entityType"
          :inert="
            (props.entityType === ActionEntityTypes.tasks && props.readOnly) ||
            undefined
          "
          :mention-participants="props.mentionParticipants"
          :read-only="
            props.entityType !== ActionEntityTypes.tasks && props.readOnly
          "
          :scroll-container-selector="props.scrollContainerSelector"
        />

        <slot v-else-if="state.activeView === 'history'" name="history">
          <TaskHistory
            data-tour-id="TaskComments-History"
            :board-id="props.boardId"
            :data-testid="`${props.dataTestid}-History`"
            :project-id="props.projectId"
            :tags="props.tags"
            :task-id="props.taskId"
            :users="props.users"
          />
        </slot>
      </KeepAlive>

      <TaskTime
        v-if="props.taskId && props.showTime"
        v-show="state.activeView === 'time'"
        :key="props.taskId"
        v-model:total-minutes="totalMinutes"
        :data-testid="`${props.dataTestid}-Time`"
        :data-tour-id="
          state.activeView === 'time' ? 'TaskComments-Time' : undefined
        "
        :read-only="props.readOnly"
        :task-id="props.taskId"
        :users="props.users"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ActionEntityTypes,
  formatTimeTrackingMinutes
} from '@pksep/zod-shared';
import type { Switch } from '@pksep/yui';
import { computed, onUnmounted, provide, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import CommentsPanel from '@/components/Comments/CommentsPanel.vue';
import TaskHistory from '@/views/TaskBoard/TaskHistory.vue';
import TaskTime from '@/views/TaskBoard/TaskTime.vue';
import type { ISwitchEmitItem } from '@/extensions/interface/interface';
import { useCommentEntityStore } from '@/stores/comment-entity';
import { useTaskCommentCountersStore } from '@/stores/task-comment-counters';
import type {
  ITaskCommentsProps,
  TTaskCommentsView
} from '@/views/TaskBoard/interface/task-history';
import { COMMENT_MEDIA_SLIDER_ENABLED_KEY } from '@/components/Comments/utils/comment-media-slider';

defineOptions({ name: 'TaskComments' });

// Только комментарии внутри задачи открывают медиа во встроенном слайдере.
provide(COMMENT_MEDIA_SLIDER_ENABLED_KEY, true);

const props = withDefaults(defineProps<ITaskCommentsProps>(), {
  readOnly: false,
  entityType: ActionEntityTypes.tasks,
  active: undefined,
  showTime: true,
  recordLabel: 'задачи',
  boardId: null,
  dataTestid: 'TaskComments',
  projectId: null,
  tags: () => [],
  taskId: null,
  mentionParticipants: () => [],
  users: () => []
});

const COMMENTS_REFRESH_INTERVAL_MS = 3000;
const COMMENTS_LABEL = 'Комментарии';
const HISTORY_LABEL = 'История';
const TIME_LABEL = 'Время';
const totalMinutes = ref<number | null>(null);

/** Сохраняет ключ вкладки «Время» при обновлении её видимой подписи. */
const viewLabels = computed(
  (): InstanceType<typeof Switch>['$props']['items'] => {
    if (!props.showTime) return [COMMENTS_LABEL, HISTORY_LABEL];

    const label =
      totalMinutes.value === null
        ? TIME_LABEL
        : `${TIME_LABEL} (${totalMinutes.value === 0 ? '0м' : formatTimeTrackingMinutes(totalMinutes.value)})`;

    return [COMMENTS_LABEL, HISTORY_LABEL, { value: TIME_LABEL, label }];
  }
);

const route = useRoute();
const commentEntityStore = useCommentEntityStore();
const commentCounters = useTaskCommentCountersStore();
const isCommentsReady = ref(false);
let commentsRefreshTimer: ReturnType<typeof setTimeout> | null = null;

const state = reactive({
  activeView: 'comments' as TTaskCommentsView
});

const activeViewLabel = computed((): string => {
  if (state.activeView === 'history') return HISTORY_LABEL;
  if (state.activeView === 'time') return TIME_LABEL;

  return COMMENTS_LABEL;
});

/** Останавливает запланированное фоновое обновление комментариев. */
const stopCommentsRefresh = (): void => {
  // Повторная остановка безопасна при смене задачи и размонтировании компонента.
  if (!commentsRefreshTimer) return;

  clearTimeout(commentsRefreshTimer);
  commentsRefreshTimer = null;
};

/** Проверяет, относится ли панель к задаче, открытой поверх остальных модалок. */
const isCurrentTaskComments = computed((): boolean => {
  // Query-параметр содержит id верхней задачи или подзадачи в текущем стеке.
  return props.active ?? Number(route?.query.task) === props.taskId;
});

// Ответы входят в счётчик даже при неизменном числе корневых комментариев.
watch(
  () =>
    JSON.stringify(
      commentEntityStore.getCommentEntities.map(comment => [
        comment.id,
        comment.replies_count,
        comment.replies?.map(reply => reply.id)
      ])
    ),
  () => {
    if (
      props.entityType === ActionEntityTypes.tasks &&
      props.taskId &&
      isCurrentTaskComments.value &&
      !document.hidden &&
      commentEntityStore._commentEntityContextKey === `tasks:${props.taskId}`
    ) {
      void commentCounters.markTaskRead(props.taskId);
    }
  }
);

// Данные начинают загружаться вместе с задачей, поэтому при прокрутке список уже готов к показу.
watch(
  [() => props.taskId, isCurrentTaskComments, () => state.activeView],
  ([taskId, active, view]) => {
    isCommentsReady.value = Boolean(taskId && active && view === 'comments');
  },
  { immediate: true, flush: 'sync' }
);

/** Фоново получает новые комментарии и планирует следующий запрос. */
const refreshComments = async (): Promise<void> => {
  // Историю, закрытую задачу и скрытую родительскую модалку не опрашиваем.
  if (
    !props.taskId ||
    !isCommentsReady.value ||
    state.activeView !== 'comments' ||
    !isCurrentTaskComments.value
  ) {
    return;
  }

  try {
    // В неактивной вкладке браузера пропускаем сеть до следующего интервала.
    if (!document.hidden) {
      await commentEntityStore.refreshCommentEntities({
        entityId: props.taskId,
        entityType: props.entityType,
        page: 0
      });
    }
  } catch {
    // Временный сетевой сбой не ломает уже загруженный список комментариев.
  } finally {
    scheduleCommentsRefresh();
  }
};

/** Планирует один следующий запрос, исключая параллельные обновления. */
const scheduleCommentsRefresh = (): void => {
  // При изменении режима старый таймер всегда заменяется новым.
  stopCommentsRefresh();

  if (
    !props.taskId ||
    !isCommentsReady.value ||
    state.activeView !== 'comments' ||
    !isCurrentTaskComments.value
  ) {
    return;
  }

  commentsRefreshTimer = setTimeout(() => {
    void refreshComments();
  }, COMMENTS_REFRESH_INTERVAL_MS);
};

/**
 * Переключает содержимое между комментариями, историей и временем.
 */
const handleViewChange = (item: ISwitchEmitItem<string>): void => {
  // Ключ времени остаётся тем же при изменении суммы в его подписи.
  if (item.value === HISTORY_LABEL) {
    state.activeView = 'history';
  } else if (item.value === TIME_LABEL) {
    state.activeView = 'time';
  } else {
    state.activeView = 'comments';
  }
};

watch(
  () => [
    props.taskId,
    state.activeView,
    route?.query.task,
    isCommentsReady.value
  ],
  () => {
    // Любая смена активной задачи или вкладки пересоздаёт единственный таймер.
    scheduleCommentsRefresh();
  },
  { immediate: true }
);

onUnmounted(() => {
  // После закрытия задачи фоновые запросы больше не нужны.
  stopCommentsRefresh();
});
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
  flex-wrap: wrap;
  width: max-content;
  max-width: 100%;
  margin-bottom: 16px;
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
  color: var(--text-secondary);
  font-size: 14px;
  text-align: center;
  padding: 16px;
  background: var(--surface-input-secondary, #f8f9fd);
}

.task-comments__panel {
  min-height: 0;
}

/* В задаче пустая область комментариев не требует отдельной подписи. */
.task-comments__panel :deep(.center_block > span) {
  display: none;
}
</style>
