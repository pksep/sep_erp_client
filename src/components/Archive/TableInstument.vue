<template>
  <table class="table-base-detal" data-testid="TableInstument-table">
    <thead data-testid="TableInstument-thead">
      <tr data-testid="TableInstument-thead-row-count">
        <th
          data-testid="TableInstument-thead-count"
          colspan="2"
          style="font-size: 12px"
        >
          Кол-во: {{ state.allInstruments.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10" data-testid="TableInstument-tbody-header">
      <tr data-testid="TableInstument-tbody-header-title">
        <th
          data-testid="TableInstument-tbody-header-title-text"
          colspan="2"
          scope="col"
        >
          Инструмент
        </th>
      </tr>
      <tr data-testid="TableInstument-tbody-header-columns">
        <th data-testid="TableInstument-tbody-header-type">Тип</th>
        <th data-testid="TableInstument-tbody-header-name">Наименование</th>
      </tr>
      <tr data-testid="TableInstument-tbody-header-search">
        <td data-testid="TableInstument-tbody-header-search-input" colspan="2">
          <Search
            data-testid="TableInstument-tbody-header-search-component"
            :placeholder="'Поиск по Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tbody data-testid="TableInstument-tbody-data">
      <tr
        data-testid="TableInstument-tbody-data-row"
        v-for="instr in state.allInstruments"
        :key="instr"
        class="td-row"
        @click="e => setObject(instr, (e.target as HTMLElement).parentElement)"
      >
        <td
          data-testid="TableInstument-tbody-data-type"
          v-if="instr?.instrumentType?.instance_type == 1"
        >
          Инструмент
        </td>
        <td
          data-testid="TableInstument-tbody-data-type"
          v-else-if="instr?.instrumentType?.instance_type == 2"
        >
          Оснастка
        </td>
        <td
          data-testid="TableInstument-tbody-data-type"
          v-else-if="instr?.instrumentType?.instance_type == 3"
        >
          Мерительный инструмент
        </td>
        <td data-testid="TableInstument-tbody-data-type" v-else>-</td>
        <td data-testid="TableInstument-tbody-data-name">{{ instr.name }}</td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableInstrument-Loader" />
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';

const instrumentStore = useInstrumentStore();
const state = reactive({
  selected: null,
  tr: null,
  loader: false,
  allInstruments: computed(() => instrumentStore.allInstruments)
});

const setObject = (instr, e) => {
  state.selected = instr;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  await instrumentStore.getAllNameInstrumentArchive({ searchString: str });
  state.loader = false;
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
