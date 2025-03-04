<template>
  <table class="table-base-detal" data-testid="TableCbed-table">
    <thead data-testid="TableCbed-thead">
      <tr data-testid="TableCbed-thead-row-count">
        <th
          data-testid="TableCbed-thead-count"
          colspan="2"
          style="font-size: 12px"
        >
          Кол-во: {{ state.allCbed.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10" data-testid="TableCbed-tbody-header">
      <tr data-testid="TableCbed-tbody-header-title">
        <th
          data-testid="TableCbed-tbody-header-title-text"
          colspan="2"
          scope="col"
        >
          Сборочная единица (Тип СБ)
        </th>
      </tr>
      <tr data-testid="TableCbed-tbody-header-columns">
        <th data-testid="TableCbed-tbody-header-designation">Обознчачение</th>
        <th data-testid="TableCbed-tbody-header-name">Наименование</th>
      </tr>
      <tr data-testid="TableCbed-tbody-header-search">
        <td data-testid="TableCbed-tbody-header-search-input" colspan="2">
          <Search
            data-testid="TableCbed-tbody-header-search-component"
            :placeholder="'Поиск по Обозначению и Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tbody data-testid="TableCbed-tbody-data">
      <tr
        data-testid="TableCbed-tbody-data-row"
        v-for="cb in state.allCbed"
        :key="cb"
        class="td-row"
        @click="e => setObject(cb, (e.target as HTMLElement).parentElement)"
      >
        <td data-testid="TableCbed-tbody-data-designation">
          {{ cb.designation }}
        </td>
        <td data-testid="TableCbed-tbody-data-name">
          {{ cb.name
          }}<span class="exclamation_item" v-if="cb.attention">!</span>
        </td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableCbed-Loader" />
  <ModalCbed
    data-testid="TableCbed-modal"
    :id="state.open_cbed"
    :key="state.cbedModalKey"
    v-if="state.open_cbed"
  />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalCbed from '@/components/CbEd/ModalCbed';
import { computed, reactive } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { eSelectSpan } from '@sep-erp-server/zod-shared';

const cbedStore = useCbedStore();

const state = reactive({
  selected: null,
  tr: null,
  loader: false,
  open_cbed: null,
  cbedModalKey: null,
  allCbed: computed(() => cbedStore.allCbed)
});

const setObject = (cbed, e) => {
  state.selected = cbed;
  state.tr = eSelectSpan(state.tr, e);

  if (!cbed.id) return false;
  state.open_cbed = cbed.id;
  state.cbedModalKey = random(1, 999);
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  await cbedStore.getAllCbedArchive({ searchString: str });
  state.loader = false;
};
</script>

<style>
.table_content {
  width: fit-content !important;
}
</style>
