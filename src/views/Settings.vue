<template>
  <BasePage>
    <template #title> Настройки </template>

    <template #default>
      <div class="operation-block" data-testid="SettingsPage">
        <router-link
          to="/employee"
          v-if="state.hasRoleAcess('settings', 'read', 'employees', true)"
          data-testid="SettingsPage-Link-Emploee"
        >
          <Card class="type-operation" data-testid="SettingsPage-Card-Staff">
            <template #default>{{ $tt('settings.staff') }}</template>
          </Card>
        </router-link>
        <router-link to="/edizm" data-testid="SettingsPage-Link-Edizm">
          <Card class="type-operation">
            <template #default>{{ $tt('settings.measurement') }}</template>
          </Card>
        </router-link>
        <router-link
          to="/materials/1"
          v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
          data-testid="SettingsPage-Link-Materials1"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.blanks') }}</template>
          </Card>
        </router-link>
        <router-link
          v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
          to="/materials/2"
          data-testid="SettingsPage-Link-Materials2"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.purchased') }}</template>
          </Card>
        </router-link>
        <router-link
          to="/materials/3"
          v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
          data-testid="SettingsPage-Link-Materials3"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.consumables') }}</template>
          </Card>
        </router-link>
        <router-link
          to="/opertechproc"
          v-if="state.hasRoleAcess('settings', 'read', 'operations', true)"
          data-testid="SettingsPage-Link-Opertechproc"
        >
          <Card class="type-operation">
            <template #default>{{
              $tt('settings.processOperations')
            }}</template>
          </Card>
        </router-link>
        <router-link
          v-if="
            state.hasRoleAcess('settings', 'read', 'toolsAndAccessories', true)
          "
          to="/instrosn"
          data-testid="SettingsPage-Link-Instrosn"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.equipment') }}</template>
          </Card>
        </router-link>
        <router-link
          v-if="state.hasRoleAcess('settings', 'read', 'equipment', true)"
          to="/baseoborud"
          data-testid="SettingsPage-Link-Baseoborud"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.equipmentBase') }}</template>
          </Card>
        </router-link>
        <router-link
          to="/basetech"
          v-if="
            state.hasRoleAcess(
              'settings',
              'read',
              'nonProductionEquipmentAndInventory',
              true
            )
          "
          data-testid="SettingsPage-Link-Basetech"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.nonProduction') }}</template>
          </Card>
        </router-link>
        <router-link
          to="/diffsklad"
          v-if="state.hasRoleAcess('settings', 'read', 'deficit', true)"
          data-testid="SettingsPage-Link-Diffsklad"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.shortage') }}</template>
          </Card>
        </router-link>
        <router-link
          to="/uthetwtime"
          v-if="state.hasRoleAcess('settings', 'read', 'timeTracking', true)"
          data-testid="SettingsPage-Link-Uthetwtime"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.workingTime') }}</template>
          </Card>
        </router-link>
        <router-link
          to="/rolesuser"
          v-if="state.hasRoleAcess('settings', 'read', 'roles', true)"
          data-testid="SettingsPage-Link-Rolesuser"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.roles') }}</template>
          </Card>
        </router-link>
        <router-link
          to="/dolznuser"
          v-if="
            state.hasRoleAcess('settings', 'read', 'positionEmployees', true)
          "
          data-testid="SettingsPage-Link-Dolznuser"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.positions') }}</template>
          </Card>
        </router-link>
        <router-link
          to="/libbarysetting"
          v-if="state.hasRoleAcess('settings', 'read', 'libraryChapter', true)"
          data-testid="SettingsPage-Link-Libbarysetting"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.library') }}</template>
          </Card>
        </router-link>
        <router-link
          to="/pricehors"
          v-if="state.hasRoleAcess('settings', 'read', 'normHours', true)"
          data-testid="SettingsPage-Link-Pricehors"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.hourlyRate') }}</template>
          </Card>
        </router-link>
        <router-link
          to="/savebasedata"
          data-testid="SettingsPage-Link-Savebasedata"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.settings') }}</template>
          </Card>
        </router-link>
        <router-link to="/actions" data-testid="SettingsPage-Link-Actions">
          <Card class="type-operation">
            <template #default>{{ $tt('settings.action') }}</template>
          </Card>
        </router-link>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { Card } from 'sep-yui';
import BasePage from '@/components/BasePage/BasePage.vue';

const authStore = useAuthStore();
const state = reactive({
  blackTheme: false,
  loader: true,
  hasRoleAcess: computed(() => authStore.hasRoleAccess)
});

onMounted(() => {
  state.loader = false;
});
</script>

<style scoped>
.operation-block {
  --base-page-font-size: 18px;
  gap: 15px 20px;
  padding-right: 70px;
}
.operation-block > * {
  flex: 1 1 19%;
  max-width: calc(20% - (20px * 4 / 5));
}
.type-operation {
  --font-size: 16px;
  width: 100%;
  margin: 0;
  min-height: 110px;
  text-align: center;
}
</style>
