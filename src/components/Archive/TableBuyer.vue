<template>
  <table class="table-base-detal">
    <thead>
      <tr>
        <th colspan="2" style="font-size: 12px">
          Кол-во: {{ state.allBuyer.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col">Покупатели</th>
      </tr>
      <tr>
        <th>ИНН</th>
        <th>Наименование покупателя</th>
      </tr>
      <tr>
        <td colspan="2">
          <Search :placeholder="'Поиск по Наименованию'" @unmount="keySearch" />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr
        v-for="buyer in state.allBuyer"
        :key="buyer"
        class="td-row"
        @click="e => setObject(buyer, (e.target as HTMLElement).parentElement)"
      >
        <td style="width: 10%">{{ buyer.inn }}</td>
        <td>{{ buyer.name }}</td>
      </tr>
    </tbody>
  </table>
</template>
<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useBuyerStore } from '@/stores/buyer';
import { eSelectSpan } from '@sep-erp-server/zod-shared';

const buyerStore = useBuyerStore();

const state = reactive({
  selected: null,
  tr: null,
  allBuyer: computed(() => buyerStore.allBuyer)
});

const setObject = (buyer, e) => {
  state.selected = buyer;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = str => {
  buyerStore.searchBuyerMutations(String(str));
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
