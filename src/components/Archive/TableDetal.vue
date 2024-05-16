<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="2" style="font-size: 12px">
        Кол-во: {{ state.allDetal.length }}
      </th>
    </tr>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col">Деталь (Тип Д)</th>
      </tr>
      <tr>
        <th>Артикул</th>
        <th>Наименование</th>
      </tr>
      <tr>
        <td colspan="2">
          <Search
            :placeholder="'Поиск по Артиклу и Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tr
      v-for="detal in state.allDetal"
      :key="detal"
      class="td-row"
      @click="e => setObject(detal, e.target.parentElement)"
    >
      <td>{{ detal.articl }}</td>
      <td>
        {{ detal.name }}
        <span class="exclamation_item" v-if="detal.attention">!</span>
      </td>
    </tr>
  </table>

  <DetalModal
    :key="state.detalModalKey"
    v-if="state.parametrs_detal"
    :id="state.parametrs_detal"
  />
</template>
<script setup>
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import DetalModal from '@/components/BaseDetal/DetalModal';
import { computed, reactive } from 'vue';
import { useStore } from 'vuex';
import { useDetalStore } from '@/stores/detal';

const detalStore = useDetalStore();
const store = useStore();

const state = reactive({
  selected: null,
  tr: null,
  detalModalKey: null,
  parametrs_detal: null,
  allDetal: computed(() => detalStore.allDetal)
});

const setObject = (detal, e) => {
  state.selected = detal;
  state.tr = eSelectSpan(state.tr, e);

  if (!detal.id) return false;
  state.parametrs_detal = detal.id;
  state.detalModalKey = random(1, 999);
};

const keySearch = str => {
  store.commit('filterDetalToArticle', String(str));
};
</script>

<style>
.table_content {
  width: fit-content !important;
}
</style>
