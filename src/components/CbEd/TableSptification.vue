<template>
  <div>
    <table class="tables_bf">
      <tr>
        <th>№</th>
        <th>Артикул</th>
        <th>Наименование</th>
        <th>Ед.</th>
        <th>Кол-вл</th>
      </tr>
      <tr>
        <th colspan="4">Сборочные Единицы (Тип СБ)</th>
      </tr>
      <tr
        v-for="(cb, inx) in props.listCbed"
        class="td-row"
        :key="cb.cb"
        @click="openCbed(cb.cb.id)"
      >
        <td>{{ inx + 1 }}</td>
        <td>{{ cb.art }}</td>
        <td>{{ cb.cb.name }}</td>
        <td>
          <span v-if="cb.ez == 1"> шт</span>
          <span v-if="cb.ez == 2"> л </span>
          <span v-if="cb.ez == 3"> кг</span>
          <span v-if="cb.ez == 4"> м </span>
          <span v-if="cb.ez == 5"> м.куб</span>
        </td>
        <td class="center">{{ cb.kol }}</td>
      </tr>
      <tr>
        <th colspan="4">Детали (Тип Д)</th>
      </tr>
      <tr
        v-for="(detal, inx) in state.listDetal"
        :key="detal.det"
        @click="openDetal(detal.det.id)"
        class="td-row"
      >
        <td>{{ inx + 1 }}</td>
        <td>{{ detal.art }}</td>
        <td>{{ detal.det.name }}</td>
        <td>
          <span v-if="detal.ez == 1"> шт</span>
          <span v-if="detal.ez == 2"> л </span>
          <span v-if="detal.ez == 3"> кг</span>
          <span v-if="detal.ez == 4"> м </span>
          <span v-if="detal.ez == 5"> м.куб</span>
        </td>
        <td class="center">{{ detal.kol }}</td>
      </tr>
      <tr>
        <th colspan="4">Стандартные или покупные детали (Тип ПД)</th>
      </tr>
      <tr
        v-for="(material, inx) in props.listPokDet"
        class="td-row"
        @click="openMaterial(material.mat.id)"
        :key="material.mat"
      >
        <td>{{ inx + 1 }}</td>
        <td>{{ material.art }}</td>
        <td>{{ material.mat.name }}</td>
        <td>
          <span v-if="material.ez == 1"> шт</span>
          <span v-if="material.ez == 2"> л </span>
          <span v-if="material.ez == 3"> кг</span>
          <span v-if="material.ez == 4"> м </span>
          <span v-if="material.ez == 5"> м.куб</span>
        </td>
        <td class="center">{{ material.kol }}</td>
      </tr>
      <tr>
        <th colspan="4">Расходные материалы (Тип РМ)</th>
      </tr>
      <tr
        v-for="(material, inx) in props.materialList"
        class="td-row"
        @click="openMaterial(material.mat.id)"
        :key="material.mat"
      >
        <td>{{ inx + 1 }}</td>
        <td>{{ material.art }}</td>
        <td>{{ material.mat.name }}</td>
        <td>
          <span v-if="material.ez == 1"> шт</span>
          <span v-if="material.ez == 2"> л </span>
          <span v-if="material.ez == 3"> кг</span>
          <span v-if="material.ez == 4"> м </span>
          <span v-if="material.ez == 5"> м.куб</span>
        </td>
        <td class="center">{{ material.kol }}</td>
      </tr>
    </table>
    <button
      style="width: 98%"
      v-if="props.izd"
      @click="openComplectModal"
      class="btn"
    >
      Полная спецификация
    </button>
    <ModalCbed
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
    />
    <DetalModal
      :key="state.DetalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
    />
    <MaterialInformation
      :key="state.material_key"
      v-if="state.material_id"
      :id="state.material_id"
    />
    <ComplectModal
      v-if="state.show_complect_modal && props.izd"
      :key="state.key_complect_modal"
      :parametrs="{ type: props.type_izd, obj: props.izd }"
    />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import ComplectModal from '@/components/BaseProduct/ComplectModal';
import MaterialInformation from '@/components/Materials/MaterialInformation';

import { reactive, defineAsyncComponent } from 'vue';

const props = defineProps([
  'listCbed',
  'listDetal',
  'listPokDet',
  'materialList',
  'izd',
  'type_izd'
]);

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

const DetalModal = defineAsyncComponent(
  () => import('@/components/BaseDetal/DetalModal')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/CbedModal')
);

const openComplectModal = () => {
  state.show_complect_modal = true;
  state.key_complect_modal = random(1, 999);
  console.log('sattss');
  console.log(state.show_complect_modal, 'show');
  console.log(props.izd, 'izd');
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
