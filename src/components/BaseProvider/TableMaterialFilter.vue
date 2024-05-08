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
          <Search :placeholder="`Поиск `" @unmount="searchByType" />
        </td>
      </tr>
      <tr
        v-for="t in state.getMaterialTProvider"
        :key="t"
        class="td-row"
        @click="e => handleMaterialTypeProvider(t, e.target)"
      >
        <td>{{ t.materials[0].name }}</td>
      </tr>
    </table>
    <table style="width: 33%; height: max-content">
      <tr>
        <th>Подтип</th>
      </tr>
      <tr>
        <td>
          <Search :placeholder="`Поиск `" @unmount="searchBySubtype" />
        </td>
      </tr>
      <tr
        v-for="t in state.getMaterialPTProvider"
        :key="t"
        class="td-row"
        @click="e => handleMaterialSybtypeProvider(t, e.target)"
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
          <Search :placeholder="`Поиск `" @unmount="searchByName" />
        </td>
      </tr>
      <tr
        class="td-row"
        v-for="t in state.getMaterialProvider"
        :key="t"
        @click="e => handleMaterialProvider(t, e.target)"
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
import { useProvidersStore } from '@/stores/providers.ts';

const emits = defineEmits(['unmount_material']);
const props = defineProps(['id_product', 'is_empty']);

const store = useStore();
const providersStore = useProvidersStore();
const state = reactive({
  loader: false,
  span_gt: null,
  span_gpt: null,
  span_gppt: null,
  getMaterialProvider: computed(() => providersStore.getMaterialProvider),
  getMaterialTProvider: computed(() => providersStore.getMaterialTProvider),
  getMaterialPTProvider: computed(() => providersStore.getMaterialPTProvider)
});

const searchByName = val => {
  providersStore.searchProviderMaterial(val);
};

const searchByType = val => {
  providersStore.searchProviderTMaterial(val);
};

const searchBySubtype = val => {
  providersStore.searchProviderPTMaterial(val);
};

const handleMaterialTypeProvider = (mat, span) => {
  state.span_gt = eSelectSpan(state.span_gt, span);
};

const handleMaterialSybtypeProvider = (mat, span) => {
  state.span_gpt = eSelectSpan(state.span_gpt, span);
};

const handleMaterialProvider = (mat, span) => {
  state.span_gppt = eSelectSpan(state.span_gppt, span);
  emits('unmount_material', mat);
};

onMounted(async () => {
  state.loader = true;

  if (props.id_product)
    await providersStore.fetchAllProviderMaterialById(props.id_product);
  if (props.is_empty) providersStore.clearMaterialCurrentProducts();

  state.loader = false;
});
</script>
