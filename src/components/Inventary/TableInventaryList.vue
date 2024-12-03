<template>
  <section class="inventary__section">
    <PaginationTable
      :type="PaginationTableTypes.type"
      :items="state.getTypeInventary"
      :count="state.getTypeInventaryCount"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.itemId"
      :filterParams="state.filterParams"
      @pagination-function="paginationFunction.type"
      title="Тип (инструмента или оснастки)"
      @unmount-clear-items="clearInventaryType"
      @change="clickItem"
    />
    <PaginationTable
      :type="PaginationTableTypes.subtype"
      :items="state.getSubtypeInventary"
      :count="state.getSubtypeInventaryCount"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.itemId"
      :filterParams="state.filterParams"
      @pagination-function="paginationFunction.subType"
      title="Подтип"
      @unmount-clear-items="clearInventarySubtype"
      @change="clickItem"
    />
    <PaginationTable
      :type="PaginationTableTypes.item"
      :items="state.getInventary"
      :count="state.getInventaryCount"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.itemId"
      :filterParams="state.filterParams"
      @pagination-function="paginationFunction.inventary"
      title="Наименование (Марка / типоразмер)"
      @unmount-clear-items="clearInventary"
      @change="clickItem"
    />

    <Loader v-if="state.loader" />
  </section>
</template>
<script setup lang="ts">
import { computed, reactive, watch, onMounted } from 'vue';
import PaginationTable from '@/UI/PaginationTable';
import { useInventaryStore } from '@/stores/inventary';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import type { IInventaryProps } from './interfaces/interfaces.ts';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';

const props = defineProps<IInventaryProps>();
const inventaryStore = useInventaryStore();

const emits = defineEmits(['click']);

const state = reactive({
  loader: false,
  getTypeInventary: computed(() => inventaryStore.getTypeInventary),
  getSubtypeInventary: computed(() => inventaryStore.getSubtypeInventary),
  getInventary: computed(() => inventaryStore.getInventary),
  getTypeInventaryCount: computed(() => inventaryStore.getTypeInventaryCount),
  getSubtypeInventaryCount: computed(
    () => inventaryStore.getSubtypeInventaryCount
  ),
  getInventaryCount: computed(() => inventaryStore.getInventaryCount),
  getOneInventary: computed(() => inventaryStore.getOneInventary),
  isDisabled: true,
  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
  },
  unmountPagination: {
    type: null,
    subType: null,
    inventary: null
  },
  selectEntities: {
    typeId: null,
    subTypeId: null,
    itemId: null
  }
});

const clickItem = async (parametrs: { id: number; type: string }) => {
  state.loader = true;

  state.isDisabled = !state.isDisabled;
  if (parametrs.type === PaginationTableTypes.type) {
    state.selectEntities.typeId = parametrs.id;
    state.isDisabled = false;
  }
  if (parametrs.type === PaginationTableTypes.subtype) {
    state.selectEntities.subTypeId = parametrs.id;
    state.isDisabled = false;
  }

  if (parametrs.type === PaginationTableTypes.item) {
    state.selectEntities.itemId = parametrs.id;
    state.isDisabled = false;
    if (state.getOneInventary?.id !== parametrs.id)
      await inventaryStore.fetchOneInventary(parametrs.id);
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

const updateFunction = {
  type: type =>
    updateDataFetch(type, {
      fetch: async parametrs =>
        await inventaryStore.fetchInventaryTypePagination(parametrs)
    }),
  subType: subType =>
    updateDataFetch(subType, {
      fetch: async parametrs =>
        await inventaryStore.fetchInventarySubypePagination(parametrs)
    }),
  inventary: inventary =>
    updateDataFetch(inventary, {
      fetch: async parametrs =>
        await inventaryStore.fetchInventaryPagination(parametrs)
    })
};

watch(
  () => props.filterParams,
  () => {
    clearInventaryType();
    clearInventarySubtype();
    clearInventary();
    for (const key of Object.keys(state.unmountPagination)) {
      if (updateFunction[key] !== undefined) {
        updateFunction[key](state.unmountPagination[key]);
      }
    }
  },
  { deep: true }
);

watch(
  () => state.isDisabled,
  () => {
    emits('click', state.isDisabled);
  }
);

const paginationFunction = {
  type: data => {
    state.unmountPagination.type = data;
    updateFunction.type(state.unmountPagination.type);
  },
  subType: data => {
    state.unmountPagination.subType = data;
    updateFunction.subType(state.unmountPagination.subType);
  },
  inventary: data => {
    state.unmountPagination.inventary = data;
    updateFunction.inventary(state.unmountPagination.inventary);
  }
};

onMounted(async () => {
  state.loader = true;
  inventaryStore.clearCacheInventary();
  state.loader = false;
});
</script>

<style scoped>
.inventary__section {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
</style>
