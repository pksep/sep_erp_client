<template>
  <Filter />
  <div class="instruments">
    <YSwitch :items="instruments" @click="e => instansTools(e.target)" />
  </div>
  <section class="instrument-tables">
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
      @pagination-function="instrumentStore.fetchAllTypeInstrumentPagination"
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
      @pagination-function="instrumentStore.fetchAllSubtypeInstrumentPagination"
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
      @pagination-function="instrumentStore.fetchAllInstrumentPagination"
      @unmount_clear_items="clearInstrument"
      @clickItem="clickItem"
    />

    <Loader v-if="state.loader" />
  </section>
</template>
<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import Filter from '@/UI/Filter';
import PaginationTable from '@/UI/PaginationTable';

const instrumentStore = useInstrumentStore();

const instruments = ['Все', 'Инструмент', 'Оснастка', 'Мерительный инструмент'];

const state = reactive({
  loader: false,
  typeId: null,
  subTypeId: null,
  instanceType: 0,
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

const instansTools = li =>
  (state.instanceType = instruments.indexOf(li.textContent));
</script>

<style scoped>
.instruments {
  width: 26vw;
}

.instrument-tables {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
</style>
