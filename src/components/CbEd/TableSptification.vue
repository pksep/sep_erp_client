<template>
  <div :data-testid="props.dataTestid">
    <table class="tables_bf" data-testid="TableSpecification-Table">
      <thead data-testid="TableSpecification-Thead">
        <tr>
          <th data-testid="TableSpecification-Header-Number">№</th>
          <th data-testid="TableSpecification-Header-Designation">
            Обозначение
          </th>
          <th data-testid="TableSpecification-Header-Name">Наименование</th>
          <th data-testid="TableSpecification-Header-Unit">Ед.</th>
          <th data-testid="TableSpecification-Header-Quantity">Кол-вл</th>
        </tr>
        <tr>
          <th colspan="4" data-testid="TableSpecification-Header-AssemblyUnits">
            Сборочные Единицы (Тип СБ)
          </th>
        </tr>
      </thead>
      <tbody data-testid="TableSpecification-Tbody">
        <tr
          v-for="(cb, inx) in props.listCbed"
          class="td-row"
          :key="cb.id"
          @click="openCbed(cb.id)"
          :data-testid="`TableSpecification-Row-AssemblyUnit${cb.id}`"
        >
          <td :data-testid="`TableSpecification-Assembly-Index${cb.id}`">
            {{ inx + 1 }}
          </td>
          <td :data-testid="`TableSpecification-Assembly-Designation${cb.id}`">
            {{ cb.designation }}
          </td>
          <td :data-testid="`TableSpecification-Assembly-Name${cb.id}`">
            {{ cb.name }}
          </td>
          <td :data-testid="`TableSpecification-Assembly-Units${cb.id}`">
            <span
              v-if="cb.units == 1"
              :data-testid="`TableSpecification-AssemblyUnits-Piece${cb.id}`"
            >
              шт</span
            >
            <span
              v-if="cb.units == 2"
              :data-testid="`TableSpecification-AssemblyUnits-Liter${cb.id}`"
            >
              л
            </span>
            <span
              v-if="cb.units == 3"
              :data-testid="`TableSpecification-AssemblyUnits-Kilogram${cb.id}`"
            >
              кг</span
            >
            <span
              v-if="cb.units == 4"
              :data-testid="`TableSpecification-AssemblyUnits-Meter${cb.id}`"
            >
              м
            </span>
            <span
              v-if="cb.units == 5"
              :data-testid="`TableSpecification-AssemblyUnits-CubicMeter${cb.id}`"
            >
              м.куб</span
            >
          </td>
          <td
            class="center"
            :data-testid="`TableSpecification-AssemblyUnits-Quantity${cb.id}`"
          >
            {{ cb.quantity }}
          </td>
        </tr>
        <tr data-testid="TableSpecification-TableRowDetails">
          <th colspan="4" data-testid="TableSpecification-Header-Details">
            Детали (Тип Д)
          </th>
        </tr>
        <tr
          v-for="(detal, inx) in props.listDetal"
          :key="detal.id"
          @click="openDetal(detal.id)"
          class="td-row"
          :data-testid="`TableSpecification-Row-Detail${detal.id}`"
        >
          <td :data-testid="`TableSpecification-Detal-Index${detal.id}`">
            {{ inx + 1 }}
          </td>
          <td :data-testid="`TableSpecification-Detal-Designation${detal.id}`">
            {{ detal.designation }}
          </td>
          <td :data-testid="`TableSpecification-Detal-Name${detal.id}`">
            {{ detal.name }}
          </td>
          <td :data-testid="`TableSpecification-DetalUnits-${detal.id}`">
            <span
              v-if="detal.units == 1"
              :data-testid="`TableSpecification-DetalUnit-Piece${detal.id}`"
            >
              шт</span
            >
            <span
              v-if="detal.units == 2"
              :data-testid="`TableSpecification-DetalUnit-Liter${detal.id}`"
            >
              л
            </span>
            <span
              v-if="detal.units == 3"
              :data-testid="`TableSpecification-DetalUnit-Kilogramm${detal.id}`"
            >
              кг</span
            >
            <span
              v-if="detal.units == 4"
              :data-testid="`TableSpecification-DetalUnit-Meter${detal.id}`"
            >
              м
            </span>
            <span
              v-if="detal.units == 5"
              :data-testid="`TableSpecification-DetalUnit-CubicMeter${detal.id}`"
            >
              м.куб</span
            >
          </td>
          <td
            class="center"
            :data-testid="`TableSpecification-Quantity-${detal.id}`"
          >
            {{ detal.quantity }}
          </td>
        </tr>
        <tr>
          <th
            colspan="4"
            data-testid="TableSpecification-Header-StandardDetails"
          >
            Стандартные или покупные детали (Тип ПД)
          </th>
        </tr>
        <tr
          v-for="(material, inx) in props.listPokDet"
          class="td-row"
          @click="openMaterial(material.id)"
          :key="material.id"
          :data-testid="`TableSpecification-Row-StandardDetal-${material.id}`"
        >
          <td
            :data-testid="`TableSpecification-StandardDetal-Index${material.id}`"
          >
            {{ inx + 1 }}
          </td>
          <td
            :data-testid="`TableSpecification-StandardDetal-Designation${material.id}`"
          >
            {{ material.designation }}
          </td>
          <td
            :data-testid="`TableSpecification-StandardDetal-Name${material.id}`"
          >
            {{ material.name }}
          </td>
          <td>
            <span
              v-if="material.units == 1"
              :data-testid="`TableSpecification-StandartDetalUnit-Piece${material.id}`"
            >
              шт</span
            >
            <span
              v-if="material.units == 2"
              :data-testid="`TableSpecification-StandartDetalUnit-Liter${material.id}`"
            >
              л
            </span>
            <span
              v-if="material.units == 3"
              :data-testid="`TableSpecification-StandartDetalUnit-Kilogramm${material.id}`"
            >
              кг</span
            >
            <span
              v-if="material.units == 4"
              :data-testid="`TableSpecification-StandartDetalUnit-Meter${material.id}`"
            >
              м
            </span>
            <span
              v-if="material.units == 5"
              :data-testid="`TableSpecification-StandartDetalUnit-CubicMeter${material.id}`"
            >
              м.куб</span
            >
          </td>
          <td
            class="center"
            :data-testid="`TableSpecification-StandartDetalUnit-CubicMeter${material.id}`"
          >
            {{ material.quantity }}
          </td>
        </tr>
        <tr data-testid="TableSpecification-Consumables">
          <th
            colspan="4"
            data-testid="TableSpecification-Header-ConsumableMaterials"
          >
            Расходные материалы (Тип РМ)
          </th>
        </tr>
        <tr
          v-for="(material, inx) in props.materialList"
          class="td-row"
          @click="openMaterial(material.id)"
          :key="material.id"
          :data-testid="`TableSpecification-ConsumableMaterial-Row${material.id}`"
        >
          <td
            :data-testid="`TableSpecification-ConsumableMaterial-Name${material.id}`"
          >
            {{ inx + 1 }}
          </td>
          <td
            :data-testid="`TableSpecification-ConsumableMaterial-Designation${material.id}`"
          >
            {{ material.designation }}
          </td>
          <td
            :data-testid="`TableSpecification-ConsumableMaterial-Name${material.id}`"
          >
            {{ material.name }}
          </td>
          <td>
            <span
              v-if="material.units == 1"
              :data-testid="`TableSpecification-ConsumableMaterialUnit-Piece${material.id}`"
            >
              шт</span
            >
            <span
              v-if="material.units == 2"
              :data-testid="`TableSpecification-ConsumableMaterialUnit-Liter${material.id}`"
            >
              л
            </span>
            <span
              v-if="material.units == 3"
              :data-testid="`TableSpecification-ConsumableMaterialUnit-Killogram${material.id}`"
            >
              кг</span
            >
            <span
              v-if="material.units == 4"
              :data-testid="`TableSpecification-ConsumableMaterialUnit-Meter${material.id}`"
            >
              м
            </span>
            <span
              v-if="material.units == 5"
              :data-testid="`TableSpecification-ConsumableMaterialUnit-CubicMeter${material.id}`"
            >
              м.куб</span
            >
          </td>
          <td
            data-testid="TableSpecification-ConsumableMaterial-Quantity"
            class="center"
          >
            {{ material.quantity }}
          </td>
        </tr>
      </tbody>
    </table>
    <button
      style="width: 98%"
      v-if="props.izd"
      @click="openModalComplect"
      class="btn"
      data-testid="TableSpecification-Button-FullSpecification"
    >
      Полная спецификация
    </button>
    <ModalCbed
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
      :data-testid="`TableSpecification-ModalCbed${state.parametrs_cbed}`"
    />
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
      :data-testid="`TableSpecification-ModalDetal${state.parametrs_detal}`"
    />
    <ModalMaterialInformation
      :key="state.material_key"
      v-if="state.material_id"
      :id="state.material_id"
      :data-testid="`TableSpecification-ModalMaterialInformation${state.material_id}`"
    />
    <ModalComplect
      v-if="state.show_complect_modal && props.izd"
      :key="state.key_complect_modal"
      :parametrs="{ type: props.type_izd, obj: props.izd }"
      :data-testid="`TableSpecification-ModalComplect${props.izd}`"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalComplect from '@/components/BaseProduct/ModalComplect';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation';
import { reactive, defineAsyncComponent } from 'vue';
import { ITableSptificationProps } from '@/components/CbEd/interfaces/interfaces';

const props = withDefaults(defineProps<ITableSptificationProps>(), {
  listDetal: () => [],
  listCbed: () => [],
  materialList: () => [],
  listPokDet: () => [],
  dataTestid: 'TableSpecification-Root'
});

const state = reactive({
  parametrs_detal: null,
  detalModalKey: random(1, 999),
  cbedModalKey: random(1, 999),
  parametrs_cbed: null,
  material_key: random(1, 999),
  material_id: null,

  show_complect_modal: false,
  key_complect_modal: random(1, 999)
});

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);

const openModalComplect = () => {
  state.show_complect_modal = true;
  state.key_complect_modal = random(1, 999);
};

const openCbed = id => {
  if (!id) return false;
  state.cbedModalKey = random(1, 999);
  state.parametrs_cbed = id;
};

const openDetal = id => {
  if (!id) return false;
  state.parametrs_detal = id;
  state.detalModalKey = random(1, 999);
};

const openMaterial = id => {
  state.material_key = random(1, 999);
  state.material_id = id;
};
</script>

<style scoped>
.tables_bf {
  width: 100%;
}
</style>
