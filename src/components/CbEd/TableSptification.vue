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
        <template v-for="columns of specificationTable" :key="columns.title">
          <thead>
            <tr class="table-yui-kit__tr">
              <th
                class="table-yui-kit__th table-specification__colored-th"
                colspan="5"
              >
                {{ columns.title }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(prop, inx) in columns.props"
              class="table-yui-kit__tr"
              :key="prop.id"
              @click="column.clickFn(prop.id)"
            >
              <td class="table-yui-kit__td">{{ inx + 1 }}</td>
              <td class="table-yui-kit__td">{{ prop.designation }}</td>
              <td class="table-yui-kit__td">{{ prop.name }}</td>
              <td class="table-yui-kit__td" >
                <template v-for="(unit,index) in units" :key="unit" >
                  <span v-if="prop.units === index"> {{ unit[prop.units] }}</span>
                </template>
              </td>
              <td class="table-yui-kit__td table-yui-kit__td-center">
                {{ prop.quantity }}
              </td>
            </tr>
          </tbody>
        </template>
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
import { useSpecificationTable } from '@/components/CbEd/table-specification-items';

const props = withDefaults(defineProps<ITableSptificationProps>(), {
  listDetal: () => [],
  listCbed: () => [],
  materialList: () => [],
  listPokDet: () => []
});

const units = ['шт','л','кг','м','м.куб']

const specificationTable = useSpecificationTable({
  props: props,
  functions: {
    cbed: id => openCbed(id),
    detal: id => openDetal(id),
    material: id => openMaterial(id)
  }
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
