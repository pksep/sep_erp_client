<template>
  <Loader v-if="state.loader" />
  <BasePaginationTable
    paginationFetchName="getAllDetalPagination"
    :isShowResponsibleFilter="false"
    :itemsLength="state.allDetals?.length || 0"
    type="detal"
    clearAllItemsMutationName="clearDetal"
    :totalItemsCountGetterName="store.getters.allDetalCount"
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
        v-for="detal in state.allDetals"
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
import { useStore } from 'vuex';
import { computed, onMounted, reactive } from 'vue';

const store = useStore();

const props = defineProps({
  listDetal: {
    type: String,
    default: ''
  }
});
const emit = defineEmits(['unmount_set_detal', 'unmount_db_set_detal']);
const state = reactive({
  loader: false,
  withOperationsDetalCount: 0,
  allDetals: computed(() => store.getters.allDetals)
});

onMounted(async () => {
  state.loader = true;
  state.withOperationsDetalCount = await store.dispatch(
    'fetchAllDetalOperation'
  );
  state.loader = false;
});
</script>
