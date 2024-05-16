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
        v-for="t in state.allTypeMaterials"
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
      {{
        console.log(state.allSubTypeMaterial, 'hi')
      }}
      <tr
        v-for="t in state.allSubTypeMaterial"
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
        v-for="t in state.getAllMaterials"
        :key="t"
        @click="clicksGName(t)"
      >
        <td>{{ t.name }}</td>
      </tr>
    </table>
  </div>
</template>
<script setup>
import { eSelectSpan } from '@/js/methods';
import { computed, onMounted, reactive } from 'vue';
import { useProvidersStore } from '@/stores/providers.ts';
import { useMaterialStore } from '@/stores/material';

const emits = defineEmits(['unmount']);

const providersStore = useProvidersStore();
const materialStore = useMaterialStore();

const state = reactive({
  span_m_type: null,
  span_pm_type: null,
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getAllMaterials: computed(() => materialStore.getAllMaterials)
});

const clicksGName = material => {
  if (material.providers && material.providers.length)
    emits('unmount', material.providers);
};

const clickMat = (mat, e) => {
  providersStore.filterByNameMaterialSubtype(mat);
  state.span_m_type = eSelectSpan(state.span_m_type, e);
};

const clickPodMat = (mat, e) => {
  providersStore.filterByNameMaterial(mat);
  state.span_pm_type = eSelectSpan(state.span_pm_type, e);
};

const searchT = val => {
  providersStore.searchTypeMutation(val);
};

const searchPT = val => {
  providersStore.searchSubtypeMaterial(val);
};

const searchN = val => {
  providersStore.searchMaterialMutation(val);
};

onMounted(async () => {
  await providersStore.fetchAllProviderMaterialById();
});
</script>
