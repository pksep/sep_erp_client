<template>
  <Loader v-if="state.loader" data-testid="TableDetal-Loader-state.loader" />
  <BasePaginationTable
    :width="props.width"
    @paginationFetch="
      data => {
        detalStore.getAllDetalPagination(data);
      }
    "
    :isShowResponsibleFilter="false"
    :itemsLength="state.allDetal?.length || 0"
    type="detal"
    @clearAllItemsMutation="
      () => {
        detalStore.clearDetal();
      }
    "
    :totalItemsCount="detalStore.allDetalCount"
    :withOperationsItemsCount="state.withOperationsDetalCount.length"
    :listDetal="props.listDetal"
    data-testid="TableDetal-BasePaginationTable"
  >
    <template v-slot:header>
      <tr>
        <th
          colspan="3"
          scope="col"
          data-testid="TableDetal-Header-Деталь (Тип Д)"
        >
          Деталь (Тип Д)
        </th>
      </tr>
      <tr>
        <th data-testid="TableDetal-Header-Обозначение">Обозначение</th>
        <th data-testid="TableDetal-Header-Наименование">Наименование</th>
        <th style="width: 50px" data-testid="TableDetal-Header-Кол-во Д на СБ">
          Кол-во Д на СБ
        </th>
      </tr>
    </template>
    <template v-slot:table-body>
      <tr
        v-for="detal in state.allDetal"
        :key="detal"
        class="td-row"
        @click="
          e =>
            emit('unmount_set_detal', {
              detal,
              e: (e.target as HTMLElement).parentElement
            })
        "
        @dblclick="
          () => {
            emit('unmount_db_set_detal');
          }
        "
        data-testid="TableDetal-Row-detal"
      >
        <td data-testid="TableDetal-Cell-designation">
          {{ detal.designation }}
        </td>
        <td data-testid="TableDetal-Cell-name">
          {{ detal.name }}
          <span
            class="exclamation_item"
            v-if="detal.attention"
            data-testid="TableDetal-Cell-attention"
            >!</span
          >
        </td>
        <td class="center" data-testid="TableDetal-Cell-kolvo_for_detal">
          {{ detal.kolvo_for_detal ? detal.kolvo_for_detal : '' }}
        </td>
      </tr>
    </template>
  </BasePaginationTable>
</template>
<script setup lang="ts">
import BasePaginationTable from '@/UI/BasePaginationTable';
import { computed, onMounted, reactive } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { ITableDetalProps } from '@/components/BaseDetal/interfaces/interfaces';

const detalStore = useDetalStore();

const props = withDefaults(defineProps<ITableDetalProps>(), {
  width: '470px'
});
const emit = defineEmits(['unmount_set_detal', 'unmount_db_set_detal']);
const state = reactive({
  loader: false,
  withOperationsDetalCount: [],
  allDetal: computed(() => detalStore.allDetal)
});

onMounted(async () => {
  state.loader = true;
  state.withOperationsDetalCount = await detalStore.fetchAllDetalOperation();
  state.loader = false;
});
</script>
