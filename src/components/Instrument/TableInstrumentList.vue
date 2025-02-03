<template>
  <div class="type-issue" data-testid="TableInstrumentList-TypeIssue">
    <span
      ref="allRefs"
      class="active"
      @click="e => instansTools(0, e.target)"
      data-testid="TableInstrumentList-TypeAll"
      >Все</span
    >
    <span
      @click="e => instansTools(1, e.target)"
      data-testid="TableInstrumentList-TypeInstrument"
      >Инструмент</span
    >
    <span
      @click="e => instansTools(2, e.target)"
      data-testid="TableInstrumentList-TypeFixture"
      >Оснастка</span
    >
    <span
      @click="e => instansTools(3, e.target)"
      data-testid="TableInstrumentList-TypeMeasuringInstrument"
      >Мерительный инструмент</span
    >
  </div>
  <div class="main_content" data-testid="TableInstrumentList-MainContent">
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
      @paginationfunction="instrumentStore.fetchAllTypeInstrumentPagination"
      @unmount_clear_items="clearTypeInstrument"
      @clickItem="clickItem"
      data-testid="TableInstrumentList-TypeInstrumentTable"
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
      @paginationfunction="instrumentStore.fetchAllSubtypeInstrumentPagination"
      @unmount_clear_items="clearSubtypeInstrument"
      @clickItem="clickItem"
      data-testid="TableInstrumentList-SubtypeInstrumentTable"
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
      @paginationfunction="instrumentStore.fetchAllInstrumentPagination"
      @unmount_clear_items="clearInstrument"
      @clickItem="clickItem"
      data-testid="TableInstrumentList-InstrumentTable"
    />

    <Loader v-if="state.loader" data-testid="TableInstrumentList-Loader" />
  </div>
</template>
<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import PaginationTable from '@/UI/PaginationTable';

const instrumentStore = useInstrumentStore();

const state = reactive({
  span: null,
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
const allRefs = ref(null);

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

const instansTools = (tools, span) => {
  if (!state.span) state.span = allRefs.value;
  if (span.classList.contains('active')) return 0;
  state.span.classList.remove('active');
  span.classList.add('active');
  state.span = span;
  state.instanceType = tools;
};
</script>

<style scoped>
.title_span {
  font-weight: bold;
  font-size: 13px;
  color: #009fff;
}

.main_content {
  width: 1600px;
  display: flex;
  flex-direction: row;
}

.body_table {
  width: 1150px;
  display: flex;
  flex-direction: column;
}

.right_info_block {
  width: 450px;
}

.btn-control-tools-w {
  width: 1100px;
}
</style>
