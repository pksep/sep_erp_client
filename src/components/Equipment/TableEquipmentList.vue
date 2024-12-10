<template>
  <Filter @unmount="unmountFilterParams" />
  <section class="equipment__section">
    <PaginationTable
      :type="PaginationTableTypes.type"
      :items="state.allEquipmentType"
      :count="state.allEquipmentTypeCount"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.itemId"
      :filter-params="state.filterParams"
      @pagination-function="paginationFunction.type"
      title="Тип (инструмента или оснастки)"
      @unmount-clear-items="clearEquipmentType"
      @change="clickItem"
    />

    <PaginationTable
      :type="PaginationTableTypes.subtype"
      :items="state.allEquipmentSubtype"
      :count="state.allEquipmentSubtypeCount"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.itemId"
      :filter-params="state.filterParams"
      @pagination-function="paginationFunction.subType"
      title="Подтип"
      @unmount-clear-items="clearEquipmentSubtype"
      @change="clickItem"
    />

    <PaginationTable
      :type="PaginationTableTypes.item"
      :items="state.allEquipment"
      :count="state.allEquipmentCount"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.itemId"
      :filter-params="state.filterParams"
      @pagination-function="paginationFunction.equipment"
      title="Наименование (Марка / типоразмер)"
      @unmount-clear-items="clearEquipment"
      @change="clickItem"
    />
    <Loader v-if="state.loader" />
  </section>
</template>
<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import PaginationTable from '@/UI/PaginationTable';
import { useEquipmentStore } from '@/stores/equipment';
import Filter from '@/UI/Filter';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';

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
    itemId: null
  }
});

watch(
  () => state.isDisabled,
  () => {
    emits('click', state.isDisabled);
  }
);

const clickItem = async (parametrs: { id: number; type: string }) => {
  state.loader = true;

  state.isDisabled = !state.isDisabled;

  if (parametrs.type === PaginationTableTypes.type) {
    state.selectEntities.typeId =
      state.selectEntities.typeId === parametrs.id ? null : parametrs.id;
    state.isDisabled = false;
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    state.selectEntities.subTypeId =
      state.selectEntities.subTypeId === parametrs.id ? null : parametrs.id;
    state.isDisabled = false;
  }

  if (parametrs.type === PaginationTableTypes.item) {
    state.selectEntities.itemId = parametrs.id;
    state.isDisabled = false;
    if (state.equipment?.id !== parametrs.id) {
      await equipmentStore.fetchOneEquipment(parametrs.id);
    }
    state.loader = false;
  }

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
    clearEquipmentType();
    clearEquipmentSubtype();
    clearEquipment();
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
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentTypePagination(parametrs)
    }),
  subType: subType =>
    updateDataFetch(subType, {
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentSubtypePagination(parametrs)
    }),
  equipment: equipment =>
    updateDataFetch(equipment, {
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentPagination(parametrs)
    })
};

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
