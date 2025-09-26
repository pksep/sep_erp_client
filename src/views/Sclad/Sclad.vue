<template>
  <BasePage
    class="main_container_sclad"
    data-testid="Sclad-mainContainer-mainContainer"
  >
    <template #title> {{ $tt('leftMenu.warehouse') }} </template>
    <div class="main_container_sclad__content">
      <div class="main_container_sclad__content__group">
        <h3>Дефицит</h3>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'deficitProduction', true)"
          :to="{ name: 'deficitizd' }"
          data-testid="Sclad-deficitProduction-deficitProduction"
        >
          {{ $tt('sclad.deficit') }}
        </router-link>
        <router-link
          style="padding-inline: 40px"
          v-if="hasRoleAcess('sclad', 'read', 'deficitCbed', true)"
          :to="{ name: 'deficitcbed' }"
          data-testid="Sclad-deficitCbed-deficitCbed"
        >
          {{ $tt('sclad.assemblies') }}
        </router-link>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'deficitDetal', true)"
          :to="{ name: 'deficitdetal' }"
          data-testid="Sclad-deficitDetal-deficitDetal"
        >
          {{ $tt('sclad.partsDeficit') }}
        </router-link>
        <router-link
          v-if="false && hasRoleAcess('sclad', 'read', 'deficitMaterial', true)"
          :to="{ name: 'deficitmaterial' }"
          data-testid="Sclad-deficitMaterial-deficitMaterial"
        >
          {{ $tt('sclad.materialdeficit') }}
        </router-link>
        <router-link
          style="padding-inline: 0"
          v-if="
            false &&
            hasRoleAcess('sclad', 'read', 'materialDeficitOnPlanMO', true)
          "
          :to="{ name: 'defmatplan' }"
          data-testid="Sclad-materialDeficitOnPlanMO"
        >
          {{ $tt('sclad.shortageOnPlan') }}
        </router-link>
        <router-link
          v-if="
            false &&
            hasRoleAcess('sclad', 'read', 'materialDeficitOnPlanAssembly', true)
          "
          :to="{ name: 'defmatplanass' }"
          data-testid="Sclad-materialDeficitOnPlanAssembly"
        >
          {{ $tt('sclad.deficitPerPlan') }}
        </router-link>
      </div>

      <div class="main_container_sclad__content__group">
        <h3>Заказ и приход</h3>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'orderingSuppliers', true)"
          :to="{ name: 'ordersuppliers' }"
          data-testid="Sclad-orderingSuppliers"
        >
          {{ $tt('sclad.suppliers') }}
        </router-link>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'orderedWay', true)"
          :to="{ name: 'ordertoway' }"
          data-testid="Sclad-orderedWay"
        >
          {{ $tt('sclad.transit') }}
        </router-link>
        <router-link
          style="padding-inline: 20px"
          v-if="
            hasRoleAcess(
              'sclad',
              'read',
              'receiptsWarehouseForSuppliersAndProduction',
              true
            )
          "
          :to="{ name: 'comingsclad' }"
          data-testid="Sclad-receiptsWarehouseForSuppliersAndProduction"
        >
          {{ $tt('sclad.warehouse') }}
        </router-link>
      </div>

      <div class="main_container_sclad__content__group">
        <h3>Металлообработка</h3>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'sheetCutting', true)"
          :to="{ name: 'cuttinglist' }"
          data-testid="Sclad-sheetCutting"
        >
          {{ $tt('sclad.sheetCutting') }}
        </router-link>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'stockOrderMetalworking', true)"
          :to="{ name: 'metalloworkingsclad' }"
          data-testid="Sclad-stockOrderMetalworking"
        >
          {{ $tt('sclad.metalworking') }}
        </router-link>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'metalworkingPackage', true)"
          :to="{ name: 'complectmetall' }"
          data-testid="Sclad-metalworkingPackage"
        >
          {{ $tt('sclad.assemblyMetalworking') }}
        </router-link>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'circleProfileCutting', true)"
          :to="{ name: 'cuttingcircle' }"
          data-testid="Sclad-circleProfileCutting"
        >
          {{ $tt('sclad.profileCutting') }}
        </router-link>
      </div>
      <div class="main_container_sclad__content__group">
        <h3>Сборка</h3>
        <router-link
          style="padding-inline: 0"
          v-if="hasRoleAcess('sclad', 'read', 'completionCbedPlan', true)"
          :to="{ name: 'completcbed' }"
          data-testid="Sclad-completionCbedPlan"
        >
          {{ $tt('sclad.kittingPerPlan') }}
        </router-link>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'completeSets', true)"
          :to="{
            name: 'complect-kit',
            params: {
              assembly_id: 0,
              childId: 'null',
              childType: 'null'
            }
          }"
          data-testid="Sclad-completeSets"
        >
          {{ $tt('sclad.sets') }}
        </router-link>
        <router-link
          style="padding-inline: 40px"
          v-if="hasRoleAcess('sclad', 'read', 'completionProductPlan', true)"
          :to="{ name: 'complectizd' }"
          data-testid="Sclad-completionProductPlan"
        >
          {{ $tt('sclad.kittingToPlan') }}
        </router-link>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'stockOrderAssembly', true)"
          :to="{ name: 'assemblysclad' }"
          data-testid="Sclad-stockOrderAssembly"
        >
          {{ $tt('sclad.stockOrder') }}
        </router-link>
      </div>
      <div class="main_container_sclad__content__group">
        <h3>Остатки</h3>
        <router-link
          style="padding-inline: 50px; display: none"
          v-if="hasRoleAcess('sclad', 'read', 'residualsMaterial', true)"
          :to="{ name: 'ostatolmat' }"
          data-testid="Sclad-residualsMaterial"
        >
          {{ $tt('sclad.balancesInStock') }}
        </router-link>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'residuals', true)"
          :to="{ name: 'ostatokprod' }"
          data-testid="Sclad-residuals-residuals"
        >
          {{ $tt('sclad.balances') }}
        </router-link>
      </div>
      <div class="main_container_sclad__content__group">
        <h3>Аналитика</h3>
        <router-link
          style="padding-inline: 0"
          v-if="hasRoleAcess('sclad', 'read', 'averageConsumption', true)"
          :to="{ name: 'consumptionall' }"
          data-testid="Sclad-averageConsumption"
        >
          {{ $tt('sclad.consumption') }}
        </router-link>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'warehouseConsumption', true)"
          :to="{ name: 'consumptionsclad' }"
          data-testid="Sclad-warehouseConsumption"
        >
          {{ $tt('sclad.consumptionFromWarehouse') }}
        </router-link>
      </div>
      <div class="main_container_sclad__content__group">
        <h3>Задачи на отгрузку</h3>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'shippingTasks', true)"
          :to="{ name: 'issuetopull' }"
          data-testid="Sclad-shippingTasks"
        >
          {{ $tt('sclad.shipmentTasks') }}
        </router-link>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'ordersShipped', true)"
          :to="{ name: 'ordercomplit' }"
          data-testid="Sclad-ordersShipped"
        >
          {{ $tt('sclad.shipped') }}
        </router-link>
      </div>
      <div class="main_container_sclad__content__group">
        <h3>Остальное</h3>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'revision', true)"
          :to="{
            name: 'revision',
            params: {
              entityType: 'null',
              entityId: 'null'
            }
          }"
          data-testid="Sclad-revision-revision"
        >
          {{ $tt('sclad.revision') }}
        </router-link>
        <router-link
          v-if="false && hasRoleAcess('sclad', 'read', 'wasteStorage', true)"
          :to="{ name: 'scladtrash' }"
          data-testid="Sclad-wasteStorage"
        >
          {{ $tt('sclad.wasteWarehouse') }}
        </router-link>
        <router-link
          v-if="false && hasRoleAcess('sclad', 'read', 'relocation', true)"
          :to="{ name: 'movingorder' }"
          data-testid="Sclad-relocation"
        >
          {{ $tt('sclad.office') }}
        </router-link>
        <router-link
          :to="{ name: 'sclad-online-board' }"
          data-testid="Sclad-onlineBoardLink"
        >
          {{ $tt('sclad.onlineBoard') }}
        </router-link>
        <router-link
          :to="{ name: 'sclad-board-production' }"
          data-testid="Sclad-onlineBoardLink"
        >
          {{ $tt('sclad.onlineBoardProduction') }}
        </router-link>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'movement', true)"
          :to="{ name: 'movement-object' }"
          data-testid="Sclad-movement-movement"
        >
          {{ $tt('sclad.movement') }}
        </router-link>
        <router-link :to="{ name: 'racks' }" data-testid="Sclad-racks">
          {{ $tt('sclad.racks') }}
        </router-link>
      </div>
    </div>
  </BasePage>
</template>
<script setup lang="ts">
import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import BasePage from '@/components/BasePage/BasePage.vue';

const authStore = useAuthStore();
const hasRoleAcess = computed(() => authStore.hasRoleAccess);
</script>
<style scoped>
.main_container_sclad__content {
  display: flex;
  align-content: start;
  flex-wrap: wrap;
  flex-direction: column;
  gap: 15px;
  height: calc(100vh - 200px);

  & .main_container_sclad__content__group {
    padding: 15px;
    border-radius: 5px;
    background-color: var(--white);
    width: 280px;

    & > h3 {
      font-weight: 700;
      font-size: 16px;
      line-height: 100%;
      margin: 0 0 15px;
      color: var(--blue1);
    }

    & > a {
      width: 250px;
      height: 75px;
      display: flex;
      align-items: center;
      text-align: center;
      justify-content: center;
      margin-bottom: 10px;
      background-color: var(--blue15);
      border-radius: 15px;
      padding: 25px;
      font-size: 14px;
      color: var(--black3) !important;

      &:hover {
        border: 1px solid var(--blue1);
      }

      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}
</style>
