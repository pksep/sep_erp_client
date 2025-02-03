<template>
  <div data-testid="Settings-Container">
    <h3 data-testid="Settings-Title">Настройки</h3>
    <div class="operation-block" data-testid="Settings-OperationBlock">
      <router-link
        to="/employee"
        v-if="state.hasRoleAcess('settings', 'read', 'employees', true)"
        data-testid="Settings-Link-Employees"
      >
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-Employees"
        >
          <span data-testid="Settings-Number-1">1.</span>
          <span data-testid="Settings-Text-Employees">{{
            $tt('settings.staff')
          }}</span>
        </div>
      </router-link>
      <router-link to="/edizm" data-testid="Settings-Link-Measurement">
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-Measurement"
        >
          <span data-testid="Settings-Number-2">2.</span>
          <span data-testid="Settings-Text-Measurement">{{
            $tt('settings.measurement')
          }}</span>
        </div>
      </router-link>
      <router-link
        to="/materials/1"
        v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
        data-testid="Settings-Link-Blanks"
      >
        <div class="type-operation" data-testid="Settings-TypeOperation-Blanks">
          <span data-testid="Settings-Number-3">3.</span>
          <span data-testid="Settings-Text-Blanks">{{
            $tt('settings.blanks')
          }}</span>
        </div>
      </router-link>
      <router-link
        v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
        to="/materials/2"
        data-testid="Settings-Link-Purchased"
      >
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-Purchased"
        >
          <span data-testid="Settings-Number-4">4.</span>
          <span data-testid="Settings-Text-Purchased">{{
            $tt('settings.purchased')
          }}</span>
        </div>
      </router-link>
      <router-link
        to="/materials/3"
        v-if="state.hasRoleAcess('settings', 'read', 'material', true)"
        data-testid="Settings-Link-Consumables"
      >
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-Consumables"
        >
          <span data-testid="Settings-Number-5">5.</span>
          <span data-testid="Settings-Text-Consumables">{{
            $tt('settings.consumables')
          }}</span>
        </div>
      </router-link>
      <router-link
        to="/opertechproc"
        v-if="state.hasRoleAcess('settings', 'read', 'operations', true)"
        data-testid="Settings-Link-ProcessOperations"
      >
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-ProcessOperations"
        >
          <span data-testid="Settings-Number-6">6.</span>
          <span data-testid="Settings-Text-ProcessOperations">{{
            $tt('settings.processOperations')
          }}</span>
        </div>
        <span data-testid="Settings-Number-6">6.</span>
        <span data-testid="Settings-Text-ProcessOperations">{{
          $tt('settings.processOperations')
        }}</span>
      </router-link>
      <router-link
        v-if="
          state.hasRoleAcess('settings', 'read', 'toolsAndAccessories', true)
        "
        to="/instrosn"
        data-testid="Settings-Link-Equipment"
      >
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-Equipment"
        >
          <span data-testid="Settings-Number-7">7.</span>
          <span data-testid="Settings-Text-Equipment">{{
            $tt('settings.equipment')
          }}</span>
        </div>
      </router-link>
      <router-link
        v-if="state.hasRoleAcess('settings', 'read', 'equipment', true)"
        to="/baseoborud"
        data-testid="Settings-Link-EquipmentBase"
      >
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-EquipmentBase"
        >
          <span data-testid="Settings-Number-8">8.</span>
          <span data-testid="Settings-Text-EquipmentBase">{{
            $tt('settings.equipmentBase')
          }}</span>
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
        data-testid="Settings-Link-NonProduction"
      >
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-NonProduction"
        >
          <span data-testid="Settings-Number-9">9.</span>
          <span data-testid="Settings-Text-NonProduction">{{
            $tt('settings.nonProduction')
          }}</span>
        </div>
      </router-link>
      <router-link
        to="/diffsklad"
        v-if="state.hasRoleAcess('settings', 'read', 'deficit', true)"
        data-testid="Settings-Link-Shortage"
      >
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-Shortage"
        >
          <span data-testid="Settings-Number-10">10.</span>
          <span data-testid="Settings-Text-Shortage">{{
            $tt('settings.shortage')
          }}</span>
        </div>
      </router-link>
      <router-link
        to="/uthetwtime"
        v-if="state.hasRoleAcess('settings', 'read', 'timeTracking', true)"
        data-testid="Settings-Link-WorkingTime"
      >
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-WorkingTime"
        >
          <span data-testid="Settings-Number-11">11.</span>
          <span data-testid="Settings-Text-WorkingTime">{{
            $tt('settings.workingTime')
          }}</span>
        </div>
      </router-link>
      <router-link
        to="/rolesuser"
        v-if="state.hasRoleAcess('settings', 'read', 'roles', true)"
        data-testid="Settings-Link-Roles"
      >
        <div class="type-operation" data-testid="Settings-TypeOperation-Roles">
          <span data-testid="Settings-Number-12">12.</span>
          <span data-testid="Settings-Text-Roles">{{
            $tt('settings.roles')
          }}</span>
        </div>
      </router-link>
      <router-link
        to="/dolznuser"
        v-if="state.hasRoleAcess('settings', 'read', 'positionEmployees', true)"
        data-testid="Settings-Link-Positions"
      >
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-Positions"
        >
          <span data-testid="Settings-Number-13">13.</span>
          <span data-testid="Settings-Text-Positions">{{
            $tt('settings.positions')
          }}</span>
        </div>
      </router-link>
      <router-link
        to="/libbarysetting"
        v-if="state.hasRoleAcess('settings', 'read', 'libraryChapter', true)"
        data-testid="Settings-Link-Library"
      >
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-Library"
        >
          <span data-testid="Settings-Number-14">14.</span>
          <span data-testid="Settings-Text-Library">{{
            $tt('settings.library')
          }}</span>
        </div>
      </router-link>
      <router-link
        to="/pricehors"
        v-if="state.hasRoleAcess('settings', 'read', 'normHours', true)"
        data-testid="Settings-Link-HourlyRate"
      >
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-HourlyRate"
        >
          <span data-testid="Settings-Number-15">15.</span>
          <span data-testid="Settings-Text-HourlyRate">{{
            $tt('settings.hourlyRate')
          }}</span>
        </div>
      </router-link>
      <router-link to="/savebasedata" data-testid="Settings-Link-SaveBaseData">
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-SaveBaseData"
        >
          <span data-testid="Settings-Number-16">16.</span>
          <span data-testid="Settings-Text-SaveBaseData">{{
            $tt('settings.settings')
          }}</span>
        </div>
      </router-link>
      <router-link to="/actions" data-testid="Settings-Link-Actions">
        <div
          class="type-operation"
          data-testid="Settings-TypeOperation-Actions"
        >
          <span data-testid="Settings-Number-17">17.</span>
          <span data-testid="Settings-Text-Actions">{{
            $tt('settings.action')
          }}</span>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';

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
