<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="2" style="font-size: 12px">
        Кол-во: {{ state.getAllMaterials.length }}
      </th>
    </tr>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col">Деталь (Тип Д)</th>
      </tr>
      <tr>
        <th>Тип</th>
        <th>Наименование</th>
      </tr>
      <tr>
        <td colspan="2">
          <Search :placeholder="'Поиск по Наименованию'" @unmount="keySearch" />
        </td>
      </tr>
    </tbody>
    <tr
      v-for="mat in state.getAllMaterials"
      :key="mat"
      class="td-row"
      @click="e => setObject(mat, e.target.parentElement)"
    >
      <td v-if="mat?.subtypeMaterial?.instance_type == 1">Мат. для деталей</td>
      <td v-else-if="mat?.subtypeMaterial?.instance_type == 2">
        Покупные детали
      </td>
      <td v-else-if="mat?.subtypeMaterial?.instance_type == 3">
        Расходные материалы
      </td>
      <td v-else>-</td>
      <td>{{ mat.name }}</td>
    </tr>
  </table>
</template>
<script setup>
import { eSelectSpan } from '@/js/methods';
import { useStore } from 'vuex';
import { computed, reactive } from 'vue';
import { useMaterialStore } from '@/stores/material';

const store = useStore();
const materialStore = useMaterialStore();

const state = reactive({
  selected: null,
  tr: null,
  getOnePodMaterial: computed(() => materialStore.getAllMaterials)
});

const setObject = (mat, e) => {
  state.selected = mat;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = str => {
  store.commit('searchMaterialMutation', String(str));
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
