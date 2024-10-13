<template>
  <Filter @unmount="unmountFilterParams" />
  <section class="equipment__section">
    <PaginationTable
      ref="typeEquipmentRef"
      :items="state.allEquipmentType"
      :count="state.allEquipmentTypeCount"
      :subTypeId="state.selectEntities.subTypeId"
      :typeId="state.selectEntities.typeId"
      title="Тип"
      :isTypeTable="true"
      :type="EquipmentEntitiesTypes.equipmentType"
      @pagination-function="paginationFunction.type"
      @unmount_clear_items="clearEquipmentType"
      @change="clickItem"
    />
    <PaginationTable
      ref="subtypeEquipmentRef"
      :items="state.allEquipmentSubtype"
      :count="state.allEquipmentSubtypeCount"
      :subTypeId="state.selectEntities.subTypeId"
      :typeId="state.selectEntities.typeId"
      title="Подтип"
      :type="EquipmentEntitiesTypes.equipmentSubType"
      @pagination-function="paginationFunction.subType"
      @unmount_clear_items="clearEquipmentSubtype"
      @change="clickItem"
    />

    <PaginationTable
      ref="equipmentRef"
      :attention="true"
      :items="state.allEquipment"
      :count="state.allEquipmentCount"
      :subTypeId="state.selectEntities.subTypeId"
      :typeId="state.selectEntities.typeId"
      :isMainTable="true"
      title="Наименование (Марка / типоразмер)"
      :type="EquipmentEntitiesTypes.equipment"
      @pagination-function="paginationFunction.equipment"
      @unmount_clear_items="clearEquipment"
      @change="clickItem"
    />
    <Loader v-if="state.loader" />
  </section>
</template>
<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import PaginationTable from '@/UI/PaginationTable';
import { useEquipmentStore } from '@/stores/equipment';
import Filter from '@/UI/Filter';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import { EquipmentEntitiesTypes } from './enums/enums.ts';

const equipmentStore = useEquipmentStore();
const emits = defineEmits(['click']);

const state = reactive({
  loader: false,
  typeId: null,
  subTypeId: null,
  isDisabled: true,
  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
  },
  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentSubtype: computed(() => equipmentStore.allEquipmentSubtype),
  allEquipment: computed(() => equipmentStore.allEquipment),
  allEquipmentTypeCount: computed(() => equipmentStore.allEquipmentTypeCount),
  allEquipmentSubtypeCount: computed(
    () => equipmentStore.allEquipmentSubtypeCount
  ),
  allEquipmentCount: computed(() => equipmentStore.allEquipmentCount),
  equipment: computed(() => equipmentStore.equipment),
  unmountPagination: {
    type: null,
    subType: null,
    equipment: null
  },
  selectEntities: {
    typeId: null,
    subTypeId: null,
    entityId: null
  }
});

const equipmentRef = ref(null);
const subtypeEquipmentRef = ref(null);
const typeEquipmentRef = ref(null);

watch(
  () => state.isDisabled,
  () => {
    emits('click', state.isDisabled);
  }
);

const clickItem = async (parametrs: { id: number; type: string }) => {
  state.loader = true;

  state.isDisabled = !state.isDisabled;

  if (parametrs.type === EquipmentEntitiesTypes.equipmentType) {
    state.selectEntities.typeId = parametrs.id;
    state.isDisabled = false;
  }

  if (parametrs.type === EquipmentEntitiesTypes.equipmentSubType) {
    state.selectEntities.subTypeId = parametrs.id;
    state.isDisabled = false;
  }

  if (parametrs.type === EquipmentEntitiesTypes.equipment) {
    state.selectEntities.entityId = parametrs.id;
    state.isDisabled = false;
    if (state.equipment?.id !== parametrs.id) {
      await equipmentStore.fetchOneEquipment(parametrs.id);
    }
    state.loader = false;
  }

  typeEquipmentRef.value.changeTdActive(parametrs.type, EquipmentEntitiesTypes);
  subtypeEquipmentRef.value.changeTdActive(
    parametrs.type,
    EquipmentEntitiesTypes
  );
  equipmentRef.value.changeTdActive(parametrs.type, EquipmentEntitiesTypes);

  /*
  if (type === 'typeEquipment') {
    if (state.typeId === equipment.id) {
      state.typeId = null;
      state.subTypeId = null;
      equipmentRef.value.clearFilters();
      subtypeEquipmentRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = null;
    state.typeId = equipment.id;
  }

  if (type === 'subtypeEquipment') {
    if (state.subTypeId === equipment.id) {
      state.subTypeId = null;
      equipmentRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = equipment.id;
  }

  if (type === 'equipment') {
    if (state.equipment?.id !== equipment.id)
      await equipmentStore.fetchOneEquipment(equipment.id);
    state.loader = false;
  }
  */
  state.loader = false;
};

const clearEquipmentType = () => {
  equipmentStore.clearEquipmentType();
};
const clearEquipmentSubtype = () => {
  equipmentStore.clearEquipmentSubtype();
};
const clearEquipment = () => {
  equipmentStore.clearEquipment();
};

const unmountFilterParams = async filter => (state.filterParams = filter);

watch(
  () => state.filterParams,
  () => {
    updateFunction.type(state.unmountPagination.type);
    updateFunction.subType(state.unmountPagination.subType);
    updateFunction.equipment(state.unmountPagination.equipment);
  },
  { deep: true }
);

const updateDataFetch = async (data, fn) =>
  await useFilterFetch(data, fn, state.filterParams);

const updateFunction = {
  type: type =>
    updateDataFetch(type, {
      clear: () => clearEquipmentType(),
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentTypePagination(parametrs)
    }),
  subType: subType =>
    updateDataFetch(subType, {
      clear: () => clearEquipmentSubtype(),
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentSubypePagination(parametrs)
    }),
  equipment: equipment => updateDataFetch(equipment, {
      clear: () => clearEquipment(),
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentPagination(parametrs)
   })
}

const paginationFunction = {
  type: data => {
    state.unmountPagination.type = data;
    updateFunction.type(state.unmountPagination.type);
  },
  subType: data => {
    state.unmountPagination.subType = data;
    updateFunction.subType(state.unmountPagination.subType);
  },
  equipment: data => {
    state.unmountPagination.equipment = data;
    updateFunction.equipment(state.unmountPagination.equipment);
  }
};
</script>

<style scoped>
.equipment__section {
  display: grid;
  grid-template-columns: repeat(3, 0.9fr);
  gap: 10px;
}
</style>
