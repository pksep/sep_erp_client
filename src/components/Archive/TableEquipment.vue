<template>
  <table class="table-base-detal" data-testid="TableEquipment-table">
    <thead data-testid="TableEquipment-thead">
      <tr data-testid="TableEquipment-thead-row-count">
        <th data-testid="TableEquipment-thead-count" style="font-size: 12px">
          Кол-во: {{ state.allEquipment.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10" data-testid="TableEquipment-tbody-header">
      <tr data-testid="TableEquipment-tbody-header-title">
        <th data-testid="TableEquipment-tbody-header-title-text">
          Оборудование
        </th>
      </tr>
      <tr data-testid="TableEquipment-tbody-header-columns">
        <th data-testid="TableEquipment-tbody-header-name">Наименование</th>
      </tr>
      <tr data-testid="TableEquipment-tbody-header-search">
        <td data-testid="TableEquipment-tbody-header-search-input" colspan="1">
          <Search
            data-testid="TableEquipment-tbody-header-search-component"
            :placeholder="'Поиск по Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tbody data-testid="TableEquipment-tbody-data">
      <tr
        data-testid="TableEquipment-tbody-data-row"
        v-for="eq in state.allEquipment"
        :key="eq"
        class="td-row"
        @click="e => setObject(eq, (e.target as HTMLElement).parentElement)"
      >
        <td data-testid="TableEquipment-tbody-data-name">{{ eq.name }}</td>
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
