<template>
  <div
    class="main_container_sclad"
    data-testid="Sclad-mainContainer-mainContainer"
  >
    <div class="left_control" data-testid="Sclad-leftControl-leftControl">
      <div
        class="first_container_left_block"
        data-testid="Sclad-firstContainerLeftBlock-firstContainerLeftBlock"
      >
        <div
          data-testid="Sclad-firstContainerLeftBlock-div-firstContainerLeftBlockDiv"
        >
          <h3 data-testid="Sclad-productWarehouse-productWarehouse">
            {{ $tt('sclad.productWarehouse') }}
          </h3>
          <div
            class="block"
            data-testid="Sclad-productWarehouse-block-productWarehouseBlock"
          >
            <div
              v-if="hasRoleAcess('sclad', 'read', 'deficitProduction', true)"
              class="type-operation"
              @click="router.push({ path: '/deficitizd' })"
              data-testid="Sclad-deficitProduction-deficitProduction"
            >
              {{ $tt('sclad.deficit') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'deficitCbed', true)"
              class="type-operation"
              @click="router.push({ path: '/deficitcbed' })"
              data-testid="Sclad-deficitCbed-deficitCbed"
            >
              {{ $tt('sclad.assemblies') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'deficitDetal', true)"
              class="type-operation"
              @click="router.push({ path: '/deficitdetal' })"
              data-testid="Sclad-deficitDetal-deficitDetal"
            >
              {{ $tt('sclad.partsDeficit') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'residuals', true)"
              class="type-operation"
              @click="router.push({ path: '/ostatokprod' })"
              data-testid="Sclad-residuals-residuals"
            >
              {{ $tt('sclad.balances') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'revision', true)"
              class="type-operation"
              @click="router.push({ path: '/revision/null/null' })"
              data-testid="Sclad-revision-revision"
            >
              {{ $tt('sclad.revision') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'movement', true)"
              class="type-operation"
              @click="router.push({ path: '/movement-object' })"
              data-testid="Sclad-movement-movement"
            >
              {{ $tt('sclad.movement') }}
            </div>
          </div>
          <!-- End of Sclad-productWarehouse-block-productWarehouseBlock -->
        </div>
        <div
          data-testid="Sclad-firstContainerLeftBlock-div2-firstContainerLeftBlockDiv2"
        >
          <h3 data-testid="Sclad-materialsWarehouse-materialsWarehouse">
            {{ $tt('sclad.materialsWarehouse') }}
          </h3>
          <div
            class="block"
            data-testid="Sclad-materialsWarehouse-block-materialsWarehouseBlock"
          >
            <div
              v-if="hasRoleAcess('sclad', 'read', 'deficitMaterial', true)"
              class="type-operation"
              @click="router.push({ path: '/deficitmaterial' })"
              data-testid="Sclad-deficitMaterial-deficitMaterial"
            >
              {{ $tt('sclad.materialdeficit') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'residualsMaterial', true)"
              class="type-operation"
              @click="router.push({ path: '/ostatolmat' })"
              data-testid="Sclad-residualsMaterial"
            >
              {{ $tt('sclad.balancesInStock') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'orderingSuppliers', true)"
              class="type-operation"
              @click="router.push({ path: '/ordersuppliers' })"
              data-testid="Sclad-orderingSuppliers"
            >
              {{ $tt('sclad.suppliers') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'orderedWay', true)"
              class="type-operation"
              @click="router.push({ path: '/ordertoway' })"
              data-testid="Sclad-orderedWay"
            >
              {{ $tt('sclad.transit') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'ordersShipped', true)"
              class="type-operation"
              @click="router.push({ path: '/ordercomplit' })"
              data-testid="Sclad-ordersShipped"
            >
              {{ $tt('sclad.shipped') }}
            </div>
            <div
              v-if="
                hasRoleAcess('sclad', 'read', 'stockOrderMetalworking', true)
              "
              class="type-operation"
              @click="router.push({ path: '/metalloworkingsclad' })"
              data-testid="Sclad-stockOrderMetalworking"
            >
              {{ $tt('sclad.metalworking') }}
            </div>
            <div
              v-if="hasRoleAcess('sclad', 'read', 'stockOrderAssembly', true)"
              class="type-operation"
              @click="router.push({ path: '/assemblysclad' })"
              data-testid="Sclad-stockOrderAssembly"
            >
              {{ $tt('sclad.stockOrder') }}
            </div>
          </div>
          <!-- End of materialsWarehouse-block -->
        </div>
        <!-- End of firstContainerLeftBlock-div2 -->
      </div>
      <!-- End of firstContainerLeftBlock -->
      <div
        class="footer_left_container"
        data-testid="Sclad-footerLeftContainer"
      >
        <div
          class="type-operation"
          @click="router.push({ path: '/racks' })"
          data-testid="Sclad-racks"
        >
          {{ $tt('sclad.racks') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'averageConsumption', true)"
          class="type-operation"
          @click="router.push({ path: '/consumptionall' })"
          data-testid="Sclad-averageConsumption"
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
          data-testid="Sclad-receiptsWarehouseForSuppliersAndProduction"
        >
          {{ $tt('sclad.warehouse') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'warehouseConsumption', true)"
          class="type-operation"
          @click="router.push({ path: '/consumptionsclad' })"
          data-testid="Sclad-warehouseConsumption"
        >
          {{ $tt('sclad.consumptionFromWarehouse') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'relocation', true)"
          class="type-operation"
          @click="router.push({ path: '/movingorder' })"
          data-testid="Sclad-relocation"
        >
          {{ $tt('sclad.office') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'wasteStorage', true)"
          class="type-operation"
          @click="router.push({ path: '/scladtrash' })"
          data-testid="Sclad-wasteStorage"
        >
          {{ $tt('sclad.wasteWarehouse') }}
        </div>
      </div>
      <!-- End of footer_left_container -->
    </div>
    <div class="right_control" data-testid="Sclad-rightControl">
      <h3 data-testid="Sclad-planRequirements">
        {{ $tt('sclad.planRequirements') }}
      </h3>
      <div class="block" data-testid="Sclad-planRequirements-block">
        <div
          class="type-operation"
          v-if="hasRoleAcess('sclad', 'read', 'shippingTasks', true)"
          @click="router.push({ path: '/issuetopull' })"
          data-testid="Sclad-shippingTasks"
        >
          {{ $tt('sclad.shipmentTasks') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'materialDeficitOnPlanMO', true)"
          class="type-operation"
          @click="router.push({ path: '/defmatplan' })"
          data-testid="Sclad-materialDeficitOnPlanMO"
        >
          {{ $tt('sclad.shortageOnPlan') }}
        </div>
        <div
          v-if="
            hasRoleAcess('sclad', 'read', 'materialDeficitOnPlanAssembly', true)
          "
          class="type-operation"
          @click="router.push({ path: '/defmatplanass' })"
          data-testid="Sclad-materialDeficitOnPlanAssembly"
        >
          {{ $tt('sclad.deficitPerPlan') }}
        </div>

        <h3 data-testid="Sclad-metalworkingEquipment">
          {{ $tt('sclad.metalworkingEquipment') }}
        </h3>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'circleProfileCutting', true)"
          class="small-width-div type-operation"
          @click="router.push({ path: '/cuttingcircle' })"
          data-testid="Sclad-circleProfileCutting"
        >
          {{ $tt('sclad.profileCutting') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'sheetCutting', true)"
          class="small-width-div type-operation"
          @click="router.push({ path: '/cuttinglist' })"
          data-testid="Sclad-sheetCutting"
        >
          {{ $tt('sclad.sheetCutting') }}
        </div>
        <div
          v-if="hasRoleAcess('sclad', 'read', 'metalworkingPackage', true)"
          class="small-width-div type-operation"
          @click="router.push({ path: '/complectmetall' })"
          data-testid="Sclad-metalworkingPackage"
        >
          {{ $tt('sclad.assemblyMetalworking') }}
        </div>
        <h3 data-testid="Sclad-assemblyAndProduct">
          {{ $tt('sclad.assemblyAndProduct') }}
        </h3>
        <div
          class="direction_flex"
          data-testid="Sclad-assemblyAndProduct-directionFlex"
        >
          <div
            v-if="hasRoleAcess('sclad', 'read', 'completionCbedPlan', true)"
            class="type-operation"
            @click="router.push({ path: '/completcbed' })"
            data-testid="Sclad-completionCbedPlan"
          >
            {{ $tt('sclad.kittingPerPlan') }}
          </div>
          <div
            v-if="hasRoleAcess('sclad', 'read', 'completionProductPlan', true)"
            class="type-operation"
            @click="router.push({ path: '/complectizd' })"
            data-testid="Sclad-completionProductPlan"
          >
            {{ $tt('sclad.kittingToPlan') }}
          </div>
        </div>
        <!-- End of assemblyAndProduct-directionFlex -->
        <div
          v-if="hasRoleAcess('sclad', 'read', 'completeSets', true)"
          class="small-width-div type-operation"
          @click="router.push({ path: '/complect_kit/0' })"
          data-testid="Sclad-completeSets"
        >
          {{ $tt('sclad.sets') }}
        </div>
      </div>
      <!-- End of planRequirements-block -->

      <div class="right_control" data-testid="Sclad-rightControl2">
        <h3 data-testid="Sclad-onlineBoard">{{ $tt('sclad.onlineBoard') }}</h3>
        <div class="block" data-testid="Sclad-onlineBoard-block">
          <div
            class="type-operation"
            @click="router.push({ path: '/online-board' })"
            data-testid="Sclad-onlineBoardLink"
          >
            {{ $tt('sclad.onlineBoard') }}
          </div>
        </div>
        <!-- End of onlineBoard-block -->
      </div>
      <!-- End of rightControl2 -->
    </div>
    <!-- End of right_control -->
  </div>
  <!-- End of main_container_sclad -->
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
