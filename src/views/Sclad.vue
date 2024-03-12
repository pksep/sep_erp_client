<template>
  <div class="main_container_sclad">
    <div class="left_control">
      <div class="first_container_left_block">
        <div>
          <h3>{{ $tt('sclad.productWarehouse') }}</h3>
          <div class="block">
            <div
              v-if="
                getRoleAccesses.accesses.sclad.childrens.deficitProduction.read
              "
              class="type-operation"
              @click="$router.push('/deficitizd')"
            >
              {{ $tt('sclad.deficit') }}
            </div>
            <div
              v-if="getRoleAccesses.accesses.sclad.childrens.deficitCbed.read"
              class="type-operation"
              @click="$router.push('/deficitcbed')"
            >
              {{ $tt('sclad.assemblies') }}
            </div>
            <div
              v-if="getRoleAccesses.accesses.sclad.childrens.deficitDetal.read"
              class="type-operation"
              @click="$router.push('/deficitdetal')"
            >
              {{ $tt('sclad.partsDeficit') }}
            </div>
            <div
              v-if="getRoleAccesses.accesses.sclad.childrens.residuals.read"
              class="type-operation"
              @click="$router.push('/ostatokprod')"
            >
              {{ $tt('sclad.balances') }}
            </div>
            <div
              v-if="getRoleAccesses.accesses.sclad.childrens.revision.read"
              class="type-operation"
              @click="$router.push('/revision')"
            >
              {{ $tt('sclad.revision') }}
            </div>
            <div
              v-if="getRoleAccesses.accesses.sclad.childrens.movement.read"
              class="type-operation"
              @click="$router.push('/movement-object')"
            >
              {{ $tt('sclad.movement') }}
            </div>
          </div>
        </div>
        <div>
          <h3>{{ $tt('sclad.materialsWarehouse') }}</h3>
          <div class="block">
            <div
              v-if="
                getRoleAccesses.accesses.sclad.childrens.deficitMaterial.read
              "
              class="type-operation"
              @click="$router.push('/deficitmaterial')"
            >
              {{ $tt('sclad.materialdeficit') }}
            </div>
            <div
              v-if="
                getRoleAccesses.accesses.sclad.childrens.residualsMaterial.read
              "
              class="type-operation"
              @click="$router.push('/ostatolmat')"
            >
              {{ $tt('sclad.balancesInStock') }}
            </div>
            <div
              v-if="
                getRoleAccesses.accesses.sclad.childrens.orderingSuppliers.read
              "
              class="type-operation"
              @click="$router.push('/ordersuppliers')"
            >
              {{ $tt('sclad.suppliers') }}
            </div>
            <div
              v-if="getRoleAccesses.accesses.sclad.childrens.orderedWay.read"
              class="type-operation"
              @click="$router.push('/ordertoway')"
            >
              {{ $tt('sclad.transit') }}
            </div>
            <div
              v-if="getRoleAccesses.accesses.sclad.childrens.ordersShipped.read"
              class="type-operation"
              @click="$router.push('/ordercomplit')"
            >
              {{ $tt('sclad.shipped') }}
            </div>
            <div
              v-if="
                getRoleAccesses.accesses.sclad.childrens.stockOrderMetalworking
                  .read
              "
              class="type-operation"
              @click="$router.push('/metalloworkingsclad')"
            >
              {{ $tt('sclad.metalworking') }}
            </div>
            <div
              v-if="
                getRoleAccesses.accesses.sclad.childrens.stockOrderAssembly.read
              "
              class="type-operation"
              @click="$router.push('/assemblysclad')"
            >
              {{ $tt('sclad.stockOrder') }}
            </div>
          </div>
        </div>
      </div>
      <div class="footer_left_container">
        <div
          v-if="
            getRoleAccesses.accesses.sclad.childrens.averageConsumption.read
          "
          class="type-operation"
          @click="$router.push('/consumptionall')"
        >
          {{ $tt('sclad.consumption') }}
        </div>
        <div
          v-if="
            getRoleAccesses.accesses.sclad.childrens
              .receiptsWarehouseForSuppliersAndProduction.read
          "
          class="type-operation"
          @click="$router.push('/comingsclad')"
        >
          {{ $tt('sclad.warehouse') }}
        </div>
        <div
          v-if="
            getRoleAccesses.accesses.sclad.childrens.warehouseConsumption.read
          "
          class="type-operation"
          @click="$router.push('/consumptionsclad')"
        >
          {{ $tt('sclad.consumptionFromWarehouse') }}
        </div>
        <div
          v-if="getRoleAccesses.accesses.sclad.childrens.relocation.read"
          class="type-operation"
          @click="$router.push('/movingorder')"
        >
          {{ $tt('sclad.office') }}
        </div>
        <div
          v-if="getRoleAccesses.accesses.sclad.childrens.wasteStorage.read"
          class="type-operation"
          @click="$router.push('/scladtrash')"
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
          v-if="getRoleAccesses.accesses.sclad.childrens.shippingTasks.read"
          @click="$router.push('/issuetopull')"
        >
          {{ $tt('sclad.shipmentTasks') }}
        </div>
        <div
          v-if="
            getRoleAccesses.accesses.sclad.childrens.materialDeficitOnPlanMO
              .read
          "
          class="type-operation"
          @click="$router.push('/defmatplan')"
        >
          {{ $tt('sclad.shortageOnPlan') }}
        </div>
        <div
          v-if="
            getRoleAccesses.accesses.sclad.childrens
              .materialDeficitOnPlanAssembly.read
          "
          class="type-operation"
          @click="$router.push('/defmatplanass')"
        >
          {{ $tt('sclad.deficitPerPlan') }}
        </div>

        <h3>{{ $tt('sclad.metalworkingEquipment') }}</h3>
        <div
          v-if="
            getRoleAccesses.accesses.sclad.childrens.circleProfileCutting.read
          "
          class="small-width-div type-operation"
          @click="$router.push('/cuttingcircle')"
        >
          {{ $tt('sclad.profileCutting') }}
        </div>
        <div
          v-if="getRoleAccesses.accesses.sclad.childrens.sheetCutting.read"
          class="small-width-div type-operation"
          @click="$router.push('/cuttinglist')"
        >
          {{ $tt('sclad.sheetCutting') }}
        </div>
        <div
          v-if="
            getRoleAccesses.accesses.sclad.childrens.metalworkingPackage.read
          "
          class="small-width-div type-operation"
          @click="$router.push('/complectmetall')"
        >
          {{ $tt('sclad.assemblyMetalworking') }}
        </div>
        <h3>{{ $tt('sclad.assemblyAndProduct') }}</h3>
        <div class="direction_flex">
          <div
            v-if="
              getRoleAccesses.accesses.sclad.childrens.completionCbedPlan.read
            "
            class="type-operation"
            @click="$router.push('/completcbed')"
          >
            {{ $tt('sclad.kittingPerPlan') }}
          </div>
          <div
            v-if="
              getRoleAccesses.accesses.sclad.childrens.completionProductPlan
                .read
            "
            class="type-operation"
            @click="$router.push('/complectizd')"
          >
            {{ $tt('sclad.kittingToPlan') }}
          </div>
        </div>
        <div
          v-if="getRoleAccesses.accesses.sclad.childrens.completeSets.read"
          class="small-width-div type-operation"
          @click="$router.push('/complect_kit/0')"
        >
          {{ $tt('sclad.sets') }}
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { mapGetters } from 'vuex';

export default {
  computed: mapGetters(['getRoleAccesses']),
};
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
