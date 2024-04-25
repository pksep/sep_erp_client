<template>
  <table class="table-base-detal">
    <tr>
      <th style="font-size: 12px">Кол-во: {{ state.getInventary.length }}</th>
    </tr>
    <tbody class="fixed_table_10">
      <tr>
        <th>Инвентарь</th>
      </tr>
      <tr>
        <th>Наименование</th>
      </tr>
      <tr>
        <td colspan="1">
          <Search :placeholder="'Поиск по Наименованию'" @unmount="keySearch" />
        </td>
      </tr>
    </tbody>
    <tr
      v-for="inv in state.getInventary"
      :key="inv"
      class="td-row"
      @click="e => setObject(inv, e.target.parentElement)"
    >
      <td>{{ inv.name }}</td>
    </tr>
  </table>
</template>
<script setup>
import { eSelectSpan } from '@/js/methods';
import { computed, reactive } from 'vue';
import { useStore } from 'vuex';

const store = useStore();
const state = reactive({
  selected: null,
  tr: null,
  getInventary: computed(() => store.getters.getInventary)
});

const setObject = (inv, e) => {
  state.selected = inv;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = str => {
  store.commit('searchInventary', String(str));
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
