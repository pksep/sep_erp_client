<template>
  <div :data-testid="props.dataTestid">
    <div
      class="scroll-table table_material"
      data-testid="MatEqInstrTechTable-scrollTable"
    >
      <table
        style="width: 200px"
        data-testid="MatEqInstrTechTable-CategoryTable"
      >
        <thead data-testid="MatEqInstrTechTable-Header">
          <tr data-testid="MatEqInstrTechTable-Category-Header">
            <th data-testid="MatEqInstrTechTable-Category-HeaderData">
              Категория
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            :class="`td-row ${state.select_type == 'all' ? 'td-row-all' : ''}`"
            @click="e => getCategory('all')"
            data-testid="MatEqInstrTechTable-Category-All"
          >
            <td data-testid="MatEqInstrTechTable-Category-AllData">Все</td>
          </tr>
          <tr
            :class="`td-row ${state.select_type == 'material' ? 'td-row-all' : ''}`"
            @click="e => getCategory('material')"
            data-testid="MatEqInstrTechTable-Category-Material"
          >
            <td data-testid="MatEqInstrTechTable-Category-MaterialData">
              Материалы
            </td>
          </tr>
          <tr
            :class="`td-row ${state.select_type == 'instrument' ? 'td-row-all' : ''}`"
            @click="e => getCategory('instrument')"
            data-testid="MatEqInstrTechTable-Category-Instrument"
          >
            <td data-testid="MatEqInstrTechTable-Category-InstrumentData">
              Инструмент
            </td>
          </tr>
          <tr
            :class="`td-row ${state.select_type == 'equipment' ? 'td-row-all' : ''}`"
            @click="e => getCategory('equipment')"
            data-testid="MatEqInstrTechTable-Category-Equipment"
          >
            <td data-testid="MatEqInstrTechTable-Category-EquipmentData">
              Оборудование
            </td>
          </tr>
          <tr
            :class="`td-row ${state.select_type == 'tech' ? 'td-row-all' : ''}`"
            @click="e => getCategory('tech')"
            data-testid="MatEqInstrTechTable-Category-Tech"
          >
            <td>Техника и Инвенарь</td>
          </tr>
        </tbody>
      </table>

      <table style="width: 150px" data-testid="MatEqInstrTechTable-TypeTable">
        <thead data-testid="MatEqInstrTechTable-TypeTable-Thead">
          <tr data-testid="MatEqInstrTechTable-TypeTable-TableRow">
            <th data-testid="MatEqInstrTechTable-TypeHeader">Тип</th>
          </tr>
        </thead>
        <tbody>
          <tr
            class="td-row"
            v-for="typ of state.allTypeMaterials"
            :key="typ.id"
            @click="e => clickToSort(e.target, typ, 'type', 'material')"
            :data-testid="`MatEqInstrTechTable-TypeMaterial${typ.id}`"
          >
            <td>{{ typ.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="typ of state.allEquipmentType"
            :key="typ.id"
            @click="e => clickToSort(e.target, typ, 'type', 'equipment')"
            :data-testid="`MatEqInstrTechTable-TypeEquipment${typ.id}`"
          >
            <td>{{ typ.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="typ of state.allTypeInstrument"
            :key="typ.id"
            @click="e => clickToSort(e.target, typ, 'type', 'instrument')"
            :data-testid="`MatEqInstrTechTable-TypeInstrument${typ.id}`"
          >
            <td>{{ typ.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="typ of state.getTypeInventary"
            :key="typ.id"
            @click="e => clickToSort(e.target, typ, 'type', 'tech')"
            :data-testid="`MatEqInstrTechTable-TypeTech${typ.id}`"
          >
            <td>{{ typ.name }}</td>
          </tr>
        </tbody>
      </table>

      <table
        style="width: 150px"
        data-testid="MatEqInstrTechTable-Subtype-Table"
      >
        <thead>
          <tr data-testid="MatEqInstrTechTable-Subtype-HeaderRow">
            <th data-testid="MatEqInstrTechTable-Subtype-Header">Подтип</th>
          </tr>
        </thead>
        <tbody>
          <tr
            class="td-row"
            v-for="p_type of state.allSubTypeMaterial"
            :key="p_type.id"
            @click="e => clickToSort(e.target, p_type, 'podM', 'material')"
            :data-testid="`MatEqInstrTechTable-SubtypeMaterial-${p_type.id}`"
          >
            <td>{{ p_type.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of state.allEquipmentSubtype"
            :key="p_type.id"
            @click="e => clickToSort(e.target, p_type, 'podT', 'equipment')"
            :data-testid="`MatEqInstrTechTable-SubtypeEquipment-${p_type.id}`"
          >
            <td>{{ p_type.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of state.allSubtypeInstrument"
            :key="p_type.id"
            @click="e => clickToSort(e.target, p_type, 'podT', 'instrument')"
            :data-testid="`MatEqInstrTechTable-SubtypeInstrument-${p_type.id}`"
          >
            <td>{{ p_type.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of state.getSubtypeInventary"
            :key="p_type.id"
            @click="e => clickToSort(e.target, p_type, 'podT', 'tech')"
            :data-testid="`MatEqInstrTechTable-SubtypeTech-${p_type.id}`"
          >
            <td>{{ p_type.name }}</td>
          </tr>
        </tbody>
      </table>

      <table data-testid="MatEqInstrTechTable-NameTable">
        <thead data-testid="MatEqInstrTechTable-Thead">
          <tr data-testid="MatEqInstrTechTable-Thead-TableRow">
            <th data-testid="MatEqInstrTechTable-Name-Header">Наименование</th>
          </tr>
          <tr data-testid="MatEqInstrTechTable-Thead-SearchRow">
            <Search
              :placeholder="`Поиск по наименованиям`"
              @unmount="keySearch"
              data-testid="MatEqInstrTechTable-SearchInput"
            />
          </tr>
        </thead>
        <tbody data-testid="MatEqInstrTechTable-Tbody">
          <tr
            v-for="subtypeMaterial of state.getAllMaterials"
            :key="subtypeMaterial.id"
            :data-testid="`MatEqInstrTechTable-NameMaterial${subtypeMaterial.id}`"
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
            :key="instrument.id"
            :data-testid="`MatEqInstrTechTable-NameInstrument${instrument.id}`"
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
            :data-testid="`MatEqInstrTechTable-NameEquipment${equipment.id}`"
          >
            <td @click="e => setProd(equipment, e.target, 'eq')" class="td-row">
              {{ equipment.name }}
            </td>
          </tr>
          <tr
            v-for="inventary of state.getInventary"
            :key="inventary"
            :data-testid="`MatEqInstrTechTable-NameTech${inventary.id}`"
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

    <Loader v-if="state.loader" data-testid="MatEqInstrTechTable-Loader" />
  </div>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { useMaterialStore } from '@/stores/material';
import { reactive, onMounted, computed } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';
import { useInstrumentStore } from '@/stores/instrument';
import { useInventaryStore } from '@/stores/inventary';
import { IDataTestidProp } from '@/utils/types/types';

const inventaryStore = useInventaryStore();
const instrumentStore = useInstrumentStore();
const equipmentStore = useEquipmentStore();
const materialStore = useMaterialStore();

const emit = defineEmits(['unmount']);

const props = defineProps<IDataTestidProp>();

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

const clickToSort = (span, entity, type_click, type_object) => {
  if (type_click == 'type')
    state.span_type = eSelectSpan(state.span_type, span);
  else state.span_ptype = eSelectSpan(state.span_ptype, span);

  switch (type_object) {
    case 'material':
      materialStore.filterByNameMaterial(entity);
      break;
    case 'equipment':
      if (type_click == 'type') equipmentStore.filterAllPTEquipment(entity);
      if (type_click == 'podT') equipmentStore.getOneEquipmentPType(entity.id);
      break;
    case 'instrument':
      if (type_click == 'type') instrumentStore.filterAllpInstrument(entity);
      if (type_click == 'podT') instrumentStore.getAllPTInstances(entity.id);
      break;
    case 'tech':
      if (type_click == 'type')
        inventaryStore.filterNameInventaryByPT(entity.inventary);
      if (type_click == 'podT')
        inventaryStore.filterNameInventaryByPT(entity.inventary);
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

const setProd = (entity, span, type) => {
  state.span_name = eSelectSpan(state.span_name, span);
  emit('unmount', { entity, type });
};

const clearAllState = () => {
  materialStore.clearCascheMaterial();
  instrumentStore.clearCascheInstrument();
  equipmentStore.clearCascheEquipment();
  inventaryStore.clearCacheInventary();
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
