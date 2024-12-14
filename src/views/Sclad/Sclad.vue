<template>
  <div class="main_container_sclad">
    <div class="left_control">
      <div class="first_container_left_block">
        <div>
          <h3>{{ $tt('sclad.productWarehouse') }}</h3>
          <div class="block">
            <div
              v-if="hasRoleAcess('sclad', 'read', 'deficitProduction', true)"
              class="type-operation"
              @click="router.push({ path: '/deficitizd' })"
            >
              {{ $tt('sclad.deficit') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'deficitCbed', true)"
              class="type-operation"
              @click="router.push({ path: '/deficitcbed' })"
            >
              {{ $tt('sclad.assemblies') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'deficitDetal', true)"
              class="type-operation"
              @click="router.push({ path: '/deficitdetal' })"
            >
              {{ $tt('sclad.partsDeficit') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'residuals', true)"
              class="type-operation"
              @click="router.push({ path: '/ostatokprod' })"
            >
              {{ $tt('sclad.balances') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'revision', true)"
              class="type-operation"
              @click="router.push({ path: '/revision/null/null' })"
            >
              {{ $tt('sclad.revision') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'movement', true)"
              class="type-operation"
              @click="router.push({ path: '/movement-object' })"
            >
              {{ $tt('sclad.movement') }}
            </div>
          </div>
        </div>
        <div>
          <h3>{{ $tt('sclad.materialsWarehouse') }}</h3>
          <div class="block">
            <div
              v-if="hasRoleAcess('sclad', 'read', 'deficitMaterial', true)"
              class="type-operation"
              @click="router.push({ path: '/deficitmaterial' })"
            >
              {{ $tt('sclad.materialdeficit') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'residualsMaterial', true)"
              class="type-operation"
              @click="router.push({ path: '/ostatolmat' })"
            >
              {{ $tt('sclad.balancesInStock') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'orderingSuppliers', true)"
              class="type-operation"
              @click="router.push({ path: '/ordersuppliers' })"
            >
              {{ $tt('sclad.suppliers') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'orderedWay', true)"
              class="type-operation"
              @click="router.push({ path: '/ordertoway' })"
            >
              {{ $tt('sclad.transit') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'ordersShipped', true)"
              class="type-operation"
              @click="router.push({ path: '/ordercomplit' })"
            >
              {{ $tt('sclad.shipped') }}
            </div>
            <div
              v-if="
                hasRoleAcess('sclad', 'read', 'stockOrderMetalworking', true)
              "
              class="type-operation"
              @click="router.push({ path: '/metalloworkingsclad' })"
            >
              {{ $tt('sclad.metalworking') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'stockOrderAssembly', true)"
              class="type-operation"
              @click="router.push({ path: '/assemblysclad' })"
            >
              {{ $tt('sclad.stockOrder') }}
            </div>
          </div>
        </div>
      </div>
      <div class="footer_left_container">
        <div class="type-operation" @click="router.push({ path: '/racks' })">
          {{ $tt('sclad.racks') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'averageConsumption', true)"
          class="type-operation"
          @click="router.push({ path: '/consumptionall' })"
        >
          {{ $tt('sclad.consumption') }}
        </div>
        <div
          v-if="
            hasRoleAcess(
              'sclad',
              'read',
              'receiptsWarehouseForSuppliersAndProduction',
              true
            )
          "
          class="type-operation"
          @click="router.push({ path: '/comingsclad' })"
        >
          {{ $tt('sclad.warehouse') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'warehouseConsumption', true)"
          class="type-operation"
          @click="router.push({ path: '/consumptionsclad' })"
        >
          {{ $tt('sclad.consumptionFromWarehouse') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'relocation', true)"
          class="type-operation"
          @click="router.push({ path: '/movingorder' })"
        >
          {{ $tt('sclad.office') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'wasteStorage', true)"
          class="type-operation"
          @click="router.push({ path: '/scladtrash' })"
        >
          {{ $tt('sclad.wasteWarehouse') }}
        </div>
      </div>
    </div>
    <div class="right_control">
      <h3>{{ $tt('sclad.planRequirements') }}</h3>
      <div class="block">
        <div
          class="type-operation"
          v-if="hasRoleAcess('sclad', 'read', 'shippingTasks', true)"
          @click="router.push({ path: '/issuetopull' })"
        >
          {{ $tt('sclad.shipmentTasks') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'materialDeficitOnPlanMO', true)"
          class="type-operation"
          @click="router.push({ path: '/defmatplan' })"
        >
          {{ $tt('sclad.shortageOnPlan') }}
        </div>
        <div
          v-if="
            hasRoleAcess('sclad', 'read', 'materialDeficitOnPlanAssembly', true)
          "
          class="type-operation"
          @click="router.push({ path: '/defmatplanass' })"
        >
          {{ $tt('sclad.deficitPerPlan') }}
        </div>

        <h3>{{ $tt('sclad.metalworkingEquipment') }}</h3>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'circleProfileCutting', true)"
          class="small-width-div type-operation"
          @click="router.push({ path: '/cuttingcircle' })"
        >
          {{ $tt('sclad.profileCutting') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'sheetCutting', true)"
          class="small-width-div type-operation"
          @click="router.push({ path: '/cuttinglist' })"
        >
          {{ $tt('sclad.sheetCutting') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'metalworkingPackage', true)"
          class="small-width-div type-operation"
          @click="router.push({ path: '/complectmetall' })"
        >
          {{ $tt('sclad.assemblyMetalworking') }}
        </div>
        <h3>{{ $tt('sclad.assemblyAndProduct') }}</h3>
        <div class="direction_flex">
          <div
            v-if="hasRoleAcess('sclad', 'read', 'completionCbedPlan', true)"
            class="type-operation"
            @click="router.push({ path: '/completcbed' })"
          >
            {{ $tt('sclad.kittingPerPlan') }}
          </div>
          <div
            v-if="hasRoleAcess('sclad', 'read', 'completionProductPlan', true)"
            class="type-operation"
            @click="router.push({ path: '/complectizd' })"
          >
            {{ $tt('sclad.kittingToPlan') }}
          </div>
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'completeSets', true)"
          class="small-width-div type-operation"
          @click="router.push({ path: '/complect_kit/0' })"
        >
          {{ $tt('sclad.sets') }}
        </div>
      </div>

      <div class="right_control">
        <h3>{{ $tt('sclad.onlineBoard') }}</h3>
        <div class="block">
          <div
            class="type-operation"
            @click="router.push({ path: '/online-board' })"
          >
            {{ $tt('sclad.onlineBoard') }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();
const hasRoleAcess = computed(() => authStore.hasRoleAccess);
</script>
<style scoped>
.main_container_sclad {
  display: flex;
  margin-top: 20px;
}

.main_container_sclad * {
  margin: 5px;
}

.direction_flex {
  display: flex;
}

.left_control {
  width: 600px;
  display: flex;
  flex-direction: column;
}

.first_container_left_block {
  display: flex;
  justify-content: center;
}

.footer_left_container > div {
  width: 90%;
}

.footer_left_container {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.type-operation {
  text-align: center;
}

.right_control {
  width: 600px;
  padding: 5px;
}

.right_control .block {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.small-width-div {
  width: 90%;
}
</style>
