<template>
  <Filter @unmount="unmountFilterParams" />
  <div class="instruments__switch">
    <YSwitch
      class="instruments__switch-block"
      :items="state.instruments"
      @change="({ index }) => instansTools(index)"
    />
  </div>
  <section class="instruments__tables">
    <PaginationTable
      :type="PaginationTableTypes.type"
      :items="state.allTypeInstrument"
      :count="state.allTypeInstrumentCount"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.itemId"
      :instans="state.instanceType"
      :filter-params="state.filterParams"
      @pagination-function="paginationFunction.type"
      title="Тип (инструмента или оснастки)"
      @unmount-clear-items="clearTypeInstrument"
      @change="clickItem"
    />

    <PaginationTable
      :type="PaginationTableTypes.subtype"
      :items="state.allSubtypeInstrument"
      :count="state.allSubtypeInstrumentCount"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.itemId"
      :instans="state.instanceType"
      :filter-params="state.filterParams"
      @pagination-function="paginationFunction.subType"
      title="Подтип"
      @unmount-clear-items="clearSubtypeInstrument"
      @change="clickItem"
    />

    <PaginationTable
      :type="PaginationTableTypes.item"
      :items="state.allInstruments"
      :count="state.allInstrumentCount"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.itemId"
      :instans="state.instanceType"
      :filter-params="state.filterParams"
      @pagination-function="paginationFunction.instrument"
      title="Подтип"
      @unmount-clear-items="clearInstrument"
      @change="clickItem"
    />
    <Loader v-if="state.loader" />
  </section>
</template>
<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import Filter from '@/UI/Filter';
import PaginationTable from '@/UI/PaginationTable';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';

const emits = defineEmits(['click']);

const instrumentStore = useInstrumentStore();

const state = reactive({
  loader: false,
  instanceType: 0,
  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
  },
  isDisabled: true,
  instruments: ['Все', 'Инструмент', 'Оснастка', 'Мерительный инструмент'],
  unmountPagination: {
    type: null,
    subType: null,
    instrument: null
  },
  selectEntities: {
    typeId: null,
    subTypeId: null,
    itemId: null
  },
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  allInstruments: computed(() => instrumentStore.allInstruments),
  allTypeInstrumentCount: computed(
    () => instrumentStore.allTypeInstrumentCount
  ),
  allSubtypeInstrumentCount: computed(
    () => instrumentStore.allSubtypeInstrumentCount
  ),
  allInstrumentCount: computed(() => instrumentStore.allInstrumentCount),
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument)
});

watch(
  () => state.isDisabled,
  () => {
    emits('click', state.isDisabled);
  }
);

const clickItem = async (parametrs: {
  id: number;
  type: string;
  active: boolean;
}) => {
  state.loader = true;

  if (parametrs.type === PaginationTableTypes.type) {
    if (state.selectEntities.typeId === parametrs.id) {
      state.selectEntities.typeId = null;
      state.isDisabled = true;
    } else {
      state.selectEntities.typeId = parametrs.id;
      state.isDisabled = parametrs.active;
    }
    state.selectEntities.itemId = null;
    state.selectEntities.subTypeId = null;
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.selectEntities.subTypeId === parametrs.id) {
      state.selectEntities.subTypeId = null;
      if (!state.selectEntities.typeId) {
        state.isDisabled = true;
      }
    } else {
      state.selectEntities.subTypeId = parametrs.id;
      state.isDisabled = parametrs.active;
    }

    state.selectEntities.itemId = null;
  }

  if (parametrs.type === PaginationTableTypes.item) {
    state.selectEntities.itemId = parametrs.id;
    if (!state.selectEntities.subTypeId) state.isDisabled = true;
    if (state.getOneNameInstrument?.id !== parametrs.id) {
      state.isDisabled = parametrs.active;
      await instrumentStore.fetchOneNameInstrument(parametrs.id);
    }
  }

  state.loader = false;
};

const clearTypeInstrument = () => {
  instrumentStore.clearTypeInstrument();
};
const clearSubtypeInstrument = () => {
  instrumentStore.clearSubtypeInstrument();
};
const clearInstrument = () => {
  instrumentStore.clearInstrument();
};

const instansTools = index => (state.instanceType = index);

const unmountFilterParams = async filter => (state.filterParams = filter);

const updateDataFetch = async (data, fn) =>
  useFilterFetch(data, fn, state.filterParams);

const updateFunction = {
  type: type =>
    updateDataFetch(type, {
      fetch: async parametrs =>
        await instrumentStore.fetchAllTypeInstrumentPagination(parametrs)
    }),
  subType: subType =>
    updateDataFetch(subType, {
      fetch: async parametrs =>
        await instrumentStore.fetchAllSubtypeInstrumentPagination(parametrs)
    }),
  instrument: instrument =>
    updateDataFetch(instrument, {
      fetch: async parametrs =>
        await instrumentStore.fetchAllInstrumentPagination(parametrs)
    })
};

watch(
  () => state.filterParams,
  () => {
    clearTypeInstrument();
    clearSubtypeInstrument();
    clearInstrument();
    updateFunction.type(state.unmountPagination.type);
    updateFunction.subType(state.unmountPagination.subType);
    updateFunction.instrument(state.unmountPagination.instrument);
  },
  { deep: true }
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
  instrument: data => {
    state.unmountPagination.instrument = data;
    updateFunction.instrument(state.unmountPagination.instrument);
  }
};
</script>

<style scoped>
.instruments__switch {
  display: flex;
  & .instruments__switch-block {
    gap: 6px;
  }
}

.instruments__tables {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
</style>
