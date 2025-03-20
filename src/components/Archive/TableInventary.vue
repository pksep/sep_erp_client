<template>
  <table class="table-base-detal" data-testid="TableInventary-Table">
    <thead data-testid="TableInventary-TableHeader">
      <tr data-testid="TableInventary-TabkeHeader-TableRow">
        <th style="font-size: 12px" data-testid="TableInventary-Header-Count">
          Кол-во: {{ state.getInventary.length }}
        </th>
      </tr>
    </thead>
    <thead class="fixed_table_10">
      <tr data-testid="TableInventary-TableRow-Inventory">
        <th data-testid="TableInventary-Header-Inventory">Инвентарь</th>
      </tr>
      <tr data-testid="TableInventary-TableRow-Name">
        <th data-testid="TableInventary-Header-Name">Наименование</th>
      </tr>
      <tr data-testid="TableInventary-TableRow-SearchRow">
        <td colspan="1" data-testid="TableInventary-Search">
          <Search
            data-testid="TableInventary-SearchInput"
            :placeholder="'Поиск по Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </thead>
    <tbody data-testid="TableInventary-Tbody">
      <tr
        v-for="inv in state.getInventary"
        :key="inv"
        class="td-row"
        @click="e => setObject(inv, (e.target as HTMLElement).parentElement)"
        :data-testid="`TableInventary-Row${inv.id}`"
      >
        <td :data-testid="`TableInventary-Row-Name${inv.id}`">
          {{ inv.name }}
        </td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableInventary-Loader" />
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';
import { useInventaryStore } from '@/stores/inventary';

const inventaryStore = useInventaryStore();
const state = reactive({
  selected: null,
  loader: false,
  tr: null,
  getInventary: computed(() => inventaryStore.getInventary)
});

const setObject = (inv, e) => {
  state.selected = inv;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  await inventaryStore.fetchAllNameInventaryArchive({ searchString: str });
  state.loader = false;
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
