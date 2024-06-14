<template>
  <div class="type-issue">
    <span ref="allRefs" class="active" @click="e => instansTools(0, e.target)"
      >Все</span
    >
    <span @click="e => instansTools(1, e.target)">Инструмент</span>
    <span @click="e => instansTools(2, e.target)">Оснастка</span>
    <span @click="e => instansTools(3, e.target)">Мерительный инструмент</span>
  </div>
  <div>
    <DynamicComponentTable
      type="type_instrument"
      :title="'Тип (инструмента или оснастки)'"
      :items="state.allTypeInstrument"
      @search="serhType"
      @clickMat="clickTInstrument"
    />
    <DynamicComponentTable
      type="subtype_instrument"
      :title="'Подтип'"
      :items="state.allSubtypeInstrument"
      @search="serhPType"
      @clickMat="clickPTInstrument"
    />
    <DynamicComponentTable
      type="instrument"
      :title="' Наименование (Марка / типоразмер)'"
      :items="state.allInstruments"
      :attention="true"
      @unmount_attention="unmount_attention"
      @search="serhName"
      @clickMat="clickPPTInstrument"
    />

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import { computed, onMounted, reactive, ref } from 'vue';
import { useInstrumentStore } from '@/stores/instrument.ts';

const instrumentStore = useInstrumentStore();

const state = reactive({
  TInstrument: null,
  PTInstrument: null,
  PPTInstrument: null,
  span: null,
  loader: false,

  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  allInstruments: computed(() => instrumentStore.allInstruments),
  allTypeInstrumentCount: computed(
    () => instrumentStore.allTypeInstrumentCount
  ),
  allSubtypeInstrumentCount: computed(
    () => instrumentStore.allSubtypeInstrumentCount
  ),
  allInstrumentCount: computed(() => instrumentStore.allInstrumentCount)
});

const allRefs = ref(null);

const unmount_attention = () => {
  instrumentStore.filterToAttentionTools();
};

const clickTInstrument = instrument => {
  state.TInstrument = instrument;
  instrumentStore.filterAllpInstrument(instrument);
};

const clickPTInstrument = async PTInstrument => {
  state.PTInstrument = PTInstrument;
  await instrumentStore.getAllPTInstances(PTInstrument.id);
};

const clickPPTInstrument = async PPTInstrument => {
  state.PPTInstrument = PPTInstrument;
  await instrumentStore.fetchOneNameInstrument(PPTInstrument.id);
};

const instansTools = (tools, span) => {
  if (!state.span) state.span = allRefs.value;
  if (span.classList.contains('active')) return 0;
  state.span.classList.remove('active');
  span.classList.add('active');
  state.span = span;
  instrumentStore.getInstansTools(tools);
};

const serhType = inst => {
  instrumentStore.searchTypeInst(inst);
};

const serhPType = inst => {
  instrumentStore.searchPTInst(inst);
};

const serhName = inst => {
  instrumentStore.searchNameInst(inst);
};

onMounted(async () => {
  state.loader = true;
  instrumentStore.throwInstansInstruments();
  await instrumentStore.fetchAllInstrumentsType();
  await instrumentStore.fetchAllInstrumentsSubtype();
  await instrumentStore.fetchAllInstruments();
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
