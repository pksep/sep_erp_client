<template>
  <section class="inventary__section">
    <PaginationTable
      ref="typeInventaryRef"
      :items="state.getTypeInventary"
      :count="state.getTypeInventaryCount"
      :subTypeId="state.selectEntities.subType"
      :typeId="state.selectEntities.typeId"
      title="Тип"
      :isTypeTable="true"
      :type="InventaryEntitiesTypes.inventaryType"
      @pagination-function="paginationFunction.type"
      @unmount_clear_items="clearInventaryType"
      @change="clickItem"
    />
    <PaginationTable
      ref="subtypeInventaryRef"
      :items="state.getSubtypeInventary"
      :count="state.getSubtypeInventaryCount"
      :subTypeId="state.selectEntities.subType"
      :typeId="state.selectEntities.typeId"
      title="Подтип"
      :type="InventaryEntitiesTypes.inventarySubType"
      @pagination-function="paginationFunction.subType"
      @unmount_clear_items="clearInventarySubtype"
      @change="clickItem"
    />

    <PaginationTable
      :attention="true"
      ref="inventaryRef"
      :items="state.getInventary"
      :count="state.getInventaryCount"
      :subTypeId="state.selectEntities.subType"
      :typeId="state.selectEntities.typeId"
      :isMainTable="true"
      title="Наименование (Марка / типоразмер)"
      :type="InventaryEntitiesTypes.inventary"
      @pagination-function="paginationFunction.inventary"
      @unmount_clear_items="clearInventary"
      @change="clickItem"
    />

    <Loader v-if="state.loader" />
  </section>
</template>
<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import PaginationTable from '@/UI/PaginationTable';
import { InventaryEntitiesTypes } from './enums/enums.ts';
import { useInventaryStore } from '@/stores/inventary';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import type { IInventaryProps } from './interfaces/interfaces.ts';

const props = defineProps<IInventaryProps>();
const inventaryStore = useInventaryStore();

const emits = defineEmits(['click'])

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
  unmountPagination: {
    type: null,
    subType: null,
    inventary: null
  },
  selectEntities: {
    typeId: null,
    subTypeId: null,
    entityId: null
  }
});

const inventaryRef = ref(null);
const subtypeInventaryRef = ref(null);
const typeInventaryRef = ref(null);

const clickItem = async (parametrs: { id: number; type: string }) => {
  state.loader = true;

  state.isDisabled = !state.isDisabled;
  if (parametrs.type === InventaryEntitiesTypes.inventaryType) {
    state.selectEntities.typeId = parametrs.id;
    state.isDisabled = false;
  }
  if (parametrs.type === InventaryEntitiesTypes.inventarySubType) {
    state.selectEntities.subTypeId = parametrs.id;
    state.isDisabled = false;
  }

  if (parametrs.type === InventaryEntitiesTypes.inventary) {
    state.selectEntities.entityId = parametrs.id;
    state.isDisabled = false;
    if (state.getOneInventary?.id !== parametrs.id)
      await inventaryStore.fetchOneInventary(parametrs.id);
    state.loader = false;
  }

  typeInventaryRef.value.changeTdActive(parametrs.type, InventaryEntitiesTypes);
  subtypeInventaryRef.value.changeTdActive(
    parametrs.type,
    InventaryEntitiesTypes
  );
  inventaryRef.value.changeTdActive(parametrs.type, InventaryEntitiesTypes);

  /*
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
  */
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
      clear: () => clearInventaryType(),
      fetch: async parametrs =>
        await inventaryStore.fetchInventaryTypePagination(parametrs)
    }),
  subType: subType =>
    updateDataFetch(subType, {
      clear: () => clearInventarySubtype(),
      fetch: async parametrs =>
        await inventaryStore.fetchInventarySubypePagination(parametrs)
    }),
  inventary: inventary =>
    updateDataFetch(inventary, {
      clear: () => clearInventary(),
      fetch: async parametrs =>
        await inventaryStore.fetchInventaryPagination(parametrs)
    })
};

watch(
  () => props.filterParams,
  () => {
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
</script>

<style scoped>
.inventary__section {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
}
</style>
