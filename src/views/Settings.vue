<template>
  <BasePage>
    <template #title> Настройки </template>

    <template #default>
      <div class="operation-block" data-testid="SettingsPage">
        <router-link
          :to="{ name: 'employee' }"
          v-if="state.hasRoleAcess('settings', 'read', 'employees', true)"
          data-testid="SettingsPage-Link-Emploee"
        >
          <Card class="type-operation" data-testid="SettingsPage-Card-Staff">
            <template #default>{{ $tt('settings.staff') }}</template>
          </Card>
        </router-link>

        <router-link
          :to="{ name: 'edizm' }"
          data-testid="SettingsPage-Link-Edizm"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.measurement') }}</template>
          </Card>
        </router-link>

        <router-link
          :to="{ name: 'materials', params: { instance: 1 } }"
          v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
          data-testid="SettingsPage-Link-Materials1"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.blanks') }}</template>
          </Card>
        </router-link>
        <router-link
          v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
          :to="{ name: 'materials', params: { instance: 2 } }"
          data-testid="SettingsPage-Link-Materials2"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.purchased') }}</template>
          </Card>
        </router-link>

        <router-link
          :to="{ name: 'materials', params: { instance: 3 } }"
          v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
          data-testid="SettingsPage-Link-Materials3"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.consumables') }}</template>
          </Card>
        </router-link>

        <router-link
          :to="{ name: 'opertechproc' }"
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
          :to="{ name: 'instrosn' }"
          data-testid="SettingsPage-Link-Instrosn"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.equipment') }}</template>
          </Card>
        </router-link>

        <router-link
          v-if="state.hasRoleAcess('settings', 'read', 'equipment', true)"
          :to="{ name: 'baseoborud' }"
          data-testid="SettingsPage-Link-Baseoborud"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.equipmentBase') }}</template>
          </Card>
        </router-link>

        <router-link
          :to="{ name: 'basetech' }"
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
          :to="{ name: 'diffsklad' }"
          v-if="state.hasRoleAcess('settings', 'read', 'deficit', true)"
          data-testid="SettingsPage-Link-Diffsklad"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.shortage') }}</template>
          </Card>
        </router-link>

        <router-link
          :to="{ name: 'uthetwtime' }"
          v-if="state.hasRoleAcess('settings', 'read', 'timeTracking', true)"
          data-testid="SettingsPage-Link-Uthetwtime"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.workingTime') }}</template>
          </Card>
        </router-link>

        <router-link
          :to="{ name: 'rolesuser' }"
          v-if="state.hasRoleAcess('settings', 'read', 'roles', true)"
          data-testid="SettingsPage-Link-Rolesuser"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.roles') }}</template>
          </Card>
        </router-link>

        <router-link
          :to="{ name: 'dolznuser' }"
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
          :to="{ name: 'libbarysetting' }"
          v-if="state.hasRoleAcess('settings', 'read', 'libraryChapter', true)"
          data-testid="SettingsPage-Link-Libbarysetting"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.library') }}</template>
          </Card>
        </router-link>

        <router-link
          :to="{ name: 'pricehors' }"
          v-if="state.hasRoleAcess('settings', 'read', 'normHours', true)"
          data-testid="SettingsPage-Link-Pricehors"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.hourlyRate') }}</template>
          </Card>
        </router-link>

        <router-link
          :to="{ name: 'savebasedata' }"
          data-testid="SettingsPage-Link-Savebasedata"
        >
          <Card class="type-operation">
            <template #default>{{ $tt('settings.settings') }}</template>
          </Card>
        </router-link>

        <router-link
          :to="{ name: 'actions' }"
          data-testid="SettingsPage-Link-Actions"
        >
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
