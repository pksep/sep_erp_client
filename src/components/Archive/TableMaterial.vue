<template>
  <table class="table-base-detal" data-testid="TableMaterial-Table">
    <thead>
      <tr>
        <th
          colspan="2"
          style="font-size: 12px"
          data-testid="TableMaterial-Header-Count"
        >
          Кол-во: {{ state.getAllMaterials.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col" data-testid="TableMaterial-Header-Material">
          Деталь (Тип Д)
        </th>
      </tr>
      <tr>
        <th data-testid="TableMaterial-Header-Type">Тип</th>
        <th data-testid="TableMaterial-Header-Name">Наименование</th>
      </tr>
      <tr>
        <td colspan="2" data-testid="TableMaterial-Search">
          <Search :placeholder="'Поиск по Наименованию'" @unmount="keySearch" />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr
        v-for="mat in state.getAllMaterials"
        :key="mat"
        class="td-row"
        @click="e => setObject(mat, (e.target as HTMLElement).parentElement)"
        data-testid="TableMaterial-Row"
      >
        <td
          v-if="mat?.subtypeMaterial?.instance_type == 1"
          data-testid="TableMaterial-Row-Type"
        >
          Мат. для деталей
        </td>
        <td
          v-else-if="mat?.subtypeMaterial?.instance_type == 2"
          data-testid="TableMaterial-Row-Type"
        >
          Покупные детали
        </td>
        <td
          v-else-if="mat?.subtypeMaterial?.instance_type == 3"
          data-testid="TableMaterial-Row-Type"
        >
          Расходные материалы
        </td>
        <td v-else data-testid="TableMaterial-Row-Type">-</td>
        <td data-testid="TableMaterial-Row-Name">{{ mat.name }}</td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableMaterial-Loader" />
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';
import { useMaterialStore } from '@/stores/material';

const materialStore = useMaterialStore();

const state = reactive({
  selected: null,
  tr: null,
  loader: false,
  getAllMaterials: computed(() => materialStore.getAllMaterials)
});

const setObject = (mat, e) => {
  state.selected = mat;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  await materialStore.fetchGetArchiveMaterials({ searchString: str });
  state.loader = false;
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
