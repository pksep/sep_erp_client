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
        v-for="t in state.alltypeM"
        :key="t"
        @click="e => clickMat(t, e.target)"
        class="td-row"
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
        v-for="t in state.allPodTypeM"
        :key="t"
        @click="e => clickPodMat(t, e.target)"
        class="td-row"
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
        v-for="t in state.getOnePodMaterial"
        :key="t"
        @click="clicksGName(t)"
      >
        <td>{{ t.name }}</td>
      </tr>
    </table>
  </div>
</template>
<script setup>
import { useStore } from 'vuex';
import { eSelectSpan } from '../../js/methods';
import { computed, onMounted, reactive } from 'vue';

// const props = defineProps(['return']);
const emits = defineEmits(['unmount']);

const store = useStore();
const state = reactive({
  span_m_type: null,
  span_pm_type: null,
  alltypeM: computed(() => store.getters.alltypeM),
  allPodTypeM: computed(() => store.getters.allPodTypeM),
  getOnePodMaterial: computed(() => store.getters.getOnePodMaterial)
});

const clicksGName = material => {
  if (material.providers && material.providers.length)
    emits('unmount', material.providers);
};

const clickMat = (mat, e) => {
  store.commit('filterByNameMaterialPodMat', mat);
  state.span_m_type = eSelectSpan(state.span_m_type, e);
};

const clickPodMat = (mat, e) => {
  store.commit('filterByNameMaterial', mat);
  state.span_pm_type = eSelectSpan(state.span_pm_type, e);
};

const searchT = val => {
  store.commit('searchTypeMutation', val);
};

const searchPT = val => {
  store.commit('searchPTypeMutation', val);
};

const searchN = val => {
  store.commit('searchMaterialMutation', val);
};

// const clickGType = mat => {
//   store.commit('filterByNameMaterial', mat);
// };

// const clickGPType = mat => {
//   store.commit('filterByNameMaterial', mat);
// };

onMounted(async () => {
  await store.dispatch('fetchAllProviderMaterial');
});
</script>
