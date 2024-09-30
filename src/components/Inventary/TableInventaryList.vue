<template>
  <section class="inventary__section">
    <PaginationTable
      ref="typeInventarRef"
      :items="state.getTypeInventary"
      :count="state.getTypeInventaryCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Тип'"
      :isTypeTable="true"
      :type="'typeInventary'"
      @pagination-function="paginationFunction.type"
      @unmount_clear_items="clearInventaryType"
      @clickItem="clickItem"
    />
    <PaginationTable
      ref="subtypeInventaryRef"
      :items="state.getSubtypeInventary"
      :count="state.getSubtypeInventaryCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Подтип'"
      :type="'subtypeInventary'"
      @pagination-function="paginationFunction.subType"
      @unmount_clear_items="clearInventarySubtype"
      @clickItem="clickItem"
    />

    <PaginationTable
      :attention="true"
      ref="inventaryRef"
      :items="state.getInventary"
      :count="state.getInventaryCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :isMainTable="true"
      :title="'Наименование (Марка / типоразмер)'"
      :type="'inventary'"
      @pagination-function="paginationFunction.inventary"
      @unmount_clear_items="clearInventary"
      @clickItem="clickItem"
    />

    <Loader v-if="state.loader" />
  </section>
</template>
<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import PaginationTable from '@/UI/PaginationTable';
import { useInventaryStore } from '@/stores/inventary';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import type { IInventaryProps } from './interfaces/interfaces.ts';

const props = defineProps<IInventaryProps>();
const inventaryStore = useInventaryStore();

const state = reactive({
  loader: false,
  typeId: null,
  subTypeId: null,
  getTypeInventary: computed(() => inventaryStore.getTypeInventary),
  getSubtypeInventary: computed(() => inventaryStore.getSubtypeInventary),
  getInventary: computed(() => inventaryStore.getInventary),
  getTypeInventaryCount: computed(() => inventaryStore.getTypeInventaryCount),
  getSubtypeInventaryCount: computed(
    () => inventaryStore.getSubtypeInventaryCount
  ),
  getInventaryCount: computed(() => inventaryStore.getInventaryCount),
  getOneInventary: computed(() => inventaryStore.getOneInventary),
  unmountPagination: {
    type: null,
    subType: null,
    inventary: null
  }
});
const inventaryRef = ref(null);
const subtypeInventaryRef = ref(null);
const typeInventarRef = ref(null);

const clickItem = async (inventary, type) => {
  state.loader = true;

  if (type === 'typeInventary') {
    if (state.typeId === inventary.id) {
      state.typeId = null;
      state.subTypeId = null;
      inventaryRef.value.clearFilters();
      subtypeInventaryRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = null;
    state.typeId = inventary.id;
  }

  if (type === 'subtypeInventary') {
    if (state.subTypeId === inventary.id) {
      state.subTypeId = null;
      inventaryRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = inventary.id;
  }

  if (type === 'inventary') {
    if (state.getOneInventary?.id !== inventary.id)
      await inventaryStore.fetchOneInventary(inventary.id);
    state.loader = false;
  }
  state.loader = false;
};

const clearInventaryType = () => {
  inventaryStore.clearInventaryType();
};
const clearInventarySubtype = () => {
  inventaryStore.clearInventarySubtype();
};
const clearInventary = () => {
  inventaryStore.clearInventary();
};

const updateDataFetch = async (data, fn) =>
  useFilterFetch(data, fn, props.filterParams);

watch(
  () => props.filterParams,
  () => {
    updateDataFetch(state.unmountPagination.type, {
      clear: () => clearInventaryType(),
      fetch: async parametrs =>
        await inventaryStore.fetchInventaryTypePagination(parametrs)
    });
    updateDataFetch(state.unmountPagination.subType, {
      clear: () => clearInventarySubtype(),
      fetch: async parametrs =>
        await inventaryStore.fetchInventarySubypePagination(parametrs)
    });
    updateDataFetch(state.unmountPagination.instrument, {
      clear: () => clearInventary(),
      fetch: async parametrs =>
        await inventaryStore.fetchInventarySubypePagination(parametrs)
    });
  },
  { deep: true }
);

const paginationFunction = {
  type: data => {
    state.unmountPagination.type = data;
    updateDataFetch(state.unmountPagination.type, {
      clear: () => clearInventaryType(),
      fetch: async parametrs =>
        await inventaryStore.fetchInventaryTypePagination(parametrs)
    });
  },
  subType: data => {
    state.unmountPagination.subType = data;
    updateDataFetch(state.unmountPagination.subType, {
      clear: () => clearInventarySubtype(),
      fetch: async parametrs =>
        await inventaryStore.fetchInventarySubypePagination(parametrs)
    });
  },
  inventary: data => {
    state.unmountPagination.instrument = data;
    updateDataFetch(state.unmountPagination.instrument, {
      clear: () => clearInventary(),
      fetch: async parametrs =>
        await inventaryStore.fetchInventaryPagination(parametrs)
    });
  }
};
</script>

<style scoped>
.inventary__section {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
}
</style>
