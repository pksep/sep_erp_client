<template>
  <table class="table-base-detal">
    <thead>
      <tr>
        <th style="font-size: 12px">Кол-во: {{ state.allEquipment.length }}</th>
      </tr>
    </thead>
    <tbody class="fixed_table_10">
      <tr>
        <th>Оборудование</th>
      </tr>
      <tr>
        <th>Наименование</th>
      </tr>
      <tr>
        <td colspan="1">
          <Search :placeholder="'Поиск по наименованию'" @unmount="keySearch" />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr
        v-for="eq in state.allEquipment"
        :key="eq"
        class="td-row"
        @click="e => setObject(eq, (e.target as HTMLElement).parentElement)"
      >
        <td>{{ eq.name }}</td>
      </tr>
    </tbody>
  </table>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';

const equipmentStore = useEquipmentStore();
const state = reactive({
  selected: null,
  tr: null,
  allEquipment: computed(() => equipmentStore.allEquipment)
});

const setObject = (eq, e) => {
  state.selected = eq;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = str => {
  equipmentStore.searchEq(String(str));
};
</script>

<style>
.table_content {
  width: fit-content !important;
}
</style>
