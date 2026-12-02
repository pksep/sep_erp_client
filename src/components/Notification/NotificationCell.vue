<template>
  <div class="notification-cell" data-testid="NotificationCell">
    <div class="notification-cell__title" data-testid="NotificationCell-Title">
      {{ $tt(`entityNames.${entity}`) || entity }}
    </div>

    <div
      class="notification-cell__events"
      data-testid="NotificationCell-Events"
    >
      <div
        v-for="event in events"
        :key="event"
        class="notification-cell__event"
        :data-testid="`NotificationCell-Event-${event}`"
      >
        <div
          class="notification-cell__event-label"
          :data-testid="`NotificationCell-Event-${event}-Label`"
        >
          {{ $tt(`notifications.events.${event}`) || event }}
        </div>
        <YToggle
          type="large"
          :data-testid="`NotificationCell-Event-${event}-Toggle`"
          :disabled="disabled"
          :model-value="getEventValue(event)"
          @update:model-value="value => updateEventValue(event, value)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type {
  NotificationEvent,
  BoardNotificationKind
} from '@/types/notification';
import { useNotificationSettingsStore } from '@/stores/notification-settings';
import { isUserNotificationEventEnabled } from '@/utils/helpers/notification-settings';

interface Props {
  domain: string;
  entity: string;
  disabled?: boolean;
  events?: (NotificationEvent | BoardNotificationKind)[];
}

const props = withDefaults(defineProps<Props>(), {
  events: () => ['create', 'change', 'ban', 'info']
});
const settingsStore = useNotificationSettingsStore();

/**
 * Возвращает текущее значение переключателя события.
 */
const getEventValue = (
  event: NotificationEvent | BoardNotificationKind
): boolean => {
  // Читаем новое состояние события через единый helper, чтобы работать только с полем status.
  return isUserNotificationEventEnabled(
    settingsStore.currentSettings,
    props.domain,
    props.entity,
    event
  );
};

/**
 * Обновляет текущее значение переключателя события.
 */
const updateEventValue = (
  event: NotificationEvent | BoardNotificationKind,
  value: boolean
): void => {
  if (props.disabled) return;

  // Сохраняем переключение через store, чтобы он выставил createdAt/updatedAt.
  settingsStore.updateLocalSettings(props.domain, props.entity, event, value);
};
</script>

<style scoped>
.notification-cell {
  display: flex;
  flex-direction: column;
}

.notification-cell__title {
  font-size: 18px;
  font-weight: 700;
}

.notification-cell__events {
  display: flex;
  flex-wrap: wrap;
  gap: 15px 25px;
}

.notification-cell__event {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 100px;
}
</style>
