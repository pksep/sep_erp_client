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
          v-model="eventSettings[event]"
          type="large"
          :data-testid="`NotificationCell-Event-${event}-Toggle`"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useNotificationSettingsStore } from '@/stores/notification-settings';

interface Props {
  domain: string;
  entity: string;
}

const props = defineProps<Props>();
const settingsStore = useNotificationSettingsStore();

const events = ['create', 'change', 'ban', 'info'];

const eventSettings = Object.fromEntries(
  events.map(event => [
    event,
    computed({
      get: (): boolean =>
        !!settingsStore.currentSettings[props.domain]?.[props.entity]?.[event],
      set: (value: boolean): void => {
        settingsStore.updateLocalSettings(
          props.domain,
          props.entity,
          event,
          value
        );
      }
    })
  ])
) as Record<string, { value: boolean }>;
</script>

<style scoped>
.notification-cell {
  display: flex;
  flex-direction: column;
}

.notification-cell__title {
  font-size: 18px;
  font-weight: 700;
  color: var(--black);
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

.notification-cell__event-label {
  color: var(--gray-600);
}
</style>
