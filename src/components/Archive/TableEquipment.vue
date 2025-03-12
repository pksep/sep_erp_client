<template>
  <table class="table-base-detal" data-testid="TableEquipment-table">
    <thead data-testid="TableEquipment-Thead">
      <tr data-testid="TableEquipment-Thead-TableRowCount">
        <th data-testid="TableEquipment-Thead-Count" style="font-size: 12px">
          Кол-во: {{ state.allEquipment.length }}
        </th>
      </tr>
    </thead>
    <thead class="fixed_table_10" data-testid="TableEquipment-Thead2">
      <tr data-testid="TableEquipment-Thead2-TableRow">
        <th data-testid="TableEquipment-Thead2-TitleText">Оборудование</th>
      </tr>
      <tr data-testid="TableEquipment-Thead2-TableColumns">
        <th data-testid="TableEquipment-Thead2-Name">Наименование</th>
      </tr>
      <tr data-testid="TableEquipment-Thead2-SearchTableRow">
        <td data-testid="TableEquipment-Thead2-SearchTableCell" colspan="1">
          <Search
            data-testid="TableEquipment-Thead2-SearchInput"
            :placeholder="'Поиск по Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </thead>
    <tbody data-testid="TableEquipment-Tbody">
      <tr
        :data-testid="`TableEquipment-Tbody-TableRow${eq.id}`"
        v-for="eq in state.allEquipment"
        :key="eq"
        class="td-row"
        @click="e => setObject(eq, (e.target as HTMLElement).parentElement)"
      >
        <td :data-testid="`TableEquipment-Designation-TableCell${eq.id}`">
          {{ eq.name }}
        </td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableEquipment-Loader" />
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';

const equipmentStore = useEquipmentStore();
const state = reactive({
  selected: null,
  tr: null,
  loader: false,
  allEquipment: computed(() => equipmentStore.allEquipment)
});

const setObject = (eq, e) => {
  state.selected = eq;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  await equipmentStore.fetchAllEquipmentArchive({ searchString: str });
  state.loader = false;
};
</script>

<style>
.table_content {
  width: fit-content !important;
}
</style>
