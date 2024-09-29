<template>
  <Filter @unmount="unmountFilterParams" />
  <section class="equipment__section">
    <PaginationTable
      ref="typeEquipmentRef"
      :items="state.allEquipmentType"
      :count="state.allEquipmentTypeCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Тип'"
      :isTypeTable="true"
      :type="'typeEquipment'"
      @pagination-function="data => paginationFunction.type(data, parametrs)"
      @unmount_clear_items="clearEquipmentType"
      :filter-params="state.filterParams"
      @clickItem="clickItem"
    />
    <PaginationTable
      ref="subtypeEquipmentRef"
      :items="state.allEquipmentSubtype"
      :count="state.allEquipmentSubtypeCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Подтип'"
      :type="'subtypeEquipment'"
      @pagination-function="data => paginationFunction.subType(data, parametrs)"
      @unmount_clear_items="clearEquipmentSubtype"
      @clickItem="clickItem"
    />

    <PaginationTable
      :attention="true"
      ref="equipmentRef"
      :items="state.allEquipment"
      :count="state.allEquipmentCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :isMainTable="true"
      :title="'Наименование (Марка / типоразмер)'"
      :type="'equipment'"
      @pagination-function="
        data => paginationFunction.equipment(data, parametrs)
      "
      @unmount_clear_items="clearEquipment"
      @clickItem="clickItem"
    />
    <Loader v-if="state.loader" />
  </section>
</template>
<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import PaginationTable from '@/UI/PaginationTable';
import { useEquipmentStore } from '@/stores/equipment';
import Filter from '@/UI/Filter';

const equipmentStore = useEquipmentStore();

const state = reactive({
  loader: false,
  typeId: null,
  subTypeId: null,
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
  }
});

const equipmentRef = ref(null);
const subtypeEquipmentRef = ref(null);
const typeEquipmentRef = ref(null);

const clickItem = async (equipment, type) => {
  state.loader = true;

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

const updateDataFetch = async (data, fn) => {
  fn.clear();

  const parametrs = {
    ...data,
    isFilteredByAttention: state.filterParams.isSortedByAttention,
    isFilteredByDate: state.filterParams.isSortedByDate,
    isFilteredByOwn: state.filterParams.isSortedByOwn
  };

  await fn.fetch(parametrs);
};

watch(
  () => state.filterParams,
  () => {
    updateDataFetch(state.unmountPagination.type, {
      clear: () => clearEquipmentType(),
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentTypePagination(parametrs)
    });
    updateDataFetch(state.unmountPagination.subType, {
      clear: () => clearEquipmentSubtype(),
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentSubypePagination(parametrs)
    });

    updateDataFetch(state.unmountPagination.equipment, {
      clear: () => clearEquipment(),
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentPagination(parametrs)
    });
  },
  { deep: true }
);

const paginationFunction = {
  type: data => {
    state.unmountPagination.type = data;
    updateDataFetch(state.unmountPagination.type, {
      clear: () => clearEquipmentType(),
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentTypePagination(parametrs)
    });
  },
  subType: data => {
    state.unmountPagination.subType = data;
    updateDataFetch(state.unmountPagination.subType, {
      clear: () => clearEquipmentSubtype(),
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentSubypePagination(parametrs)
    });
  },
  equipment: data => {
    state.unmountPagination.equipment = data;
    updateDataFetch(state.unmountPagination.equipment, {
      clear: () => clearEquipment(),
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentPagination(parametrs)
    });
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
