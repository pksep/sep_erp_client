<template>
  <div
    class="scroll-table"
    style="width: 100%; display: flex; height: fit-content"
  >
    <table style="width: 33%; height: max-content">
      <tr>
        <th>Тип</th>
      </tr>
      <tr>
        <td>
          <Search :placeholder="`Поиск `" @unmount="searchT" />
        </td>
      </tr>
      <tr
        v-for="t in state.getMaterialTProvider"
        :key="t"
        class="td-row"
        @click="e => clickGType(t, e.target)"
      >
        <td>{{ t.name }}</td>
      </tr>
    </table>
    <table style="width: 33%; height: max-content">
      <tr>
        <th>Подтип</th>
      </tr>
      <tr>
        <td>
          <Search :placeholder="`Поиск `" @unmount="searchPT" />
        </td>
      </tr>
      <tr
        v-for="t in state.getMaterialPTProvider"
        :key="t"
        class="td-row"
        @click="e => clickGPType(t, e.target)"
      >
        <td>{{ t.name }}</td>
      </tr>
    </table>
    <table style="width: 33%; height: max-content">
      <tr>
        <th>Наименование</th>
      </tr>
      <tr>
        <td>
          <Search :placeholder="`Поиск `" @unmount="searchN" />
        </td>
      </tr>
      <tr
        class="td-row"
        v-for="t in state.getMaterialProvider"
        :key="t"
        @click="e => clickGPPT(t, e.target)"
      >
        <td>{{ t.name }}</td>
      </tr>
    </table>
  </div>
  <MiniLoader v-if="state.loader" />
</template>
<script setup>
import { eSelectSpan } from '@/js/methods';
import { useStore } from 'vuex';
import { computed, onMounted, reactive } from 'vue';

const emits = defineEmits(['unmount_material']);
const props = defineProps(['id_product', 'is_empty']);

const store = useStore();
const state = reactive({
  loader: false,
  span_gt: null,
  span_gpt: null,
  span_gppt: null,
  getMaterialProvider: computed(() => store.getters.getMaterialProvider),
  getMaterialTProvider: computed(() => store.getters.getMaterialTProvider),
  getMaterialPTProvider: computed(() => store.getters.getMaterialPTProvider)
});

const searchN = val => {
  store.commit('searchProviderMaterial', val);
};

const searchT = val => {
  store.commit('searchProviderTMaterial', val);
};

const searchPT = val => {
  store.commit('searchProviderPTMaterial', val);
};

const clickGType = (mat, span) => {
  state.span_gt = eSelectSpan(state.span_gt, span);
  // state.filterByNameMaterial(mat);
};

const clickGPType = (mat, span) => {
  state.span_gpt = eSelectSpan(state.span_gpt, span);
  // state.filterByNameMaterial(mat);
};

const clickGPPT = (mat, span) => {
  state.span_gppt = eSelectSpan(state.span_gppt, span);
  emits('unmount_material', mat);
};

onMounted(async () => {
  state.loader = true;

  if (props.id_product)
    await store.dispatch('fetchAllProviderMaterialById', props.id_product);
  if (props.is_empty) store.commit('clearMaterialCurrentProducts');

  state.loader = false;
});
</script>
