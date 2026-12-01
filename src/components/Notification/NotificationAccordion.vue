<template>
  <div class="notification-accordion" data-testid="NotificationAccordion">
    <div
      class="notification-accordion__header"
      data-testid="NotificationAccordion-Header"
      data-tour-id="NotificationAccordion-Header"
      @click="toggle"
    >
      <div
        class="notification-accordion__header-left"
        data-testid="NotificationAccordion-Header-Left"
      >
        <AccordionButton
          class="notification-accordion__button"
          data-testid="NotificationAccordion-Button"
          :is-open="isOpen"
        />
      </div>

      <div
        class="notification-accordion__header-right"
        data-testid="NotificationAccordion-Header-Right"
        @click.stop
      >
        <div
          class="notification-accordion__title"
          data-testid="NotificationAccordion-Title"
        >
          {{ title }}
        </div>
        <div
          class="notification-accordion__master-toggles"
          data-testid="NotificationAccordion-MasterToggles"
          data-tour-id="NotificationAccordion-MasterToggles"
        >
          <div
            v-for="event in events"
            :key="event"
            class="notification-accordion__master-toggle"
            :data-testid="`NotificationAccordion-MasterToggle-${event}`"
          >
            <div
              class="notification-accordion__master-label"
              :data-testid="`NotificationAccordion-MasterToggle-${event}-Label`"
            >
              {{ $tt(`notifications.events.${event}`) || event }}
            </div>
            <div>
              <YToggle
                type="large"
                :data-testid="`NotificationAccordion-MasterToggle-${event}-Toggle`"
                :disabled="disabled"
                :model-value="isAllSelected(event)"
                @update:model-value="value => updateAllInGroup(event, value)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="isOpen"
      class="notification-accordion__content"
      data-testid="NotificationAccordion-Content"
    >
      <div
        class="notification-accordion__content-inner"
        data-testid="NotificationAccordion-Content-Inner"
      >
        <div
          class="notification-accordion__grid"
          data-testid="NotificationAccordion-Grid"
          data-tour-id="NotificationAccordion-Grid"
        >
          <NotificationCell
            v-for="entity in entities"
            :key="entity"
            domain="erp"
            :data-testid="`NotificationAccordion-Cell-${entity}`"
            :disabled="disabled"
            :entity="entity"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { NotificationEvent } from '@/types/notification';
import { useNotificationSettingsStore } from '@/stores/notification-settings';
import { isUserNotificationEventEnabled } from '@/utils/helpers/notification-settings';
import AccordionButton from '@/UI/AccordionButton.vue';
import NotificationCell from './NotificationCell.vue';

interface Props {
  title: string;
  entities: string[];
  disabled?: boolean;
}

const props = defineProps<Props>();
const settingsStore = useNotificationSettingsStore();
const isOpen = ref(true);

const events: NotificationEvent[] = ['create', 'change', 'ban', 'info'];

const toggle = (): void => {
  isOpen.value = !isOpen.value;
};

/**
 * Проверяет, выбрано ли событие для всех сущностей в группе
 */
const isAllSelected = (event: NotificationEvent): boolean => {
  if (props.entities.length === 0) return false;

  // Группа считается включённой только если разрешение активно у каждой сущности.
  return props.entities.every(entity =>
    isUserNotificationEventEnabled(
      settingsStore.currentSettings,
      'erp',
      entity,
      event
    )
  );
};

/**
 * Обновляет состояние события для всех сущностей в группе
 */
const updateAllInGroup = (event: NotificationEvent, value: boolean): void => {
  if (props.disabled) return;

  // Одновременно обновляем status и даты разрешений для всей группы сущностей.
  settingsStore.updateGroupSettings('erp', props.entities, event, value);
};
</script>

<style scoped>
.notification-accordion {
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  overflow: hidden;
  background-color: var(--surface-overlay);
  padding: 40px 45px;
  padding-bottom: 10px;
}

.notification-accordion__header {
  display: flex;
  gap: 50px;
  cursor: pointer;
  background-color: var(--surface-overlay);
  padding-bottom: 25px;
}

.notification-accordion__header-left {
  display: flex;
  gap: 15px;
}

.notification-accordion__header-right {
  display: flex;
  flex-direction: column;
}

.notification-cell__events {
  padding-top: 15px;
}

.notification-accordion__title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.notification-accordion__master-toggles {
  display: flex;
  gap: 35px;
  padding-top: 15px;
}

.notification-accordion__master-toggle {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 80px;
}

.notification-accordion__master-label {
  font-weight: 600;
  color: var(--gray-500);
}

.notification-accordion__content {
  padding-top: 25px;
}

.notification-accordion__content-inner {
  position: relative;
  padding-top: 30px;
  padding-left: 105px;
}

.notification-accordion__content-inner::after {
  position: absolute;
  content: '';
  top: 0;
  left: 105px;
  width: 100px;
  height: 1px;
  background-color: var(--border-table);
}

.notification-accordion__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(500px, 1fr));
  gap: 20px;
}

.notification-accordion
  :deep(.toggle-yui-kit-input:disabled + label.toggle-yui-kit-label),
.notification-accordion
  :deep(.toggle-yui-kit-input:checked:disabled + label.toggle-yui-kit-label) {
  background: var(--border-table);
  box-shadow:
    1px 1.5px 4px 0px #0000001a inset,
    1px 1.5px 4px 0px #00000014 inset,
    0px -0.5px 1px 0px var(--surface-overlay) 40 inset,
    0px -0.5px 1px 0px var(--surface-overlay) 4d inset;
}

.notification-accordion
  :deep(.toggle-yui-kit-input:disabled + label.toggle-yui-kit-label::before),
.notification-accordion
  :deep(
    .toggle-yui-kit-input:checked:disabled + label.toggle-yui-kit-label::before
  ) {
  background: var(--text-light-color, rgba(184, 184, 184, 1));
  box-shadow: 0px 1px 1px 1px #00000038;
}
</style>
