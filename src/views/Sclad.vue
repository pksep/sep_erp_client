<template>
  <div class='main_container_sclad'>
    <div class="left_control">
      <div class='first_container_left_block'>
        <div>
          <h3>{{ $t('sclad.productWarehouse') }}</h3>
          <div class="block">
            <div class="type-operation" @click="$router.push('/deficitizd')">{{ $t('sclad.deficit') }}</div>
            <div class="type-operation" @click="$router.push('/deficitcbed')">{{ $t('sclad.assemblies') }}</div>
            <div class="type-operation" @click="$router.push('/deficitdetal')">{{ $t('sclad.partsDeficit') }}</div>
            <div class="type-operation" @click="$router.push('/ostatokprod')">{{ $t('sclad.balances') }}</div>
            <div class="type-operation" @click="$router.push('/revision')">{{ $t('sclad.revision') }}</div>
            <div class="type-operation" @click="$router.push('/movement-object')">{{ $t('sclad.movement') }}</div>
          </div>
        </div>
        <div>
          <h3>{{ $t('sclad.materialsWarehouse') }}</h3>
          <div class="block">
            <div class="type-operation" @click="$router.push('/deficitmaterial')">{{ $t('sclad.materialdeficit') }}
            </div>
            <div class="type-operation" @click="$router.push('/ostatolmat')">{{ $t('sclad.balancesInStock') }}</div>
            <div class="type-operation" @click="$router.push('/ordersuppliers')">{{ $t('sclad.suppliers') }}</div>
            <div class="type-operation" @click="$router.push('/ordertoway')">{{ $t('sclad.transit') }}</div>
            <div class="type-operation" @click="$router.push('/ordercomplit')">{{ $t('sclad.shipped') }}</div>
            <div class="type-operation" @click="$router.push('/metalloworkingsclad')">{{ $t('sclad.metalworking') }}
            </div>
            <div class="type-operation" @click="$router.push('/assemblysclad')">{{ $t('sclad.stockOrder') }}</div>
          </div>
        </div>
      </div>
      <div class="footer_left_container">
        <div class="type-operation" @click="$router.push('/consumptionall')">{{ $t('sclad.consumption') }}</div>
        <div class="type-operation" @click="$router.push('/comingsclad')">{{ $t('sclad.warehouse') }}</div>
        <div class="type-operation" @click="$router.push('/consumptionsclad')">{{ $t('sclad.consumptionFromWarehouse')
          }}
        </div>
        <div class="type-operation" @click="$router.push('/movingorder')">{{ $t('sclad.office') }}</div>
        <div class="type-operation" @click="$router.push('/scladtrash')">{{ $t('sclad.wasteWarehouse') }}</div>
      </div>
    </div>
    <div class="right_control">
      <h3>{{ $t('sclad.planRequirements') }}</h3>
      <div class="block">
        <div class="type-operation" @click="$router.push('/issuetopull')">{{ $t('sclad.shipmentTasks') }}</div>
        <div class="type-operation" @click="$router.push('/defmatplan')">{{ $t('sclad.shortageOnPlan') }}
        </div>
        <div class="type-operation" @click="$router.push('/defmatplanass')">{{ $t('sclad.deficitPerPlan') }}</div>

        <h3>{{ $t('sclad.metalworkingEquipment') }}</h3>
        <div class="small-width-div type-operation" @click="$router.push('/cuttingcircle')">{{
            $t('sclad.profileCutting') }}</div>
        <div class="small-width-div type-operation" @click="$router.push('/cuttinglist')">{{ $t('sclad.sheetCutting') }}
        </div>
        <div class="small-width-div type-operation" @click="$router.push('/complectmetall')">{{
            $t('sclad.assemblyMetalworking') }}</div>
        <h3>{{ $t('sclad.assemblyAndProduct') }}</h3>
        <div class="direction_flex">
          <div class="type-operation" @click="$router.push('/completcbed')">{{ $t('sclad.kittingPerPlan') }}</div>
          <div class="type-operation" @click="$router.push('/complectizd')">{{ $t('sclad.kittingToPlan') }}</div>
        </div>
        <div class="small-width-div type-operation" @click="$router.push('/complect_kit/0')">{{ $t('sclad.sets') }}
        </div>
      </div>
    </div>
  </div>
</template>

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

.footer_left_container>div {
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