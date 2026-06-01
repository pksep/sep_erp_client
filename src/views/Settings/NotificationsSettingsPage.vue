<template>
  <BasePage class="notifications-settings-page">
    <template #title>
      {{ $tt('notifications.title') }}
    </template>

    <template #default>
      <div class="notifications-settings-page__content">
        <div class="notifications-settings-page__header">
          <YBaseFilter
            v-model="state.selectedRoleId"
            class="notifications-settings-page__filter"
            is-search
            :options="roleOptions"
            :title="$tt('notifications.role')"
            @change="handleRoleChange"
          />
          <YButton
            class="notifications-settings-page__button"
            size="small"
            :disabled="!canChangeNotificationsSettings || !state.selectedRoleId"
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
import { reactive, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRolesStore } from '@/stores/roles';
import { useNotificationSettingsStore } from '@/stores/notification-settings';
import { showMessage } from '@/utils';
import { $tt } from '@/utils/translate';
import BasePage from '@/components/BasePage/BasePage.vue';
import NotificationAccordion from '@/components/Notification/NotificationAccordion.vue';

const authStore = useAuthStore();
const rolesStore = useRolesStore();
const settingsStore = useNotificationSettingsStore();

const state = reactive({
  selectedRoleId: null as number | null
});

const roleOptions = computed(() => {
  return rolesStore.allRoles.map(role => ({
    key: String(role.id),
    value: role.name
  }));
});

/**
 * Проверяет, может ли пользователь изменять настройки уведомлений.
 */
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

/**
 * Обрабатывает смену выбранной роли.
 */
const handleRoleChange = async (): Promise<void> => {
  if (state.selectedRoleId) {
    await settingsStore.fetchSettings(Number(state.selectedRoleId));
    if (settingsStore.isError) {
      showMessage('', $tt('notifications.serviceLoadingError'), 'e');
    }
  }
};

/**
 * Сохраняет настройки уведомлений.
 */
const saveSettings = async (): Promise<void> => {
  if (!canChangeNotificationsSettings.value || !state.selectedRoleId) return;

  const success = await settingsStore.saveSettings(
    Number(state.selectedRoleId)
  );
  if (success) {
    showMessage('', $tt('notifications.success'), 's');
  } else {
    showMessage('', $tt('notifications.error'), 'e');
  }
};

onMounted(async () => {
  await rolesStore.fetchRoles();
  if (rolesStore.allRoles.length > 0) {
    state.selectedRoleId = rolesStore.allRoles[0].id;
    await handleRoleChange();
  }
});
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
