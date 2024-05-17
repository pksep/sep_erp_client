<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="2" style="font-size: 12px">
        Кол-во: {{ state.allCbed.length }}
      </th>
    </tr>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col">Сборочная единица (Тип СБ)</th>
      </tr>
      <tr>
        <th>Артикул</th>
        <th>Наименование</th>
      </tr>
      <tr>
        <td colspan="2">
          <Search
            :placeholder="'Поиск по Артиклу и Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tr
      v-for="cb in state.allCbed"
      :key="cb"
      class="td-row"
      @click="e => setObject(cb, e.target.parentElement)"
    >
      <td>{{ cb.articl }}</td>
      <td>
        {{ cb.name }}
        <span class="exclamation_item" v-if="cb.attention">!</span>
      </td>
    </tr>
  </table>
  <CbedModalInfo
    :id="state.open_cbed"
    :key="state.cbedModalKey"
    v-if="state.open_cbed"
  />
</template>
<script setup>
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import { computed, reactive } from 'vue';
import { useStore } from 'vuex';
import { useCbedStore } from '@/stores/cbed';

const cbedStore = useCbedStore();
const store = useStore();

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
  store.commit('searchCbed', String(str));
};
</script>

<style>
.table_content {
  width: fit-content !important;
}
</style>
