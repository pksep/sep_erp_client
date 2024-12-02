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
      ref="typeInstrumentRef"
      :items="state.allTypeInstrument"
      :count="state.allTypeInstrumentCount"
      :type-id="state.selectEntities.typeId"
      :base-id="state.selectEntities.instrumentId"
      :instans="state.instanceType"
      title="Тип (инструмента или оснастки)"
      :type="InstrumentEntitiesTypes.instrumentType"
      :entityTypes="InstrumentEntitiesTypes"
      :sub-type-id="state.selectEntities.subTypeId"
      :isTypeTable="true"
      :store="instrumentStore"
      @pagination-function="paginationFunction.type"
      @unmount_clear_items="clearTypeInstrument"
      @change="clickItem"
    />
    <PaginationTable
      ref="subtypeInstrumentRef"
      :items="state.allSubtypeInstrument"
      :count="state.allSubtypeInstrumentCount"
      :entityTypes="InstrumentEntitiesTypes"
      :subTypeId="state.selectEntities.subTypeId"
      :typeId="state.selectEntities.typeId"
      :base-id="state.selectEntities.instrumentId"
      :instans="state.instanceType"
      title="Подтип"
      :type="InstrumentEntitiesTypes.instrumentSubType"
      @pagination-function="paginationFunction.subType"
      @unmount_clear_items="clearSubtypeInstrument"
      @change="clickItem"
    />

    <PaginationTable
      :attention="true"
      ref="instrumentRef"
      :items="state.allInstruments"
      :count="state.allInstrumentCount"
      :subTypeId="state.selectEntities.subTypeId"
      :entityTypes="InstrumentEntitiesTypes"
      :typeId="state.selectEntities.typeId"
      :instans="state.instanceType"
      :isMainTable="true"
      title="Наименование (Марка / типоразмер)"
      :type="InstrumentEntitiesTypes.instrument"
      @pagination-function="paginationFunction.instrument"
      @unmount_clear_items="clearInstrument"
      @change="clickItem"
    />
    <Loader v-if="state.loader" />
  </section>
</template>
<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import { InstrumentEntitiesTypes } from './enum/enum.ts';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import Filter from '@/UI/Filter';
import PaginationTable from '@/UI/PaginationTable';

const emits = defineEmits(['click']);

const instrumentStore = useInstrumentStore();

const state = reactive({
  loader: false,
  typeId: null,
  subTypeId: null,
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
    entityId: null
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

const instrumentRef = ref(null);
const subtypeInstrumentRef = ref(null);
const typeInstrumentRef = ref(null);

watch(
  () => state.isDisabled,
  () => {
    emits('click', state.isDisabled);
  }
);

const clickItem = async (parametrs: { id: number; type: string }) => {
  state.loader = true;

  state.isDisabled = !state.isDisabled;
  if (parametrs.type === InstrumentEntitiesTypes.instrumentType) {
    state.selectEntities.typeId = parametrs.id;
    state.selectEntities.subTypeId = null;
    state.selectEntities.instrumentId = null;
    state.isDisabled = false;
    emits(
      'set',
      state.selectEntities.typeId,
      InstrumentEntitiesTypes.instrumentType
    );
  }

  if (parametrs.type === InstrumentEntitiesTypes.instrumentSubType) {
    state.selectEntities.subTypeId =
      state.selectEntities.subTypeId === parametrs.id &&
      !state.selectEntities.materialId
        ? null
        : parametrs.id;
    state.selectEntities.materialId = null;
    state.isDisabled = false;
  }

  if (parametrs.type === InstrumentEntitiesTypes.instrument) {
    state.selectEntities.entityId = parametrs.id;
    state.isDisabled = false;
    if (state.getOneNameInstrument?.id !== parametrs.id)
      await instrumentStore.fetchOneNameInstrument(parametrs.id);
    state.loader = false;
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
