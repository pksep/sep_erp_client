<template>
  <table class="table-base-detal">
    <thead>
      <tr>
        <th colspan="2" style="font-size: 12px">
          Кол-во: {{ state.allDetal.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col">Деталь (Тип Д)</th>
      </tr>
      <tr>
        <th>Обознчачение</th>
        <th>Наименование</th>
      </tr>
      <tr>
        <td colspan="2">
          <Search
            :placeholder="'Поиск по Обозначению и Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr
        v-for="detal in state.allDetal"
        :key="detal"
        class="td-row"
        @click="e => setObject(detal, (e.target as HTMLElement).parentElement)"
      >
        <td>{{ detal.designation }}</td>
        <td>
          {{ detal.name }}
          <span class="exclamation_item" v-if="detal.attention">!</span>
        </td>
      </tr>
    </tbody>
  </table>

  <ModalDetal
    :key="state.detalModalKey"
    v-if="state.parametrs_detal"
    :id="state.parametrs_detal"
  />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import { computed, reactive } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { eSelectSpan } from '@sep-erp-server/zod-shared';

const detalStore = useDetalStore();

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
  detalStore.filterDetalToDesignation(String(str));
};
</script>

<style>
.table_content {
  width: fit-content !important;
}
</style>
