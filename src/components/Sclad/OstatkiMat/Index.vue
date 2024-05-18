<template>
  <div>
    <h3>Остатки материалов на складе</h3>
    <div>
      <div class="block header_block">
        <DatePicterRange @unmount="changeDatePicterRange" />
      </div>
    </div>

    <div>
      <div class="scroll-table table_material" style="height: 100%">
        <table style="width: 200px">
          <tr>
            <th>Категория</th>
          </tr>
          <tr
            :class="`td-row + ${state.typeCategory == 'all' ? ' td-row-all' : ''}`"
            @click="setCategories('all')"
          >
            <td>Все</td>
          </tr>
          <tr
            :class="`td-row + ${state.typeCategory == 'mat' ? ' td-row-all' : ''}`"
            @click="setCategories('mat')"
          >
            <td>Материалы</td>
          </tr>
          <tr
            :class="`td-row + ${state.typeCategory == 'tools' ? ' td-row-all' : ''}`"
            @click="setCategories('tools')"
          >
            <td>Инструмент</td>
          </tr>
          <tr
            :class="`td-row + ${state.typeCategory == 'eq' ? ' td-row-all' : ''}`"
            @click="setCategories('eq')"
          >
            <td>Обдование</td>
          </tr>
          <tr
            :class="`td-row + ${state.typeCategory == 'inventary' ? ' td-row-all' : ''}`"
            @click="setCategories('inventary')"
          >
            <td>Техника и Инвенарь</td>
          </tr>
          <tr class="td-row">
            <td>Склад Отходов</td>
          </tr>
        </table>
        <table style="width: 150px">
          <tr>
            <th>Тип</th>
          </tr>
          <tr
            class="td-row"
            v-for="typ of state.allTypeMaterials"
            :key="typ"
            @click="clickMat(typ, 'type')"
          >
            <td>{{ typ.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="typ of state.allEquipmentType"
            :key="typ"
            @click="clickEq(typ, 'type')"
          >
            <td>{{ typ.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="typ of state.allTInstrument"
            :key="typ"
            @click="clickTools(typ, 'type')"
          >
            <td>{{ typ.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="typ of state.getTInventary"
            :key="typ"
            @click="clickInventary(typ, 'type')"
          >
            <td>{{ typ.name }}</td>
          </tr>
        </table>
        <table style="width: 150px">
          <tr>
            <th>Подтип</th>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of state.allSubTypeMaterial"
            :key="p_type"
            @click="clickMat(p_type, 'subtypeMaterial')"
          >
            <td>{{ p_type.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of state.allEquipmentPType"
            :key="p_type"
            @click="clickEq(p_type, 'podT')"
          >
            <td>{{ p_type.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of state.allPTInstrument"
            :key="p_type"
            @click="clickTools(p_type, 'podT')"
          >
            <td>{{ p_type.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of state.getPTInventary"
            :key="p_type"
            @click="clickInventary(p_type, 'podT')"
          >
            <td>{{ p_type.name }}</td>
          </tr>
        </table>

        <TableItems
          :items="state.selectItems"
          :key="state.typeCategory"
          :typeCategory="state.typeCategory"
        />
        <h3 v-if="!state.selectItems.length" style="margin-left: 10px">
          Результаты отстутствуют
        </h3>
      </div>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import TableItems from './TableItems';
import DatePicterRange from '@/UI/DatePicterRange';
import { useMaterialStore } from '@/stores/material';

import { reactive, onMounted, computed, watch } from 'vue';
import { useStore } from 'vuex';
import { useEquipmentStore } from '@/stores/equipment.ts';

const equipmentStore = useEquipmentStore();
const store = useStore();
const materialStore = useMaterialStore();

const state = reactive({
  span: null,
  instansLet: 0,
  loader: false,

  material: null,
  span_material: null,

  selectItems: [],
  typeCategory: 'all',
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  allTInstrument: computed(() => store.getters.allTInstrument),
  allPTInstrument: computed(() => store.getters.allPTInstrument),
  allPPTInstrument: computed(() => store.getters.allPPTInstrument),
  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentPType: computed(() => equipmentStore.allEquipmentPType),
  allEquipment: computed(() => equipmentStore.allEquipment),
  getTInventary: computed(() => store.getters.getTInventary),
  getPTInventary: computed(() => store.getters.getPTInventary),
  getInventary: computed(() => store.getters.getInventary)
});

watch(
  () => state.typeCategory,
  async news => {
    state.loader = true;

    if (news == 'mat') await getOnlyMaterialDeficit();
    if (news == 'tools') await getOnlyInstrumentDeficit();
    if (news == 'eq') await getOnlyEquipmentDeficit();
    if (news == 'inventary') await getOnlyInventarytDeficit();

    state.loader = false;
  }
);

const clickMat = (mat, type) => {
  if (type == 'type') {
    state.material = mat;
    materialStore.setOneTypeMaterialMytation(mat);
    materialStore.filterByNameMaterialById(mat);
    if (
      mat.subtypeMaterials &&
      mat.subtypeMaterials.length &&
      state.instansLet != 1
    )
      materialStore.filterMaterialBySubtype(mat.subtypeMaterials);
    else materialStore.getAllSubtypeMaterial(1);
  }

  if (type == 'subtypeMaterial') materialStore.filterByNameMaterialById(mat);
};

const clickEq = (eq, type) => {
  if (type == 'type') equipmentStore.filterAllPTEquipment(eq);
  if (type == 'podT') equipmentStore.getOneEquipmentPType(eq.id);
};

const clickTools = (tools, type) => {
  if (type == 'type') store.commit('filterAllpInstrument', tools);
  if (type == 'podT') store.dispatch('getAllPTInstances', tools.id);
};

const clickInventary = (inventary, type) => {
  if (type == 'type')
    store.commit('filterNameInventaryByPT', inventary.inventary);
  if (type == 'podT')
    store.commit('filterNameInventaryByPT', inventary.inventary);
};

const setCategories = type => {
  state.typeCategory = type;
};

const changeDatePicterRange = val => {
  console.log(val);
};

const getOnlyMaterialDeficit = async () => {
  clearAllState();

  await materialStore.getAllTypeMaterial();
  await materialStore.getAllSubtypeMaterial();
  await materialStore.fetchMaterialsNoLight();

  state.selectItems = state.getAllMaterials;
};

const getOnlyInstrumentDeficit = async () => {
  clearAllState();

  await store.dispatch('getAllNameInstrument');
  await store.dispatch('fetchAllInstruments');
  await store.dispatch('getPTInstrumentList');

  state.selectItems = state.allPPTInstrument;
};

const getOnlyEquipmentDeficit = async () => {
  clearAllState();

  await equipmentStore.fetchAllEquipment(true);
  await equipmentStore.getAllEquipmentPType();
  await equipmentStore.fetchAllEquipmentType();

  state.selectItems = state.allEquipment;
};

const getOnlyInventarytDeficit = async () => {
  clearAllState();

  await store.dispatch('fetchAllInventary');
  await store.dispatch('fetchAllPInventary');
  await store.dispatch('fetchAllNameInventary');

  state.selectItems = state.getInventary;
};

const clearAllState = () => {
  materialStore.clearCascheMaterial();
  store.commit('clearCascheInstrument');
  equipmentStore.clearCascheEquipment();
  store.commit('clearCascheInventary');

  state.selectItems = [];
};

onMounted(async () => {
  state.loader = true;

  clearAllState();

  state.typeCategory = 'mat';

  state.loader = false;
});
</script>

<style scoped>
.table_material {
  display: flex;
}
table {
  height: fit-content;
}
.span_td {
  display: flex;
  flex-direction: column;
}
.span_td > span {
  text-align: center;
}
.tooltiptext {
  display: flex;
  flex-direction: column;
}
.number_td {
  width: 10px;
}
</style>
