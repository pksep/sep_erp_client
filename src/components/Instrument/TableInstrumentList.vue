<template>
  <Filter @unmount="unmountFilterParams" />
  <div class="instruments__switch">
    <YSwitch :items="instruments" @click="e => instansTools(e.target)" />
  </div>
  <section class="instruments__tables">
    <PaginationTable
      ref="typeInstrumentRef"
      :items="state.allTypeInstrument"
      :count="state.allTypeInstrumentCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :instans="state.instanceType"
      :title="'Тип (инструмента или оснастки)'"
      :isTypeTable="true"
      :type="'typeInstrument'"
      :store="instrumentStore"
      @pagination-function="data => paginationFunction.type(data)"
      @unmount_clear_items="clearTypeInstrument"
      @clickItem="clickItem"
    />
    <PaginationTable
      ref="subtypeInstrumentRef"
      :items="state.allSubtypeInstrument"
      :count="state.allSubtypeInstrumentCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :instans="state.instanceType"
      :title="'Подтип'"
      :type="'subtypeInstrument'"
      @pagination-function="data => paginationFunction.subType(data)"
      @unmount_clear_items="clearSubtypeInstrument"
      @clickItem="clickItem"
    />

    <PaginationTable
      :attention="true"
      ref="instrumentRef"
      :items="state.allInstruments"
      :count="state.allInstrumentCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :instans="state.instanceType"
      :isMainTable="true"
      :title="'Наименование (Марка / типоразмер)'"
      :type="'instrument'"
      @pagination-function="
        data => paginationFunction.instrument(data)
      "
      @unmount_clear_items="clearInstrument"
      @clickItem="clickItem"
    />
    <!-- @pagination-function="instrumentStore.fetchAllInstrumentPagination" -->

    <Loader v-if="state.loader" />
  </section>
</template>
<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import Filter from '@/UI/Filter';
import PaginationTable from '@/UI/PaginationTable';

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
  unmountPagination: {
    type: null,
    subType: null,
    instrument: null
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

const clickItem = async (instrument, type) => {
  state.loader = true;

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
    if (state.getOneNameInstrument?.id !== instrument.id)
      await instrumentStore.fetchOneNameInstrument(instrument.id);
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

const instansTools = li => state.instanceType = instruments.indexOf(li.textContent);

const unmountFilterParams = async filter => (state.filterParams = filter);

const updateDataFetch = async (data,fn) => useFilterFetch(data,fn,state.filterParams);

watch(
  () => state.filterParams,
  () => {
   updateDataFetch(state.unmountPagination.type, {
      clear: () => clearTypeInstrument(),
      fetch: async parametrs =>
        await instrumentStore.fetchAllTypeInstrumentPagination(parametrs)
    });
    updateDataFetch(state.unmountPagination.subType, {
      clear: () => clearSubtypeInstrument(),
      fetch: async parametrs =>
        await instrumentStore.fetchAllSubtypeInstrumentPagination(parametrs)
    });
    updateDataFetch(state.unmountPagination.instrument, {
      clear: () => clearInstrument(),
      fetch: async parametrs =>
        await instrumentStore.fetchAllInstrumentPagination(parametrs)
    });
  },
  { deep: true }
);



const paginationFunction = {
  type: data => {
    state.unmountPagination.type = data;
    updateDataFetch(state.unmountPagination.type, {
      clear: () => clearTypeInstrument(),
      fetch: async parametrs =>
        await instrumentStore.fetchAllTypeInstrumentPagination(parametrs)
    });
  },
  subType: data => {
    state.unmountPagination.subType = data;
    updateDataFetch(state.unmountPagination.subType, {
      clear: () => clearSubtypeInstrument(),
      fetch: async parametrs =>
        await instrumentStore.fetchAllSubtypeInstrumentPagination(parametrs)
    });
  },
  instrument: data => {
    state.unmountPagination.instrument = data;
    updateDataFetch(state.unmountPagination.instrument, {
      clear: () => clearInstrument(),
      fetch: async parametrs =>
        await instrumentStore.fetchAllInstrumentPagination(parametrs)
    });
  }
};
</script>

<style scoped>
.instruments__switch {
  width: 26vw;
}

.instruments__tables {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
</style>
