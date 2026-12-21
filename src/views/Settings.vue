<template>
  <BasePage data-tour-id="SettingsPage-Header" @unmount-support="startThisTour">
    <template #title>
      <div
        id="settings-header"
        style="display: flex; align-items: center; gap: 10px"
      >
        Настройки
      </div>
    </template>

    <template #default>
      <div class="settings-block" data-testid="SettingsPage">
        <router-link
          v-permission-disabled="{
            resource: 'settings.employees',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Emploee"
          data-tour-id="SettingsPage-Link-Emploee"
          :to="{ name: 'employee' }"
        >
          <Card class="setting-card" data-testid="SettingsPage-Card-Staff">
            <template #default>{{ $tt('settings.staff') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.units',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Edizm"
          data-tour-id="SettingsPage-Link-Edizm"
          :to="{ name: 'edizm' }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.measurement') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.materials',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Materials1"
          data-tour-id="SettingsPage-Link-Materials1"
          :to="{ name: 'materials', params: { instance: 1 } }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.blanks') }}</template>
          </Card>
        </router-link>
        <router-link
          v-permission-disabled="{
            resource: 'settings.materials',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Materials2"
          data-tour-id="SettingsPage-Link-Materials2"
          :to="{ name: 'materials', params: { instance: 2 } }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.purchased') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.materials',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Materials3"
          data-tour-id="SettingsPage-Link-Materials3"
          :to="{ name: 'materials', params: { instance: 3 } }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.consumables') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.operations',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Opertechproc"
          data-tour-id="SettingsPage-Link-Opertechproc"
          :to="{ name: 'opertechproc' }"
        >
          <Card class="setting-card">
            <template #default>{{
              $tt('settings.processOperations')
            }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.tools',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Instrosn"
          data-tour-id="SettingsPage-Link-Instrosn"
          :to="{ name: 'instrosn' }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.equipment') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.equipment',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Baseoborud"
          data-tour-id="SettingsPage-Link-Baseoborud"
          :to="{ name: 'baseoborud' }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.equipmentBase') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.inventory',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Basetech"
          data-tour-id="SettingsPage-Link-Basetech"
          :to="{ name: 'basetech' }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.nonProduction') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.deficit',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Diffsklad"
          data-tour-id="SettingsPage-Link-Diffsklad"
          :to="{ name: 'diffsklad' }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.shortage') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.time-tracking',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Uthetwtime"
          data-tour-id="SettingsPage-Link-Uthetwtime"
          :to="{ name: 'uthetwtime' }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.workingTime') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.roles',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Rolesuser"
          data-tour-id="SettingsPage-Link-Rolesuser"
          :to="{ name: 'rolesuser' }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.roles') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.chat-access',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-ChatAccess"
          data-tour-id="SettingsPage-Link-ChatAccess"
          :to="{ name: 'chat-access' }"
        >
          <Card class="setting-card">
            <template #default>Роли чата</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-Apps"
          data-tour-id="SettingsPage-Link-Apps"
          :to="{ name: 'settings-apps' }"
        >
          <Card class="setting-card">Приложения</Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.positions',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Dolznuser"
          data-tour-id="SettingsPage-Link-Dolznuser"
          :to="{ name: 'dolznuser' }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.positions') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.norm-hours',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Pricehors"
          data-tour-id="SettingsPage-Link-Pricehors"
          :to="{ name: 'pricehors' }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.hourlyRate') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.backups',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Savebasedata"
          data-tour-id="SettingsPage-Link-Savebasedata"
          :to="{ name: 'savebasedata' }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.settings') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'control.actions',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Actions"
          data-tour-id="SettingsPage-Link-Actions"
          :to="{ name: 'actions', query: { fromSettings: 'true' } }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.action') }}</template>
          </Card>
        </router-link>
        <router-link
          v-permission-disabled="{
            resource: 'settings.notifications',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Notifications"
          data-tour-id="SettingsPage-Link-Notifications"
          :to="{ name: 'notifications' }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.notifications') }}</template>
          </Card>
        </router-link>

        <router-link
          v-permission-disabled="{
            resource: 'settings.exclusions',
            action: 'view'
          }"
          data-testid="SettingsPage-Link-Exceptions"
          data-tour-id="SettingsPage-Link-Exceptions"
          :to="{ name: 'exception' }"
        >
          <Card class="setting-card">
            <template #default>{{ $tt('settings.exception') }}</template>
          </Card>
        </router-link>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { Card } from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useTour } from '@/extensions/use-tour';
import { settingsTour } from '@/views/Settings/settings.tour';

const { startThisTour } = useTour('settings-page', settingsTour);
</script>

<style scoped>
.settings-block {
  display: flex;
  flex-wrap: wrap;
  gap: 15px 20px;
  padding-right: 70px;
}
.settings-block > * {
  flex: 1 1 19%;
  max-width: calc(20% - (20px * 4 / 5));
  min-width: 250px;
}
.setting-card {
  --font-size: 16px;
  width: 100%;
  margin: 0;
  min-height: 110px;
  text-align: center;
}
</style>
