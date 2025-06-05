<template>
  <table class="table-base-detal" data-testid="TableDetal-Table">
    <thead data-testid="TableDetal-Thead">
      <tr data-testid="TableDetal-Thead-TableRowCount">
        <th
          data-testid="TableDetal-Thead-Count"
          colspan="2"
          style="font-size: 12px"
        >
          Кол-во: {{ state.allDetal.length }}
        </th>
      </tr>
    </thead>
    <thead class="fixed_table_10" data-testid="TableDetal-Thead2">
      <tr data-testid="TableDetal-Thead2-TableRow">
        <th data-testid="TableDetal-Thead2-TitleText" colspan="2" scope="col">
          Деталь (Тип Д)
        </th>
      </tr>
      <tr data-testid="TableDetal-Thead2-TableColumns">
        <th data-testid="TableDetal-Thead2-Designation">Обознчачение</th>
        <th data-testid="TableDetal-Thead2-Name">Наименование</th>
      </tr>
      <tr data-testid="TableDetal-Thead2-SearchTableRow">
        <td data-testid="TableDetal-Thead2-SearchTableCell" colspan="2">
          <YSearch
            data-testid="TableDetal-Thead2-SearchInput"
            :placeholder="'Поиск по Обозначению и Наименованию'"
            show-history
            @enter="keySearch"
            :default-value="state.searchString"
          />
        </td>
      </tr>
    </thead>
    <tbody data-testid="TableDetal-Tbody">
      <tr
        v-for="detal in state.allDetal"
        :key="detal"
        class="td-row"
        :data-testid="`TableDetal-Tbody-TableRow${detal.id}`"
        @click="e => setObject(detal, (e.target as HTMLElement).parentElement)"
      >
        <td :data-testid="`TableDetal-Designation-TableCell${detal.id}`">
          {{ detal.designation }}
        </td>
        <td :data-testid="`TableDetal-Name-TableCell${detal.id}`">
          {{ detal.name
          }}<span
            data-testid="TableDetal-ExclaminationItem"
            class="exclamation_item"
            v-if="detal.attention"
            >!</span
          >
          <DiscontinuedIcon v-if="detal.discontinued" />
        </td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableDetal-Loader" />
  <ModalDetal
    v-if="state.parametrs_detal"
    :id="state.parametrs_detal"
    @unmount="state.parametrs_detal = false"
    :data-testid="`TableDetal-Modal${state.parametrs_detal}`"
  />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import { computed, onMounted, reactive } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

const detalStore = useDetalStore();

const state = reactive({
  selected: null,
  tr: null,
  detalModalKey: null,
  loader: false,
  parametrs_detal: null,
  searchString: '',
  allDetal: computed(() => detalStore.allDetal)
});

const searchParams = new URLSearchParams(window.location.search);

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
