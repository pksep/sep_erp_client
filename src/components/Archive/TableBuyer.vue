<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="2" style="font-size: 12px">
        Кол-во: {{ state.allBuyer.length }}
      </th>
    </tr>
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
    <tr
      v-for="buyer in state.allBuyer"
      :key="buyer"
      class="td-row"
      @click="e => setObject(buyer, e.target.parentElement)"
    >
      <td style="width: 10%">{{ buyer.inn }}</td>
      <td>{{ buyer.name }}</td>
    </tr>
  </table>
</template>
<script setup>
import { eSelectSpan } from '@/js/methods';
import { useStore } from 'vuex';
import { computed, reactive } from 'vue';

const store = useStore();

const state = reactive({
  selected: null,
  tr: null,
  allBuyer: computed(() => store.getters.allBuyer)
});

const setObject = (buyer, e) => {
  state.selected = buyer;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = str => {
  store.commit('searchBuyerMutations', String(str));
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
