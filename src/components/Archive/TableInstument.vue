<template>
  <table class="table-base-detal" data-testid="TableInstument-Table">
    <thead data-testid="TableInstrument-Thead">
      <tr data-testid="TableInstrument-Thead-TableRowCount">
        <th
          data-testid="TableInstument-Thead-Count"
          colspan="2"
          style="font-size: 12px"
        >
          Кол-во: {{ state.allInstruments.length }}
        </th>
      </tr>
    </thead>
    <thead class="fixed_table_10" data-testid="TableInstument-Thead2">
      <tr data-testid="TableInstument-Thead2-TableRow">
        <th data-testid="TableInstument-Thead2-Title" colspan="2" scope="col">
          Инструмент
        </th>
      </tr>
      <tr data-testid="TableInstrument-Thead-TableRowHeader">
        <th data-testid="TableInstrument-Thead-Type">Тип</th>
        <th data-testid="TableInstrument-Thead-Name">Наименование</th>
      </tr>
      <tr data-testid="TableInstrument-Thead-SearchTableRow">
        <td data-testid="TableInstrument-Thead-SearchTableCell" colspan="2">
          <Search
            data-testid="TableInstrument-Thead-SearchInput"
            :placeholder="'Поиск по Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </thead>
    <tbody data-testid="TableInstument-Tbody">
      <tr
        v-for="instr in state.allInstruments"
        :key="instr"
        class="td-row"
        @click="e => setObject(instr, (e.target as HTMLElement).parentElement)"
        :data-testid="`TableInstrument-Tbody-TableRow${instr.id}`"
      >
        <td
          :data-testid="`TableInstrument-Tbody-Instrument${instr.id}`"
          v-if="instr?.instrumentType?.instance_type == 1"
        >
          Инструмент
        </td>
        <td
          :data-testid="`TableInstrument-Tbody-Equipment${instr.id}`"
          v-else-if="instr?.instrumentType?.instance_type == 2"
        >
          Оснастка
        </td>
        <td
          :data-testid="`TableInstrument-Tbody-MeritingTool${instr.id}`"
          v-else-if="instr?.instrumentType?.instance_type == 3"
        >
          Мерительный инструмент
        </td>
        <td :data-testid="`TableInstrument-Tbody-Empty${instr.id}`" v-else>
          -
        </td>
        <td :data-testid="`TableInstument-Tbody-Name${instr.id}`">
          {{ instr.name }}
        </td>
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
