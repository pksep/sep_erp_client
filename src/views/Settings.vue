<template>
  <div>
    <h3>Настройки</h3>
    <div class="operation-block">
      <router-link
        to="/employee"
        v-if="state.hasRoleAcess('settings', 'read', 'employees', true)"
      >
        <div class="type-operation">
          <span>1.</span>
          <span>{{ $tt('settings.staff') }}</span>
        </div>
      </router-link>
      <router-link to="/edizm">
        <div class="type-operation">
          <span>2.</span>
          <span>{{ $tt('settings.measurement') }}</span>
        </div>
      </router-link>
      <router-link
        to="/materials/1"
        v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
      >
        <div class="type-operation">
          <span>3.</span>
          <span>{{ $tt('settings.blanks') }}</span>
        </div>
      </router-link>
      <router-link
        v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
        to="/materials/2"
      >
        <div class="type-operation">
          <span>4.</span>
          <span>{{ $tt('settings.purchased') }}</span>
        </div>
      </router-link>
      <router-link
        to="/materials/3"
        v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
      >
        <div class="type-operation">
          <span>5.</span>
          <span>{{ $tt('settings.consumables') }}</span>
        </div>
      </router-link>
      <router-link
        to="/opertechproc"
        v-if="state.hasRoleAcess('settings', 'read', 'operations', true)"
      >
        <div class="type-operation">
          <span>6.</span>
          <span>{{ $tt('settings.processOperations') }}</span>
        </div>
      </router-link>
      <router-link
        v-if="
          state.hasRoleAcess('settings', 'read', 'toolsAndAccessories', true)
        "
        to="/instrosn"
      >
        <div class="type-operation">
          <span>7.</span>
          <span>{{ $tt('settings.equipment') }}</span>
        </div>
      </router-link>
      <router-link
        v-if="state.hasRoleAcess('settings', 'read', 'equipment', true)"
        to="/baseoborud"
      >
        <div class="type-operation">
          <span>8.</span>
          <span>{{ $tt('settings.equipmentBase') }}</span>
        </div>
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
        <div class="type-operation">
          <span>9.</span>
          <span>{{ $tt('settings.nonProduction') }}</span>
        </div>
      </router-link>
      <router-link
        to="/diffsklad"
        v-if="state.hasRoleAcess('settings', 'read', 'deficit', true)"
      >
        <div class="type-operation">
          <span>10.</span>
          <span>{{ $tt('settings.shortage') }}</span>
        </div>
      </router-link>
      <router-link
        to="/uthetwtime"
        v-if="state.hasRoleAcess('settings', 'read', 'timeTracking', true)"
      >
        <div class="type-operation">
          <span>11.</span>
          <span>{{ $tt('settings.workingTime') }}</span>
        </div>
      </router-link>
      <router-link
        to="/rolesuser"
        v-if="state.hasRoleAcess('settings', 'read', 'roles', true)"
      >
        <div class="type-operation">
          <span>12.</span>
          <span>{{ $tt('settings.roles') }}</span>
        </div>
      </router-link>
      <router-link
        to="/dolznuser"
        v-if="state.hasRoleAcess('settings', 'read', 'positionEmployees', true)"
      >
        <div class="type-operation">
          <span>13.</span>
          <span>{{ $tt('settings.positions') }}</span>
        </div>
      </router-link>
      <router-link
        to="/libbarysetting"
        v-if="state.hasRoleAcess('settings', 'read', 'libraryChapter', true)"
      >
        <div class="type-operation">
          <span>14.</span>
          <span>{{ $tt('settings.library') }}</span>
        </div>
      </router-link>
      <router-link
        to="/pricehors"
        v-if="state.hasRoleAcess('settings', 'read', 'normHours', true)"
      >
        <div class="type-operation">
          <span>15.</span>
          <span>{{ $tt('settings.hourlyRate') }}</span>
        </div>
      </router-link>
      <router-link to="/savebasedata">
        <div class="type-operation">
          <span>16.</span>
          <span>{{ $tt('settings.settings') }}</span>
        </div>
      </router-link>
      <router-link to="/actions">
        <div class="type-operation">
          <span>17.</span>
          <span>{{ $tt('settings.action') }}</span>
        </div>
      </router-link>
    </div>
    <h3>Отображение</h3>
    <div v-if="!state.loader">
      <div>
        <h4>Темная тема</h4>
        <div>
          <Checkbox :default="state.blackTheme" @unmount="unmount_theme" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import Checkbox from '@/UI/Checkbox.vue';
import { computed, nextTick, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const router = useRouter();
const state = reactive({
  blackTheme: false,
  loader: true,
  hasRoleAcess: computed(() => authStore.hasRoleAccess)
});

const unmount_theme = event => {
  state.blackTheme = event.changes;

  event.changes
    ? localStorage.setItem('dark-mode', true)
    : localStorage.removeItem('dark-mode');
  nextTick(() => router.go());
};

onMounted(() => {
  state.loader = false;
});
</script>
