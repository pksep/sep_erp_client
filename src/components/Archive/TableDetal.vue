<template>
  <table class="table-base-detal" data-testid="TableDetal-table">
    <thead data-testid="TableDetal-thead">
      <tr data-testid="TableDetal-thead-row-count">
        <th
          data-testid="TableDetal-thead-count"
          colspan="2"
          style="font-size: 12px"
        >
          Кол-во: {{ state.allDetal.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10" data-testid="TableDetal-tbody-header">
      <tr data-testid="TableDetal-tbody-header-title">
        <th
          data-testid="TableDetal-tbody-header-title-text"
          colspan="2"
          scope="col"
        >
          Деталь (Тип Д)
        </th>
      </tr>
      <tr data-testid="TableDetal-tbody-header-columns">
        <th data-testid="TableDetal-tbody-header-designation">Обознчачение</th>
        <th data-testid="TableDetal-tbody-header-name">Наименование</th>
      </tr>
      <tr data-testid="TableDetal-tbody-header-search">
        <td data-testid="TableDetal-tbody-header-search-input" colspan="2">
          <Search
            data-testid="TableDetal-tbody-header-search-component"
            :placeholder="'Поиск по Обозначению и Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tbody data-testid="TableDetal-tbody-data">
      <tr
        data-testid="TableDetal-tbody-data-row"
        v-for="detal in state.allDetal"
        :key="detal"
        class="td-row"
        @click="e => setObject(detal, (e.target as HTMLElement).parentElement)"
      >
        <td data-testid="TableDetal-tbody-data-designation">
          {{ detal.designation }}
        </td>
        <td data-testid="TableDetal-tbody-data-name">
          {{ detal.name
          }}<span class="exclamation_item" v-if="detal.attention">!</span>
        </td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableDetal-Loader" />
  <ModalDetal
    data-testid="TableDetal-modal"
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
  loader: false,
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

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  await detalStore.getAllDetalsArchive({ searchString: str });
  state.loader = false;
};
</script>

<style>
.table_content {
  width: fit-content !important;
}
</style>
