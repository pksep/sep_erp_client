<template>
  <div>
    <h3>Настройки</h3>
    <div class="operation-block">
      <router-link
        to="/employee"
        v-if="state.hasRoleAcess('settings', 'read', 'employees', true)"
      >
        <Card class="type-operation">
          <template #left>1.</template>
          <template #default>{{ $tt('settings.staff') }}</template>
        </Card>
      </router-link>
      <router-link to="/edizm">
        <Card class="type-operation">
          <template #left>2.</template>
          <template #default>{{ $tt('settings.measurement') }}</template>
        </Card>
      </router-link>
      <router-link
        to="/materials/1"
        v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
      >
        <Card class="type-operation">
          <template #left>3.</template>
          <template #default>{{ $tt('settings.blanks') }}</template>
        </Card>
      </router-link>
      <router-link
        v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
        to="/materials/2"
      >
        <Card class="type-operation">
          <template #left>4.</template>
          <template #default>{{ $tt('settings.purchased') }}</template>
        </Card>
      </router-link>
      <router-link
        to="/materials/3"
        v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
      >
        <Card class="type-operation">
          <template #left>5.</template>
          <template #default>{{ $tt('settings.consumables') }}</template>
        </Card>
      </router-link>
      <router-link
        to="/opertechproc"
        v-if="state.hasRoleAcess('settings', 'read', 'operations', true)"
      >
        <Card class="type-operation">
          <template #left>6.</template>
          <template #default>{{ $tt('settings.processOperations') }}</template>
        </Card>
      </router-link>
      <router-link
        v-if="
          state.hasRoleAcess('settings', 'read', 'toolsAndAccessories', true)
        "
        to="/instrosn"
      >
        <Card class="type-operation">
          <template #left>7.</template>
          <template #default>{{ $tt('settings.equipment') }}</template>
        </Card>
      </router-link>
      <router-link
        v-if="state.hasRoleAcess('settings', 'read', 'equipment', true)"
        to="/baseoborud"
      >
        <Card class="type-operation">
          <template #left>8.</template>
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
      >
        <Card class="type-operation">
          <template #left>9.</template>
          <template #default>{{ $tt('settings.nonProduction') }}</template>
        </Card>
      </router-link>
      <router-link
        to="/diffsklad"
        v-if="state.hasRoleAcess('settings', 'read', 'deficit', true)"
      >
        <Card class="type-operation">
          <template #left>10.</template>
          <template #default>{{ $tt('settings.shortage') }}</template>
        </Card>
      </router-link>
      <router-link
        to="/uthetwtime"
        v-if="state.hasRoleAcess('settings', 'read', 'timeTracking', true)"
      >
        <Card class="type-operation">
          <template #left>11.</template>
          <template #default>{{ $tt('settings.workingTime') }}</template>
        </Card>
      </router-link>
      <router-link
        to="/rolesuser"
        v-if="state.hasRoleAcess('settings', 'read', 'roles', true)"
      >
        <Card class="type-operation">
          <template #left>12.</template>
          <template #default>{{ $tt('settings.roles') }}</template>
        </Card>
      </router-link>
      <router-link
        to="/dolznuser"
        v-if="state.hasRoleAcess('settings', 'read', 'positionEmployees', true)"
      >
        <Card class="type-operation">
          <template #left>13.</template>
          <template #default>{{ $tt('settings.positions') }}</template>
        </Card>
      </router-link>
      <router-link
        to="/libbarysetting"
        v-if="state.hasRoleAcess('settings', 'read', 'libraryChapter', true)"
      >
        <Card class="type-operation">
          <template #left>14.</template>
          <template #default>{{ $tt('settings.library') }}</template>
        </Card>
      </router-link>
      <router-link
        to="/pricehors"
        v-if="state.hasRoleAcess('settings', 'read', 'normHours', true)"
      >
        <Card class="type-operation">
          <template #left>15.</template>
          <template #default>{{ $tt('settings.hourlyRate') }}</template>
        </Card>
      </router-link>
      <router-link to="/savebasedata">
        <Card class="type-operation">
          <template #left>16.</template>
          <template #default>{{ $tt('settings.settings') }}</template>
        </Card>
      </router-link>
      <router-link to="/actions">
        <Card class="type-operation">
          <template #left>17.</template>
          <template #default>{{ $tt('settings.action') }}</template>
        </Card>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { Card } from 'sep-yui';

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
