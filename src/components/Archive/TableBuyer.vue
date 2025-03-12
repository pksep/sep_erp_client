<template>
  <table class="table-base-detal" data-testid="TableBuyer-table">
    <thead data-testid="TableBuyer-Thead">
      <tr data-testid="TableBuyer-TableRow-Count">
        <th
          data-testid="TableBuyer-TableHeadCell-Count"
          colspan="2"
          style="font-size: 12px"
        >
          Кол-во: {{ state.allBuyer.length }}
        </th>
      </tr>
    </thead>
    <thead class="fixed_table_10" data-testid="TableBuyer-Thead2">
      <tr data-testid="TableBuyer-Thead2-TableRow">
        <th data-testid="TableBuyer-Thead2-TitleText" colspan="2" scope="col">
          Покупатели
        </th>
      </tr>
      <tr data-testid="TableBuyer-Thead2-Columns">
        <th data-testid="TableBuyer-Thead2-Inn">ИНН</th>
        <th data-testid="TableBuyer-Thead2-BuyerName">
          Наименование покупателя
        </th>
      </tr>
      <tr data-testid="TableBuyer-Thead2-SearchTableRow">
        <td
          class="search"
          data-testid="TableBuyer-Thead2-SearchTableCell"
          colspan="2"
        >
          <Search
            data-testid="TableBuyer-Thead2-SearchInput"
            :placeholder="'Поиск по Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </thead>
    <tbody data-testid="TableBuyer-Tbody">
      <tr
        v-for="buyer in state.allBuyer"
        :key="buyer"
        class="td-row"
        :data-testid="`TableBuyer-Tbody-TableRow${buyer.id}`"
        @click="e => setObject(buyer, (e.target as HTMLElement).parentElement)"
      >
        <td
          :data-testid="`TableBuyer-DataInn-TableCell${buyer.id}`"
          style="width: 10%"
        >
          {{ buyer.inn }}
        </td>
        <td :data-testid="`TableBuyer-DataName-TableCell${buyer.id}`">
          {{ buyer.name }}
        </td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableBuyer-Loader" />
</template>
<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useBuyerStore } from '@/stores/buyer';
import { eSelectSpan } from '@sep-erp-server/zod-shared';

const buyerStore = useBuyerStore();

const state = reactive({
  selected: null,
  tr: null,
  loader: false,
  allBuyer: computed(() => buyerStore.allBuyer)
});

const setObject = (buyer, e) => {
  state.selected = buyer;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  await buyerStore.fetchAllBuyersArchive({ searchString: str });
  state.loader = false;
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
