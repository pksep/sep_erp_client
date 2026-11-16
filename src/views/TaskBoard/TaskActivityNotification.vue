<template>
  <NotificationMessage
    ref="notificationCard"
    class="task-activity-notification"
    :data-testid="`TaskActivityNotification-${props.event.id}`"
    :notification="notification"
  >
    <template #title-icon>
      <YIcon
        class="task-activity-notification__icon"
        name="project"
        :height="24"
        :width="24"
      />
    </template>
    <template #title>
      <div class="task-activity-notification__title">
        <span>Проекты: </span>
        <RouterLink
          class="task-activity-notification__link"
          :title="`${props.event.projectPrefix}-${props.event.taskNumber} — ${props.event.taskTitle}`"
          :to="taskLocation"
          @click.stop
          >{{ props.event.taskTitle }}</RouterLink
        >
      </div>
    </template>
    <template #description>
      <TaskHistory
        :data-testid="`TaskActivityNotification-${props.event.id}-History`"
        :events="historyEvents"
        :task-id="props.event.taskId"
        :users="usersOptions"
        @rendered="refreshLayout"
      />
    </template>
    <template #expand="{ expanded, overflowing, toggle }">
      <YButton
        v-if="overflowing"
        class="task-activity-notification__expand"
        size="little"
        type="secondary"
        :aria-expanded="expanded"
        :aria-label="expanded ? 'Свернуть описание' : 'Развернуть описание'"
        :data-testid="`TaskActivityNotification-${props.event.id}-Expand`"
        @click.stop="toggle"
      >
        <YIcon
          :height="16"
          :name="expanded ? 'chevron-down' : 'chevron-right'"
          :width="16"
        />
      </YButton>
    </template>
    <template #read-action>
      <YButton
        class="task-activity-notification__read"
        size="little"
        type="outline"
        :aria-busy="isReading"
        :data-testid="`TaskActivityNotification-${props.event.id}-Read`"
        :disabled="isReading"
        @click.stop="markRead"
        >Отметить прочитанным</YButton
      >
    </template>
  </NotificationMessage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { storeToRefs } from 'pinia';
import type { RouteLocationRaw } from 'vue-router';
import NotificationMessage from '@/components/Notification/NotificationMessage.vue';
import { useTaskActivityStore } from '@/stores/task-activity';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import type { INotification } from '@/types/notification';
import TaskHistory from './TaskHistory.vue';
import { useBoardNotifications } from './composables/useBoardNotifications';
import type {
  INotificationMessageLayout,
  ITaskActivityNotificationProps
} from './interface/task-activity-notification';

const props = defineProps<ITaskActivityNotificationProps>();
const activity = useTaskActivityStore();
const { usersOptions } = storeToRefs(useTaskBoardProjectsStore());
const { showError } = useBoardNotifications();
const notificationCard = ref<INotificationMessageLayout | null>(null);
const isReading = ref(false);
const historyEvents = computed(() => [props.event]);

/** Адаптирует событие к общей карточке; текст и ссылка задачи рендерятся безопасными слотами. */
const notification = computed<INotification>(() => {
  const event = props.event;

  return {
    id: event.id,
    uuid: `board-${event.id}`,
    event: 'info',
    entityId: event.taskId,
    entityType: 'task',
    title: event.taskTitle,
    message: '',
    changes: null,
    authorId: event.actorUserId ?? 0,
    userInfo: {
      id: event.actorUserId ?? 0,
      name: event.actor?.login || event.actor?.initial || 'Пользователь',
      avatar: event.actor?.image ?? null
    },
    isSystem: event.actorUserId === null,
    isRead: Boolean(event.readAt),
    createdAt: event.createdAt
  };
});

/** Открывает штатное окно задачи; оно само отмечает успешный просмотр прочитанным. */
const taskLocation = computed<RouteLocationRaw>(() => ({
  path: '/projects',
  query: {
    view: 'main',
    taskProject: String(props.event.taskProjectId),
    task: String(props.event.taskId)
  }
}));

/** Синхронизирует стрелку раскрытия после загрузки названий полей истории. */
function refreshLayout(): void {
  notificationCard.value?.refreshLayout();
}

/** Подтверждает прочтение через существующее действие, сохраняя более новые события задачи. */
async function markRead(): Promise<void> {
  if (isReading.value) return;

  isReading.value = true;

  try {
    const saved = await activity.markTaskRead(
      props.event.taskId,
      props.event.id
    );

    if (!saved) showError('Не удалось отметить изменения как прочитанные');
  } finally {
    isReading.value = false;
  }
}
</script>

<style scoped>
.task-activity-notification {
  width: 100%;
  background: var(--surface-main);
}

.task-activity-notification__icon {
  flex-shrink: 0;
  margin-right: 10px;
  color: var(--text-brand);
}

.task-activity-notification__title {
  min-width: 0;
  overflow: hidden;
  color: var(--text-brand);
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-activity-notification__link {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.task-activity-notification__link:focus-visible {
  outline: 2px solid var(--text-brand);
  outline-offset: 2px;
}

.task-activity-notification .task-activity-notification__expand {
  justify-content: center;
  width: 22px;
  min-height: 22px;
  height: 22px;
  padding: 3px;
  color: var(--text-primary);
}

.task-activity-notification .task-activity-notification__read {
  border-color: var(--text-brand);
  color: var(--text-primary);
  font-weight: 400;
}

.task-activity-notification__read:hover:not(:disabled),
.task-activity-notification__expand:hover:not(:disabled) {
  background: var(--action-secondary-hover-bg);
}

.task-activity-notification :deep(.modal-notification-description-text) {
  color: var(--text-primary);
  line-height: 20px;
}

.task-activity-notification :deep(.modal-notification-avatar) {
  background: var(--action-disabled-bg);
}

.task-activity-notification :deep(.modal-notification-title) {
  height: 20px;
}

.task-activity-notification :deep(.task-history__header) {
  display: none;
}

.task-activity-notification :deep(.task-history__item) {
  min-height: 0;
  padding: 0;
  border: 0;
}

.task-activity-notification :deep(.task-history__description) {
  padding-left: 0;
  margin-top: 0;
}

.task-activity-notification :deep(.task-history__line) {
  color: var(--text-primary);
  font-size: 14px;
  line-height: 20px;
}

@media (max-width: 480px) {
  .task-activity-notification :deep(.modal-notification-info) {
    flex-wrap: wrap;
    row-gap: 5px;
  }

  .task-activity-notification :deep(.modal-notification-info__right) {
    margin-left: 35px;
    padding-left: 0;
  }

  .task-activity-notification :deep(.modal-notification-action-button-wrapper) {
    max-width: 100%;
  }

  .task-activity-notification__read {
    max-width: 100%;
    white-space: normal;
  }
}
</style>
