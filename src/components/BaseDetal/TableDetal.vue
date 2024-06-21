<template>
  <Loader v-if="state.loader" />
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
  >
    <template v-slot:header>
      <tr>
        <th colspan="3" scope="col">Деталь (Тип Д)</th>
      </tr>
      <tr>
        <th>Артикул</th>
        <th>Наименование</th>
        <th style="width: 50px">Кол-во Д на СБ</th>
      </tr>
    </template>
    <template v-slot:table-body>
      <tr
        v-for="detal in state.allDetal"
        :key="detal"
        class="td-row"
        @click="
          e => emit('unmount_set_detal', { detal, e: e.target.parentElement })
        "
        @dblclick="
          () => {
            emit('unmount_db_set_detal');
          }
        "
      >
        <td>{{ detal.articl }}</td>
        <td>
          {{ detal.name }}
          <span class="exclamation_item" v-if="detal.attention">!</span>
        </td>
        <td class="center">
          {{ detal.kolvo_for_detal ? detal.kolvo_for_detal : '' }}
        </td>
      </tr>
    </template>
  </BasePaginationTable>
</template>
<script setup>
import BasePaginationTable from '@/UI/BasePaginationTable';
import { computed, onMounted, reactive } from 'vue';
import { useDetalStore } from '@/stores/detal';

const detalStore = useDetalStore();

const props = defineProps({
  width: {
    type: String,
    default: '470px'
  },
  listDetal: {
    type: Array,
    default: () => []
  }
});
const emit = defineEmits(['unmount_set_detal', 'unmount_db_set_detal']);
const state = reactive({
  loader: false,
  withOperationsDetalCount: 0,
  allDetal: computed(() => detalStore.allDetal)
});

onMounted(async () => {
  state.loader = true;
  state.withOperationsDetalCount = await detalStore.fetchAllDetalOperation();
  state.loader = false;
});
</script>
