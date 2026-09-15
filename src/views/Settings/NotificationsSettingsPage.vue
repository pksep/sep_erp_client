<template>
  <BasePage
    class="notifications-settings-page"
    data-tour-id="NotificationsSettingsPage-Main"
    @unmount-support="startThisTour"
  >
    <template #title> {{ $tt('notifications.title') }} </template>
    <template #default>
      <div class="notifications-settings-page__content">
        <div class="notifications-settings-page__header">
          <YButton
            class="notifications-settings-page__button"
            size="small"
            :disabled="!canChangeNotificationsSettings || !currentUserId"
            @click="saveSettings"
            data-tour-id="NotificationsSettingsPage-Button-NotificationsUpdate-1"
          >
            {{ $tt('notifications.update') }}
          </YButton>
        </div>
        <div v-if="settingsStore.isError"></div>
        <div
          v-else-if="!settingsStore.isLoading"
          class="notifications-settings-page__accordions"
        >
          <NotificationAccordion
            :disabled="!canChangeNotificationsSettings"
            :entities="['product', 'cbed', 'detal', 'material']"
            :title="$tt('notifications.groups.base')"
          />
          <NotificationAccordion
            :disabled="!canChangeNotificationsSettings"
            :entities="['user']"
            :title="$tt('notifications.groups.settings')"
          />
        </div>
        <Loader v-else />
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { notificationsSettingsPageTour } from './notifications-settings-page.tour';
import { computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useNotificationSettingsStore } from '@/stores/notification-settings';
import { showMessage } from '@/utils';
import { $tt } from '@/utils/translate';
import BasePage from '@/components/BasePage/BasePage.vue';
import NotificationAccordion from '@/components/Notification/NotificationAccordion.vue';
const authStore = useAuthStore();
const settingsStore = useNotificationSettingsStore();
const currentUserId = computed(() => authStore.getAuth?.id ?? null);
const canChangeNotificationsSettings = computed(() =>
  Boolean(
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'notifications',
      true
    )
  )
);
onMounted(async () => {
  if (!currentUserId.value) {
    return;
  }
  await settingsStore.fetchUserSettingsByUserId(currentUserId.value);
});
const saveSettings = async (): Promise<void> => {
  if (!canChangeNotificationsSettings.value || !currentUserId.value) return;
  const success = await settingsStore.saveSettings(currentUserId.value);
  if (success) {
    showMessage('', $tt('notifications.success'), 's');
  } else {
    showMessage('', $tt('notifications.error'), 'e');
  }
};
const { startThisTour } = useTour(
  'notifications-settings-page-tour',
  notificationsSettingsPageTour
);
</script>
<style scoped>
.notifications-settings-page {
  --base-page-font-size: 16px;
}
.notifications-settings-page__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.notifications-settings-page__header {
  display: flex;
  align-items: center;
  gap: 10px;
}
.notifications-settings-page__filter {
  --filter-padding: 11px 10px;
  --width: max-content;
  max-width: 237px;
}
.notifications-settings-page__button.button-yui-kit {
  height: 44px;
  border-radius: 10px;
}
.notifications-settings-page__accordions {
  display: flex;
  flex-direction: column;
  gap: 25px;
}
</style>
<template>
  <BasePage class="notifications-settings-page">
    <template #title> {{ $tt('notifications.title') }} </template>
    <template #default>
      <div class="notifications-settings-page__content">
        <div class="notifications-settings-page__header">
          <YButton
            class="notifications-settings-page__button"
            size="small"
            :disabled="!canChangeNotificationsSettings || !currentUserId"
            @click="saveSettings"
          >
            {{ $tt('notifications.update') }}
          </YButton>
        </div>
        <div v-if="settingsStore.isError"></div>
        <div
          v-else-if="!settingsStore.isLoading"
          class="notifications-settings-page__accordions"
        >
          <NotificationAccordion
            :disabled="!canChangeNotificationsSettings"
            :entities="['product', 'cbed', 'detal', 'material']"
            :title="$tt('notifications.groups.base')"
          />
          <NotificationAccordion
            :disabled="!canChangeNotificationsSettings"
            :entities="['user']"
            :title="$tt('notifications.groups.settings')"
          />
        </div>
        <Loader v-else />
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { usePermissionsStore } from '@/stores/permissions';
import { useNotificationSettingsStore } from '@/stores/notification-settings';
import { showMessage } from '@/utils';
import { $tt } from '@/utils/translate';
import BasePage from '@/components/BasePage/BasePage.vue';
import NotificationAccordion from '@/components/Notification/NotificationAccordion.vue';
import { SETTINGS_NOTIFICATIONS_UPDATE_PERMISSION } from '@/utils/permissions/permission-policies';
const authStore = useAuthStore();
const permissionsStore = usePermissionsStore();
const settingsStore = useNotificationSettingsStore();
const currentUserId = computed(() => authStore.getAuth?.id ?? null);
const canChangeNotificationsSettings = computed(() =>
  permissionsStore.canRequirement(SETTINGS_NOTIFICATIONS_UPDATE_PERMISSION)
);
onMounted(async () => {
  if (!currentUserId.value) {
    return;
  }
  await settingsStore.fetchUserSettingsByUserId(currentUserId.value);
});
const saveSettings = async (): Promise<void> => {
  if (!canChangeNotificationsSettings.value || !currentUserId.value) return;
  const success = await settingsStore.saveSettings(currentUserId.value);
  if (success) {
    showMessage('', $tt('notifications.success'), 's');
  } else {
    showMessage('', $tt('notifications.error'), 'e');
  }
};
</script>
<style scoped>
.notifications-settings-page {
  --base-page-font-size: 16px;
}
.notifications-settings-page__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.notifications-settings-page__header {
  display: flex;
  align-items: center;
  gap: 10px;
}
.notifications-settings-page__filter {
  --filter-padding: 11px 10px;
  --width: max-content;
  max-width: 237px;
}
.notifications-settings-page__button.button-yui-kit {
  height: 44px;
  border-radius: 10px;
}
.notifications-settings-page__accordions {
  display: flex;
  flex-direction: column;
  gap: 25px;
}
</style>
