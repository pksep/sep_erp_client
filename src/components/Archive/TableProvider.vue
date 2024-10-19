<template>
  <table class="table-base-detal">
    <thead>
      <tr>
        <th colspan="2" style="font-size: 12px">
          Кол-во: {{ state.allProvider.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col">Поставщики</th>
      </tr>
      <tr>
        <th>ИНН</th>
        <th>Наименование поставщика</th>
      </tr>
      <tr>
        <td colspan="2">
          <Search :placeholder="'Поиск по Наименованию'" @unmount="keySearch" />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr
        v-for="provider in state.allProvider"
        :key="provider"
        class="td-row"
        @click="
          e => setObject(provider, (e.target as HTMLElement).parentElement)
        "
      >
        <td style="width: 10%">{{ provider.inn }}</td>
        <td>{{ provider.name }}</td>
      </tr>
    </tbody>
  </table>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';
import { useProvidersStore } from '@/stores/providers';

const providerStore = useProvidersStore();

const state = reactive({
  selected: null,
  tr: null,
  allProvider: computed(() => providerStore.allProvider)
});

const setObject = (provider, e) => {
  state.selected = provider;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = str => {
  providerStore.searchProviderMutations(String(str));
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
