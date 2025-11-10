<template>
  <BasePage
    class="main-container-sclad"
    data-testid="Sclad-mainContainer-mainContainer"
  >
    <template #title> {{ $tt('leftMenu.warehouse') }} </template>
    <div class="main-container-sclad__content">
      <div class="main-container-sclad__content__group">
        <h3>Дефицит</h3>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'deficitProduction', true)"
          data-testid="Sclad-deficitProduction-deficitProduction"
          class="main-container-sclad__link"
          :to="{ name: 'deficitizd' }"
        >
          {{ $tt('sclad.deficit') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'deficitCbed', true)"
          style="padding-inline: 40px"
          class="main-container-sclad__link"
          data-testid="Sclad-deficitCbed-deficitCbed"
          :to="{ name: 'deficitcbed' }"
        >
          {{ $tt('sclad.assemblies') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'deficitDetal', true)"
          data-testid="Sclad-deficitDetal-deficitDetal"
          class="main-container-sclad__link"
          :to="{ name: 'deficitdetal' }"
        >
          {{ $tt('sclad.partsDeficit') }}
        </router-link>

        <router-link
          v-if="false && hasRoleAcess('sclad', 'read', 'deficitMaterial', true)"
          data-testid="Sclad-deficitMaterial-deficitMaterial"
          class="main-container-sclad__link"
          :to="{ name: 'deficitmaterial' }"
        >
          {{ $tt('sclad.materialdeficit') }}
        </router-link>

        <router-link
          v-if="
            false &&
            hasRoleAcess('sclad', 'read', 'materialDeficitOnPlanMO', true)
          "
          style="padding-inline: 0"
          class="main-container-sclad__link"
          data-testid="Sclad-materialDeficitOnPlanMO"
          :to="{ name: 'defmatplan' }"
        >
          {{ $tt('sclad.shortageOnPlan') }}
        </router-link>

        <router-link
          v-if="
            false &&
            hasRoleAcess('sclad', 'read', 'materialDeficitOnPlanAssembly', true)
          "
          data-testid="Sclad-materialDeficitOnPlanAssembly"
          class="main-container-sclad__link"
          :to="{ name: 'defmatplanass' }"
        >
          {{ $tt('sclad.deficitPerPlan') }}
        </router-link>
      </div>

      <div class="main-container-sclad__content__group">
        <h3>Заказ и приход</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'orderingSuppliers', true)"
          data-testid="Sclad-orderingSuppliers"
          class="main-container-sclad__link"
          :to="{ name: 'ordersuppliers' }"
        >
          {{ $tt('sclad.suppliers') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'orderedWay', true)"
          data-testid="Sclad-orderedWay"
          class="main-container-sclad__link"
          :to="{ name: 'ordertoway' }"
        >
          {{ $tt('sclad.transit') }}
        </router-link>

        <router-link
          v-if="
            hasRoleAcess(
              'sclad',
              'read',
              'receiptsWarehouseForSuppliersAndProduction',
              true
            )
          "
          style="padding-inline: 20px"
          class="main-container-sclad__link"
          data-testid="Sclad-receiptsWarehouseForSuppliersAndProduction"
          :to="{ name: 'comingsclad' }"
        >
          {{ $tt('sclad.warehouse') }}
        </router-link>
      </div>

      <div class="main-container-sclad__content__group">
        <h3>Металлообработка</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'sheetCutting', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-sheetCutting"
          :to="{ name: 'cuttinglist' }"
        >
          {{ $tt('sclad.sheetCutting') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'stockOrderMetalworking', true)"
          data-testid="Sclad-stockOrderMetalworking"
          class="main-container-sclad__link"
          :to="{ name: 'metalloworkingsclad' }"
        >
          {{ $tt('sclad.metalworking') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'metalworkingPackage', true)"
          data-testid="Sclad-metalworkingPackage"
          class="main-container-sclad__link"
          :to="{ name: 'complectmetall' }"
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

      <div class="main-container-sclad__content__group">
        <h3>Сборка</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'completionCbedPlan', true)"
          style="padding-inline: 0"
          data-testid="Sclad-completionCbedPlan"
          class="main-container-sclad__link"
          :to="{ name: 'completcbed' }"
        >
          {{ $tt('sclad.kittingPerPlan') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'completeSets', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-completeSets"
          :to="{
            name: 'complect-kit',
            params: {
              assembly_id: 0,
              childId: 'null',
              childType: 'null'
            }
          }"
        >
          {{ $tt('sclad.sets') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'completionProductPlan', true)"
          style="padding-inline: 40px"
          data-testid="Sclad-completionProductPlan"
          class="main-container-sclad__link"
          :to="{ name: 'complectizd' }"
        >
          {{ $tt('sclad.kittingToPlan') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'stockOrderAssembly', true)"
          data-testid="Sclad-stockOrderAssembly"
          class="main-container-sclad__link"
          :to="{ name: 'assemblysclad' }"
        >
          {{ $tt('sclad.stockOrder') }}
        </router-link>
      </div>

      <div class="main-container-sclad__content__group">
        <h3>Остатки</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'residualsMaterial', true)"
          style="padding-inline: 50px; display: none"
          data-testid="Sclad-residualsMaterial"
          class="main-container-sclad__link"
          :to="{ name: 'ostatolmat' }"
        >
          {{ $tt('sclad.balancesInStock') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'residuals', true)"
          data-testid="Sclad-residuals-residuals"
          class="main-container-sclad__link"
          :to="{ name: 'ostatokprod' }"
        >
          {{ $tt('sclad.balances') }}
        </router-link>
      </div>

      <div class="main-container-sclad__content__group">
        <h3>Аналитика</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'averageConsumption', true)"
          style="padding-inline: 0"
          data-testid="Sclad-averageConsumption"
          class="main-container-sclad__link"
          :to="{ name: 'consumptionall' }"
        >
          {{ $tt('sclad.consumption') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'warehouseConsumption', true)"
          data-testid="Sclad-warehouseConsumption"
          :to="{ name: 'consumptionsclad' }"
        >
          {{ $tt('sclad.consumptionFromWarehouse') }}
        </router-link>
      </div>

      <div class="main-container-sclad__content__group">
        <h3>Задачи на отгрузку</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'shippingTasks', true)"
          data-testid="Sclad-shippingTasks"
          class="main-container-sclad__link"
          :to="{ name: 'issuetopull' }"
        >
          {{ $tt('sclad.shipmentTasks') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'ordersShipped', true)"
          data-testid="Sclad-ordersShipped"
          class="main-container-sclad__link"
          :to="{ name: 'ordercomplit' }"
        >
          {{ $tt('sclad.shipped') }}
        </router-link>
      </div>

      <div class="main-container-sclad__content__group">
        <h3>Остальное</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'revision', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-revision-revision"
          :to="{
            name: 'revision',
            params: {
              entityType: 'null',
              entityId: 'null'
            }
          }"
        >
          {{ $tt('sclad.revision') }}
        </router-link>

        <router-link
          v-if="false && hasRoleAcess('sclad', 'read', 'wasteStorage', true)"
          data-testid="Sclad-wasteStorage"
          class="main-container-sclad__link"
          :to="{ name: 'scladtrash' }"
        >
          {{ $tt('sclad.wasteWarehouse') }}
        </router-link>

        <router-link
          v-if="false && hasRoleAcess('sclad', 'read', 'relocation', true)"
          data-testid="Sclad-relocation"
          class="main-container-sclad__link"
          :to="{ name: 'movingorder' }"
        >
          {{ $tt('sclad.office') }}
        </router-link>

        <router-link
          data-testid="Sclad-onlineBoardLink"
          class="main-container-sclad__link"
          :to="{ name: 'sclad-online-board' }"
        >
          {{ $tt('sclad.onlineBoard') }}
        </router-link>

        <router-link
          data-testid="Sclad-onlineBoardLink"
          class="main-container-sclad__link"
          :to="{ name: 'sclad-board-production' }"
        >
          {{ $tt('sclad.onlineBoardProduction') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'movement', true)"
          data-testid="Sclad-movement-movement"
          class="main-container-sclad__link"
          :to="{ name: 'movement-object' }"
        >
          {{ $tt('sclad.movement') }}
        </router-link>

        <router-link
          class="main-container-sclad__link"
          data-testid="Sclad-racks"
          :to="{ name: 'racks' }"
        >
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
.main-container-sclad__content {
  display: flex;
  align-content: start;
  flex-wrap: wrap;
  flex-direction: column;
  gap: 15px;
  height: calc(100vh - 200px);

  & .main-container-sclad__content__group {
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
