<template>
  <table class="table-base-detal" data-testid="TableBuyer-table">
    <thead data-testid="TableBuyer-thead">
      <tr data-testid="TableBuyer-thead-row-count">
        <th
          data-testid="TableBuyer-thead-count"
          colspan="2"
          style="font-size: 12px"
        >
          Кол-во: {{ state.allBuyer.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10" data-testid="TableBuyer-tbody-header">
      <tr data-testid="TableBuyer-tbody-header-title">
        <th
          data-testid="TableBuyer-tbody-header-title-text"
          colspan="2"
          scope="col"
        >
          Покупатели
        </th>
      </tr>
      <tr data-testid="TableBuyer-tbody-header-columns">
        <th data-testid="TableBuyer-tbody-header-inn">ИНН</th>
        <th data-testid="TableBuyer-tbody-header-name">
          Наименование покупателя
        </th>
      </tr>
      <tr data-testid="TableBuyer-tbody-header-search">
        <td data-testid="TableBuyer-tbody-header-search-input" colspan="2">
          <Search
            data-testid="TableBuyer-tbody-header-search-component"
            :placeholder="'Поиск по Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tbody data-testid="TableBuyer-tbody-data">
      <tr
        data-testid="TableBuyer-tbody-data-row"
        v-for="buyer in state.allBuyer"
        :key="buyer"
        class="td-row"
        @click="e => setObject(buyer, (e.target as HTMLElement).parentElement)"
      >
        <td data-testid="TableBuyer-tbody-data-inn" style="width: 10%">
          {{ buyer.inn }}
        </td>
        <td data-testid="TableBuyer-tbody-data-name">{{ buyer.name }}</td>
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
