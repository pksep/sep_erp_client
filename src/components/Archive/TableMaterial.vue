<template>
  <table class="table-base-detal" data-testid="TableMaterial-Table">
    <thead data-testid="TableMaterial-Thead">
      <tr data-testid="TableMaterial-Thead-TableRow">
        <th
          colspan="2"
          style="font-size: 12px"
          data-testid="TableMaterial-Thead-Count"
        >
          Кол-во: {{ state.getAllMaterials.length }}
        </th>
      </tr>
    </thead>
    <thead class="fixed_table_10" data-testid="TableMaterial-Thead2">
      <tr data-testid="TableMaterial-Thead2-TableRow">
        <th
          colspan="2"
          scope="col"
          data-testid="TableMaterial-Thead2-DetalTitle"
        >
          Деталь (Тип Д)
        </th>
      </tr>
      <tr data-testid="TableMaterial-Thead2-TableRow">
        <th data-testid="TableMaterial-Thead2-Type">Тип</th>
        <th data-testid="TableMaterial-Thead2-Name">Наименование</th>
      </tr>
      <tr data-testid="TableMaterial-SearchRow">
        <td colspan="2" data-testid="TableMaterial-Search">
          <YSearch
            :placeholder="'Поиск по Наименованию'"
            data-testid="TableMaterial-SearchInput"
            show-history
            @enter="keySearch"
            :default-value="state.searchString"
          />
        </td>
      </tr>
    </thead>
    <tbody data-testid="TableMaterial-Tbody">
      <tr
        v-for="mat in state.getAllMaterials"
        :key="mat"
        class="td-row"
        @click="e => setObject(mat, (e.target as HTMLElement).parentElement)"
        :data-testid="`TableMaterial-Row${mat.id}`"
      >
        <td
          v-if="mat?.subtypeMaterial?.instance_type == 1"
          :data-testid="`TableMaterial-Row-Detail${mat.id}`"
        >
          Мат. для деталей
        </td>
        <td
          v-else-if="mat?.subtypeMaterial?.instance_type == 2"
          :data-testid="`TableMaterial-Row-BuyerDetails${mat.id}`"
        >
          Покупные детали
        </td>
        <td
          v-else-if="mat?.subtypeMaterial?.instance_type == 3"
          :data-testid="`TableMaterial-Row-Consumables${mat.id}`"
        >
          Расходные материалы
        </td>
        <td v-else :data-testid="`TableMaterial-Row-Empty${mat.id}`">-</td>
        <td :data-testid="`TableMaterial-Row-Name${mat.id}`">{{ mat.name }}</td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableMaterial-Loader" />
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive } from 'vue';
import { useMaterialStore } from '@/stores/material';

const materialStore = useMaterialStore();

const state = reactive({
  selected: null,
  tr: null,
  loader: false,
  searchString: '',
  getAllMaterials: computed(() => materialStore.getAllMaterials)
});

const searchParams = new URLSearchParams(window.location.search);

const setObject = (mat, e) => {
  state.selected = mat;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  await materialStore.fetchGetArchiveMaterials({ searchString: str });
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
