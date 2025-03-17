<template>
  <table class="table-base-detal" data-testid="TableProvider-Table">
    <thead data-testid="TableProvider-Table-Thead">
      <tr data-testid="TableProvider-Table-TableRow">
        <th
          colspan="2"
          style="font-size: 12px"
          data-testid="TableProvider-Header-Count"
        >
          Кол-во: {{ state.allProvider.length }}
        </th>
      </tr>
    </thead>
    <thead data-testid="TableProvider-Thead2" class="fixed_table_10">
      <tr data-testid="TableProvider-TableRow">
        <th
          colspan="2"
          scope="col"
          data-testid="TableProvider-Thead2-Providers"
        >
          Поставщики
        </th>
      </tr>
      <tr>
        <th data-testid="TableProvider-Thead2-INN">ИНН</th>
        <th data-testid="TableProvider-Thead2-Name">Наименование поставщика</th>
      </tr>
      <tr data-testid="TableProvider-SearchRow">
        <td colspan="2" data-testid="TableProvider-Search">
          <Search
            data-testid="TableProvider-Search"
            :placeholder="'Поиск по Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </thead>
    <tbody data-testid="TableProvider-Tbody">
      <tr
        v-for="provider in state.allProvider"
        :key="provider"
        class="td-row"
        @click="
          e => setObject(provider, (e.target as HTMLElement).parentElement)
        "
        :data-testid="`TableProvider-Tbody-TableRow${provider.id}`"
      >
        <td
          style="width: 10%"
          :data-testid="`TableProvider-TableRow-INN${provider.id}`"
        >
          {{ provider.inn }}
        </td>
        <td :data-testid="`TableProvider-TableRow-Name${provider.name}`">
          {{ provider.name }}
        </td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableProvider-Loader" />
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';
import { useProvidersStore } from '@/stores/providers';

const providerStore = useProvidersStore();

const state = reactive({
  selected: null,
  loader: false,
  tr: null,
  allProvider: computed(() => providerStore.allProvider)
});

const setObject = (provider, e) => {
  state.selected = provider;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  await providerStore.fetchGetProvidersArchive({ searchString: str });
  state.loader = false;
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
