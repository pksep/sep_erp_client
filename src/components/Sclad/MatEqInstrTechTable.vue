<template>
  <div data-testid="MatEqInstrTechTable-scroll-table">
    <div class="scroll-table table_material">
      <table
        style="width: 200px"
        data-testid="MatEqInstrTechTable-category-table"
      >
        <thead>
          <tr>
            <th data-testid="MatEqInstrTechTable-category-header">Категория</th>
          </tr>
        </thead>
        <tbody>
          <tr
            :class="`td-row ${state.select_type == 'all' ? 'td-row-all' : ''}`"
            @click="e => getCategory('all')"
            data-testid="MatEqInstrTechTable-category-all"
          >
            <td>Все</td>
          </tr>
          <tr
            :class="`td-row ${state.select_type == 'material' ? 'td-row-all' : ''}`"
            @click="e => getCategory('material')"
            data-testid="MatEqInstrTechTable-category-material"
          >
            <td>Материалы</td>
          </tr>
          <tr
            :class="`td-row ${state.select_type == 'instrument' ? 'td-row-all' : ''}`"
            @click="e => getCategory('instrument')"
            data-testid="MatEqInstrTechTable-category-instrument"
          >
            <td>Инструмент</td>
          </tr>
          <tr
            :class="`td-row ${state.select_type == 'equipment' ? 'td-row-all' : ''}`"
            @click="e => getCategory('equipment')"
            data-testid="MatEqInstrTechTable-category-equipment"
          >
            <td>Обдование</td>
          </tr>
          <tr
            :class="`td-row ${state.select_type == 'tech' ? 'td-row-all' : ''}`"
            @click="e => getCategory('tech')"
            data-testid="MatEqInstrTechTable-category-tech"
          >
            <td>Техника и Инвенарь</td>
          </tr>
        </tbody>
      </table>

      <table style="width: 150px" data-testid="MatEqInstrTechTable-type-table">
        <thead>
          <tr>
            <th data-testid="MatEqInstrTechTable-type-header">Тип</th>
          </tr>
        </thead>
        <tbody>
          <tr
            class="td-row"
            v-for="typ of state.allTypeMaterials"
            :key="typ"
            @click="e => clickToSort(e.target, typ, 'type', 'material')"
            :data-testid="`MatEqInstrTechTable-type-material-${typ.name}`"
          >
            <td>{{ typ.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="typ of state.allEquipmentType"
            :key="typ"
            @click="e => clickToSort(e.target, typ, 'type', 'equipment')"
            :data-testid="`MatEqInstrTechTable-type-equipment-${typ.name}`"
          >
            <td>{{ typ.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="typ of state.allTypeInstrument"
            :key="typ"
            @click="e => clickToSort(e.target, typ, 'type', 'instrument')"
            :data-testid="`MatEqInstrTechTable-type-instrument-${typ.name}`"
          >
            <td>{{ typ.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="typ of state.getTypeInventary"
            :key="typ"
            @click="e => clickToSort(e.target, typ, 'type', 'tech')"
            :data-testid="`MatEqInstrTechTable-type-tech-${typ.name}`"
          >
            <td>{{ typ.name }}</td>
          </tr>
        </tbody>
      </table>

      <table
        style="width: 150px"
        data-testid="MatEqInstrTechTable-subtype-table"
      >
        <thead>
          <tr>
            <th data-testid="MatEqInstrTechTable-subtype-header">Подтип</th>
          </tr>
        </thead>
        <tbody>
          <tr
            class="td-row"
            v-for="p_type of state.allSubTypeMaterial"
            :key="p_type"
            @click="e => clickToSort(e.target, p_type, 'podM', 'material')"
            :data-testid="`MatEqInstrTechTable-subtype-material-${p_type.name}`"
          >
            <td>{{ p_type.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of state.allEquipmentSubtype"
            :key="p_type"
            @click="e => clickToSort(e.target, p_type, 'podT', 'equipment')"
            :data-testid="`MatEqInstrTechTable-subtype-equipment-${p_type.name}`"
          >
            <td>{{ p_type.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of state.allSubtypeInstrument"
            :key="p_type"
            @click="e => clickToSort(e.target, p_type, 'podT', 'instrument')"
            :data-testid="`MatEqInstrTechTable-subtype-instrument-${p_type.name}`"
          >
            <td>{{ p_type.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of state.getSubtypeInventary"
            :key="p_type"
            @click="e => clickToSort(e.target, p_type, 'podT', 'tech')"
            :data-testid="`MatEqInstrTechTable-subtype-tech-${p_type.name}`"
          >
            <td>{{ p_type.name }}</td>
          </tr>
        </tbody>
      </table>

      <table data-testid="MatEqInstrTechTable-name-table">
        <thead>
          <tr>
            <th data-testid="MatEqInstrTechTable-name-header">Наименование</th>
          </tr>
          <tr>
            <Search
              :placeholder="`Поиск по наименованиям`"
              @unmount="keySearch"
              data-testid="MatEqInstrTechTable-search"
            />
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="subtypeMaterial of state.getAllMaterials"
            :key="subtypeMaterial"
            :data-testid="`MatEqInstrTechTable-name-material-${subtypeMaterial.name}`"
          >
            <td
              @click="e => setProd(subtypeMaterial, e.target, 'mat')"
              class="td-row"
            >
              {{ subtypeMaterial.name }}
            </td>
          </tr>
          <tr
            v-for="instrument of state.allInstruments"
            :key="instrument"
            :data-testid="`MatEqInstrTechTable-name-instrument-${instrument.name}`"
          >
            <td
              @click="e => setProd(instrument, e.target, 'tools')"
              class="td-row"
            >
              {{ instrument.name }}
            </td>
          </tr>
          <tr
            v-for="equipment of state.allEquipment"
            :key="equipment"
            :data-testid="`MatEqInstrTechTable-name-equipment-${equipment.name}`"
          >
            <td @click="e => setProd(equipment, e.target, 'eq')" class="td-row">
              {{ equipment.name }}
            </td>
          </tr>
          <tr
            v-for="inventary of state.getInventary"
            :key="inventary"
            :data-testid="`MatEqInstrTechTable-name-tech-${inventary.name}`"
          >
            <td
              @click="e => setProd(inventary, e.target, 'inventary')"
              class="td-row"
            >
              {{ inventary.name }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <Loader v-if="state.loader" data-testid="MatEqInstrTechTable-loader" />
  </div>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { useMaterialStore } from '@/stores/material';
import { reactive, onMounted, computed } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';
import { useInstrumentStore } from '@/stores/instrument';
import { useInventaryStore } from '@/stores/inventary';

const inventaryStore = useInventaryStore();
const instrumentStore = useInstrumentStore();
const equipmentStore = useEquipmentStore();
const materialStore = useMaterialStore();

const emit = defineEmits(['unmount']);

const state = reactive({
  span_type: null,
  span_ptype: null,
  span_name: null,
  select_type: 'all',
  loader: false,
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  allInstruments: computed(() => instrumentStore.allInstruments),
  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipment: computed(() => equipmentStore.allEquipment),
  getTypeInventary: computed(() => inventaryStore.getTypeInventary),
  getSubtypeInventary: computed(() => inventaryStore.getSubtypeInventary),
  getInventary: computed(() => inventaryStore.getInventary),
  allEquipmentSubtype: computed(() => equipmentStore.allEquipmentSubtype)
});

const clickToSort = (span, obj, type_click, type_object) => {
  if (type_click == 'type')
    state.span_type = eSelectSpan(state.span_type, span);
  else state.span_ptype = eSelectSpan(state.span_ptype, span);

  switch (type_object) {
    case 'material':
      materialStore.filterByNameMaterial(obj);
      break;
    case 'equipment':
      if (type_click == 'type') equipmentStore.filterAllPTEquipment(obj);
      if (type_click == 'podT') equipmentStore.getOneEquipmentPType(obj.id);
      break;
    case 'instrument':
      if (type_click == 'type') instrumentStore.filterAllpInstrument(obj);
      if (type_click == 'podT') instrumentStore.getAllPTInstances(obj.id);
      break;
    case 'tech':
      if (type_click == 'type')
        inventaryStore.filterNameInventaryByPT(obj.inventary);
      if (type_click == 'podT')
        inventaryStore.filterNameInventaryByPT(obj.inventary);
      break;
  }
};

const keySearch = str => {
  switch (state.select_type) {
    case 'material':
      materialStore.searchMaterialMutation(str);
      break;
    case 'equipment':
      equipmentStore.searchEq(str);
      break;
    case 'instrument':
      instrumentStore.searchNameInst(str);
      break;
    case 'tech':
      inventaryStore.searchInventary(str);
      break;
  }
};

const setProd = (obj, span, type) => {
  state.span_name = eSelectSpan(state.span_name, span);
  emit('unmount', { obj, type });
};

const clearAllState = () => {
  materialStore.clearCascheMaterial();
  instrumentStore.clearCascheInstrument();
  equipmentStore.clearCascheEquipment();
  inventaryStore.clearCascheInventary();
};

const getCategory = async (type = 'material') => {
  clearAllState();
  state.select_type = type;

  state.loader = true;
  switch (type) {
    case 'instrument':
      await instrumentStore.fetchAllInstruments();
      await instrumentStore.fetchAllInstrumentsType();
      await instrumentStore.fetchAllInstrumentsSubtype();
      break;
    case 'equipment':
      await equipmentStore.fetchAllEquipment();
      await equipmentStore.getAllEquipmentPType();
      await equipmentStore.fetchAllEquipmentType();
      break;
    case 'tech':
      await inventaryStore.fetchAllInventary();
      await inventaryStore.fetchAllPInventary();
      await inventaryStore.fetchAllNameInventary();
      break;
    default: // all
      await materialStore.getAllTypeMaterial();
      await materialStore.getAllSubtypeMaterial();
      await materialStore.fetchMaterialsNoLight();
  }

  state.loader = false;
};
onMounted(async () => {
  state.loader = true;
  await getCategory();
  state.loader = false;
});
</script>

<style scoped>
.table_material {
  display: flex;
  height: 500px;
  width: 95%;
}
.checkbox_parent {
  height: 15px;
}
table {
  height: fit-content;
}
</style>
