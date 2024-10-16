<template>
  <Filter @unmount="unmountFilterParams" />
  <div class="instruments__switch">
    <YSwitch class="instruments__switch-block" :items="instruments" @click="e => instansTools(e.target)" />
  </div>
  <section class="instruments__tables">
    <PaginationTable
      ref="typeInstrumentRef"
      :items="state.allTypeInstrument"
      :count="state.allTypeInstrumentCount"
      :subTypeId="state.selectEntities.subTypeId"
      :typeId="state.selectEntities.typeId"
      :instans="state.instanceType"
      title="Тип (инструмента или оснастки)"
      :type="InstrumentEntitiesTypes.instrumentType"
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
      :subTypeId="state.selectEntities.subTypeId"
      :typeId="state.selectEntities.typeId"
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

const instruments = ['Все', 'Инструмент', 'Оснастка', 'Мерительный инструмент'];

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
    state.isDisabled = false;
  }

  if (parametrs.type === InstrumentEntitiesTypes.instrumentSubType) {
    state.selectEntities.subTypeId = parametrs.id;
    state.isDisabled = false;
  }

  if (parametrs.type === InstrumentEntitiesTypes.instrument) {
    state.selectEntities.entityId = parametrs.id;
    state.isDisabled = false;
    if (state.getOneNameInstrument?.id !== parametrs.id)
      await instrumentStore.fetchOneNameInstrument(parametrs.id);
    state.loader = false;
  }

  typeInstrumentRef.value.changeTdActive(parametrs.type, InstrumentEntitiesTypes);
  subtypeInstrumentRef.value.changeTdActive(
    parametrs.type,
    InstrumentEntitiesTypes
  );
  instrumentRef.value.changeTdActive(parametrs.type, InstrumentEntitiesTypes);

  /*
  if (type === 'typeInstrument') {
    if (state.typeId === instrument.id) {
      state.typeId = null;
      state.subTypeId = null;
      instrumentRef.value.clearFilters();
      subtypeInstrumentRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = null;
    state.typeId = instrument.id;
  }

  if (type === 'subtypeInstrument') {
    if (state.subTypeId === instrument.id) {
      state.subTypeId = null;
      instrumentRef.value.clearFilters();

      state.loader = false;
      return;
    }
    state.subTypeId = instrument.id;
  }

  if (type === 'instrument') {
    state.loader = false;
  }
  */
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

const instansTools = li =>
  (state.instanceType = instruments.indexOf(li.textContent));

const unmountFilterParams = async filter => (state.filterParams = filter);

const updateDataFetch = async (data, fn) =>
  useFilterFetch(data, fn, state.filterParams);

const updateFunction = {
    type: type => updateDataFetch(type, {
      clear: () => clearTypeInstrument(),
      fetch: async parametrs =>
        await instrumentStore.fetchAllTypeInstrumentPagination(parametrs)
    }),
    subType: subType => updateDataFetch(subType, {
      clear: () => clearSubtypeInstrument(),
      fetch: async parametrs =>
        await instrumentStore.fetchAllSubtypeInstrumentPagination(parametrs)
    }),
    instrument: instrument => updateDataFetch(instrument, {
      clear: () => clearInstrument(),
      fetch: async parametrs =>
        await instrumentStore.fetchAllInstrumentPagination(parametrs)
    })
};

watch(
  () => state.filterParams,
  () => {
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
  &.instruments__switch-block {
    gap: 6px;
    font-size: 14px;
  }
}

.instruments__tables {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
</style>
