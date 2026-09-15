<template>
  <div ref="commentsRoot" class="task-comments">
    <YSwitch
      class="task-comments__switch"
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
            ? 'Комментарии станут доступны после сохранения задачи'
            : 'История станет доступна после сохранения задачи'
        }}
      </div>

      <!-- Для комментариев задачи используется общий ActionEntityTypes.tasks. -->
      <KeepAlive v-else>
        <CommentsPanel
          v-if="state.activeView === 'comments' && isCommentsReady"
          class="task-comments__panel"
          :active="isCurrentTaskComments"
          :data-testid="props.dataTestid"
          :entity-id="props.taskId"
          :entity-type="ActionEntityTypes.tasks"
        />

        <TaskHistory
          v-else-if="state.activeView === 'history'"
          :board-id="props.boardId"
          :data-testid="`${props.dataTestid}-History`"
          :project-id="props.projectId"
          :tags="props.tags"
          :task-id="props.taskId"
          :users="props.users"
        />
      </KeepAlive>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ActionEntityTypes } from '@pksep/zod-shared';
import { computed, onUnmounted, provide, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import CommentsPanel from '@/components/Comments/CommentsPanel.vue';
import TaskHistory from '@/views/TaskBoard/TaskHistory.vue';
import type { ISwitchEmitItem } from '@/extensions/interface/interface';
import { useCommentEntityStore } from '@/stores/comment-entity';
import type {
  ITaskCommentsProps,
  TTaskCommentsView
} from '@/views/TaskBoard/interface/task-history';
import { COMMENT_MEDIA_SLIDER_ENABLED_KEY } from '@/components/Comments/utils/comment-media-slider';

defineOptions({ name: 'TaskComments' });

// Только комментарии внутри задачи открывают медиа во встроенном слайдере.
provide(COMMENT_MEDIA_SLIDER_ENABLED_KEY, true);

const props = withDefaults(defineProps<ITaskCommentsProps>(), {
  boardId: null,
  dataTestid: 'TaskComments',
  projectId: null,
  tags: () => [],
  taskId: null,
  users: () => []
});

const COMMENTS_REFRESH_INTERVAL_MS = 3000;
const COMMENTS_LABEL = 'Комментарии';
const HISTORY_LABEL = 'История';
const viewLabels = [COMMENTS_LABEL, HISTORY_LABEL];
const route = useRoute();
const commentEntityStore = useCommentEntityStore();
const commentsRoot = ref<HTMLElement | null>(null);
const isCommentsReady = ref(false);
let commentsRefreshTimer: ReturnType<typeof setTimeout> | null = null;

const state = reactive({
  activeView: 'comments' as TTaskCommentsView
});

const activeViewLabel = computed(() =>
  state.activeView === 'comments' ? COMMENTS_LABEL : HISTORY_LABEL
);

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
  return Number(route.query.task) === props.taskId;
});

// Панель и её штатный редактор создаются автоматически после показа окна и при прокрутке к комментариям.
watch(
  [
    commentsRoot,
    () => props.taskId,
    isCurrentTaskComments,
    () => state.activeView
  ],
  ([root, taskId, active, view], previous, onCleanup) => {
    let cancelled = false;
    let frame = 0;
    let observer: IntersectionObserver | null = null;
    onCleanup(() => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
    });
    if (taskId !== previous?.[1]) isCommentsReady.value = false;
    if (
      !root ||
      !taskId ||
      !active ||
      view !== 'comments' ||
      isCommentsReady.value
    )
      return;

    observer = new IntersectionObserver(
      entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer?.disconnect();
        // Два кадра позволяют сначала нарисовать задачу; тяжёлый редактор не прерывает её анимацию.
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(async () => {
            const dialog = root.closest('dialog');
            await Promise.allSettled(
              (dialog?.getAnimations() ?? []).map(
                animation => animation.finished
              )
            );
            if (!cancelled && root.isConnected) isCommentsReady.value = true;
          });
        });
      },
      { root: root.closest('dialog'), rootMargin: '0px', threshold: 0 }
    );
    observer.observe(root);
  },
  { immediate: true, flush: 'post' }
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
        entityType: ActionEntityTypes.tasks,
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
 * Переключает содержимое между комментариями и историей.
 */
const handleViewChange = (item: ISwitchEmitItem<string>): void => {
  // YSwitch возвращает выбранную текстовую подпись.
  state.activeView = item.value === HISTORY_LABEL ? 'history' : 'comments';
};

watch(
  () => [
    props.taskId,
    state.activeView,
    route.query.task,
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
