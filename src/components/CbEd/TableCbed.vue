<template>
  <Loader v-if="state.loader" />
  <BasePaginationTable
    :width="props.width"
    type="cbed"
    @paginationFetch="
      data => {
        if (props.idsToIgnore.length) {
          data.idsToIgnore = props.idsToIgnore;
        }
        cbedStore.getAllCbedPagination(data);
      }
    "
    :isShowResponsibleFilter="false"
    :itemsLength="state.allCbed?.length || 0"
    @clearAllItemsMutation="
      () => {
        cbedStore.clearAllCbed();
      }
    "
    :totalItemsCount="cbedStore.totalCbedCount"
    :withOperationsItemsCount="state.withOperationsCbedCount.length"
    :listCbed="props.listCbed"
  >
    <template v-slot:header>
      <tr>
        <th colspan="3" scope="col">Сборочная единица (Тип СБ)</th>
      </tr>
      <tr>
        <th>Артикул</th>
        <th>Наименование</th>
        <th style="width: 50px">Кол-во СБ на Изделие</th>
      </tr>
    </template>
    <template v-slot:table-body>
      <tr
        v-for="cb in state.allCbed"
        :key="cb"
        class="td-row"
        @click="
          e =>
            emit('unmount_set_cbed', {
              cbed: cb,
              e: e.target.parentElement
            })
        "
        @dblclick="
          () => {
            emit('unmount_db_set_cbed', { cb });
          }
        "
      >
        <td>{{ cb.articl }}</td>
        <td>
          {{ cb.name }}
          <span class="exclamation_item" v-if="cb.attention">!</span>
        </td>
        <td class="center">
          {{ cb.kolvo_for_product ? cb.kolvo_for_product : '' }}
        </td>
      </tr>
    </template>
  </BasePaginationTable>
</template>
<script setup>
import BasePaginationTable from '@/UI/BasePaginationTable';
import { computed, onMounted, reactive } from 'vue';
import { useCbedStore } from '@/stores/cbed';

const cbedStore = useCbedStore();

const props = defineProps({
  listCbed: {
    type: Array,
    default: () => []
  },
  idsToIgnore: {
    type: Array,
    default: () => []
  },
  width: {
    type: String,
    default: '470px'
  }
});
const emit = defineEmits(['unmount_set_cbed', 'unmount_db_set_cbed']);
const state = reactive({
  loader: false,
  withOperationsCbedCount: 0,
  allCbed: computed(() => cbedStore.allCbed)
});

onMounted(async () => {
  state.loader = true;
  state.withOperationsCbedCount = await cbedStore.getCbEdOperations();
  state.loader = false;
});
</script>
