<template>
  <table class="table-base-detal" data-testid="TableCbed-Table">
    <thead data-testid="TableCbed-Thead">
      <tr data-testid="TableCbed-Thead-TableRowCount">
        <th
          data-testid="TableCbed-Thead-Count"
          colspan="2"
          style="font-size: 12px"
        >
          Кол-во: {{ state.allCbed.length }}
        </th>
      </tr>
    </thead>
    <thead class="fixed_table_10" data-testid="TableCbed-Thead2">
      <tr data-testid="TableCbed-Thead2-TableRow">
        <th data-testid="TableCbed-Thead2-TitleText" colspan="2" scope="col">
          Сборочная единица (Тип СБ)
        </th>
      </tr>
      <tr data-testid="TableCbed-Thead2-TableColumns">
        <th data-testid="TableCbed-Thead2-Designation">Обознчачение</th>
        <th data-testid="TableCbed-Thead2-Name">Наименование</th>
      </tr>
      <tr data-testid="TableCbed-Thead2-SearchRow">
        <td data-testid="TableCbed-Thead2-SearchTableCell" colspan="2">
          <YSearch
            data-testid="TableCbed-Thead2-SearchInput"
            :placeholder="'Поиск по Обозначению и Наименованию'"
            show-history
            @enter="keySearch"
            :default-value="state.searchString"
          />
        </td>
      </tr>
    </thead>
    <tbody data-testid="TableCbed-Tbody">
      <tr
        v-for="cb in state.allCbed"
        :key="cb"
        class="td-row"
        @click="e => setObject(cb, (e.target as HTMLElement).parentElement)"
        :data-testid="`TableCbed-Tbody-TableRow${cb.id}`"
      >
        <td :data-testid="`TableCbed-Designation-TableCell${cb.id}`">
          {{ cb.designation }}
        </td>
        <td :data-testid="`TableCbed-Name-TableCell${cb.id}`">
          {{ cb.name
          }}<span
            class="exclamation_item"
            data-testid="TableCbed-ExclaminationItem"
            v-if="cb.attention"
            >!</span
          >
          <DiscontinuedIcon v-if="cb.discontinued" />
        </td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableCbed-Loader" />
  <ModalCbed
    v-if="state.open_cbed"
    :id="state.open_cbed"
    @unmount="state.open_cbed = false"
    :data-testid="`TableCbed-Modal${state.open_cbed}`"
  />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalCbed from '@/components/CbEd/ModalCbed';
import { computed, onMounted, reactive } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

const cbedStore = useCbedStore();

const state = reactive({
  selected: null,
  tr: null,
  loader: false,
  open_cbed: null,
  cbedModalKey: null,
  searchString: '',
  allCbed: computed(() => cbedStore.allCbed)
});

const searchParams = new URLSearchParams(window.location.search);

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

onMounted(() => {
  state.searchString = searchParams.get('q') || '';
  if (searchParams.get('q')) {
    const url = new URL(window.location.href);
    window.history.replaceState({}, '', `${url.pathname}`);
  }
});
</script>

<style>
.table_content {
  width: fit-content !important;
}
</style>
