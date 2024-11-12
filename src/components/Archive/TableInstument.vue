<template>
  <table class="table-base-detal">
    <thead>
      <tr>
        <th colspan="2" style="font-size: 12px">
          Кол-во: {{ state.allInstruments.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col">Инструмент</th>
      </tr>
      <tr>
        <th>Тип</th>
        <th>Наименование</th>
      </tr>
      <tr>
        <td colspan="2">
          <Search :placeholder="'Поиск по Наименованию'" @unmount="keySearch" />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr
        v-for="instr in state.allInstruments"
        :key="instr"
        class="td-row"
        @click="e => setObject(instr, (e.target as HTMLElement).parentElement)"
      >
        <td v-if="instr?.instrumentType?.instance_type == 1">Инструмент</td>
        <td v-else-if="instr?.instrumentType?.instance_type == 2">Оснастка</td>
        <td v-else-if="instr?.instrumentType?.instance_type == 3">
          Мерительный инструмент
        </td>
        <td v-else>-</td>
        <td>{{ instr.name }}</td>
      </tr>
    </tbody>
  </table>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';

const instrumentStore = useInstrumentStore();
const state = reactive({
  selected: null,
  tr: null,
  allInstruments: computed(() => instrumentStore.allInstruments)
});

const setObject = (instr, e) => {
  state.selected = instr;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = str => {
  instrumentStore.searchNameInst(String(str));
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
