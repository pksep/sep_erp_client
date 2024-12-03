<template>
  <div class="type-issue">
    <span ref="allRefs" class="active" @click="e => instansTools(0, e.target)"
      >Все</span
    >
    <span @click="e => instansTools(1, e.target)">Инструмент</span>
    <span @click="e => instansTools(2, e.target)">Оснастка</span>
    <span @click="e => instansTools(3, e.target)">Мерительный инструмент</span>
  </div>
  <div class="main_content">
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
    />

    <ModalInstrumentInformation
      v-if="state.showInstrument"
      :id="state.getOneNameInstrument.id"
      :key="state.keyWhenModalGenerateFileOpen"
    />

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive, ref, onMounted } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import ModalInstrumentInformation from '@/components/Instrument/ModalInstrumentInformation';
import PaginationTable from '@/UI/PaginationTable';

const instrumentStore = useInstrumentStore();

const state = reactive({
  span: null,
  loader: false,
  showInstrument: false,
  typeId: null,
  keyWhenModalGenerateFileOpen: random(1, 999),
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

  state.showInstrument = true;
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
    if (state.getOneNameInstrument?.id !== instrument.id) {
      state.getOneNameInstrument = instrument;

      const data = await instrumentStore.fetchOneNameInstrument(instrument.id);
      state.getOneNameInstrument = data;

      state.keyWhenModalGenerateFileOpen = random(10, 999);
    }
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

onMounted(async () => {
  state.loader = true;
  clearInstrument();
  state.loader = false;
});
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
