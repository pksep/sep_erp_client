<template>
  <div>
    <div class="table-yui-kit__border">
      <table class="table-yui-kit">
        <thead class="table-yui-kit__thead">
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored">№</th>
            <th class="table-yui-kit__th colored">Обозначение</th>
            <th class="table-yui-kit__th colored">Наименование</th>
            <th class="table-yui-kit__th colored">Ед.</th>
            <th class="table-yui-kit__th colored">Кол-вл</th>
          </tr>
        </thead>
        <thead>
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th table-specification__colored-th" colspan="5">Сборочные Единицы (Тип СБ)</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(cb, inx) in props.listCbed"
            class="table-yui-kit__tr"
            :key="cb.id"
            @click="openCbed(cb.id)"
          >
            <td class="table-yui-kit__td">{{ inx + 1 }}</td>
            <td class="table-yui-kit__td">{{ cb.designation }}</td>
            <td class="table-yui-kit__td">{{ cb.name }}</td>
            <td class="table-yui-kit__td">
              <span v-if="cb.units == 1"> шт</span>
              <span v-if="cb.units == 2"> л </span>
              <span v-if="cb.units == 3"> кг</span>
              <span v-if="cb.units == 4"> м </span>
              <span v-if="cb.units == 5"> м.куб</span>
            </td>
            <td class="table-yui-kit__td table-yui-kit__td-center">{{ cb.quantity }}</td>
          </tr>
        </tbody>
        <!--
        <thead>
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th text-color" colspan="5">Детали (Тип Д)</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(detal, inx) in props.listDetal"
            :key="detal.id"
            @click="openDetal(detal.id)"
            class="td-row"
          >
            <td>{{ inx + 1 }}</td>
            <td>{{ detal.designation }}</td>
            <td>{{ detal.name }}</td>
            <td>
              <span v-if="detal.units == 1"> шт</span>
              <span v-if="detal.units == 2"> л </span>
              <span v-if="detal.units == 3"> кг</span>
              <span v-if="detal.units == 4"> м </span>
              <span v-if="detal.units == 5"> м.куб</span>
            </td>
            <td class="center">{{ detal.quantity }}</td>
          </tr>
        </tbody>
        <thead>
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th" colspan="5">
              Стандартные или покупные детали (Тип ПД)
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(material, inx) in props.listPokDet"
            class="table-yui-kit__tr"
            @click="openMaterial(material.id)"
            :key="material.id"
          >
            <td class="table-yui-kit__td">{{ inx + 1 }}</td>
            <td class="table-yui-kit__td">{{ material.designation }}</td>
            <td class="table-yui-kit__td">{{ material.name }}</td>
            <td class="table-yui-kit__td">
              <span v-if="material.units == 1"> шт</span>
              <span v-if="material.units == 2"> л </span>
              <span v-if="material.units == 3"> кг</span>
              <span v-if="material.units == 4"> м </span>
              <span v-if="material.units == 5"> м.куб</span>
            </td>
            <td class="table-yui-kit__td__center">{{ material.quantity }}</td>
          </tr>
        </tbody>
        <thead>
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th" colspan="5">Расходные материалы (Тип РМ)</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(material, inx) in props.materialList"
            class="td-row"
            @click="openMaterial(material.id)"
            :key="material.id"
          >
            <td>{{ inx + 1 }}</td>
            <td>{{ material.designation }}</td>
            <td>{{ material.name }}</td>
            <td>
              <span v-if="material.units == 1"> шт</span>
              <span v-if="material.units == 2"> л </span>
              <span v-if="material.units == 3"> кг</span>
              <span v-if="material.units == 4"> м </span>
              <span v-if="material.units == 5"> м.куб</span>
            </td>
            <td class="center">{{ material.quantity }}</td>
          </tr>
        </tbody>
        -->
      </table>
    </div>
    <button
      style="width: 98%"
      v-if="props.izd"
      @click="openModalComplect"
      class="btn"
    >
      Полная спецификация
    </button>
    <ModalCbed
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
    />
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
    />
    <ModalMaterialInformation
      :key="state.material_key"
      v-if="state.material_id"
      :id="state.material_id"
    />
    <ModalComplect
      v-if="state.show_complect_modal && props.izd"
      :key="state.key_complect_modal"
      :parametrs="{ type: props.type_izd, obj: props.izd }"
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
  listPokDet: () => []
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
.table-specification__colored-th {
  /* color: #77a6ff; */
  color: var(--blue-1);
  font-weight: bold;
}
</style>
