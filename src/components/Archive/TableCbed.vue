<template>
  <table class="table-base-detal">
    <thead>
      <tr>
        <th colspan="2" style="font-size: 12px">
          Кол-во: {{ state.allCbed.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col">Сборочная единица (Тип СБ)</th>
      </tr>
      <tr>
        <th>Обознчачение</th>
        <th>Наименование</th>
      </tr>
      <tr>
        <td colspan="2">
          <Search
            :placeholder="'Поиск по обозначению и наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr
        v-for="cb in state.allCbed"
        :key="cb"
        class="td-row"
        @click="e => setObject(cb, (e.target as HTMLElement).parentElement)"
      >
        <td>{{ cb.designation }}</td>
        <td>
          {{ cb.name }}
          <span class="exclamation_item" v-if="cb.attention">!</span>
        </td>
      </tr>
    </tbody>
  </table>
  <ModalCbed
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

const keySearch = str => {
  cbedStore.searchCbed(String(str));
};
</script>

<style>
.table_content {
  width: fit-content !important;
}
</style>
