<template>
  <Loader v-if="state.loader" />
  <BasePaginationTable
    title="Сборочная единица (Тип СБ)"
    :width="props.width"
    type="cbed"
    @unmount-pagination="updateDataFetch"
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
      <tr class="table-yui-kit__tr">
        <th class="table-yui-kit__th colored">Обозначение</th>
        <th class="table-yui-kit__th colored">Наименование</th>
        <th class="table-yui-kit__th colored">Кол-во СБ на Изделие</th>
      </tr>
    </template>
    <template v-slot:table-body>
      <tr
        v-for="cb in state.allCbed"
        :key="cb"
        class="table-yui-kit__tr"
        @click="
          e =>
            emit('unmount_set_cbed', {
              cbed: cb,
              e: (e.target as HTMLElement).parentElement
            })
        "
        @dblclick="
          () => {
            emit('unmount_db_set_cbed', { cb });
          }
        "
      >
        <td class="table-yui-kit__td">{{ cb.designation }}</td>
        <td class="table-yui-kit__td">
          {{ cb.name }}
          <span class="exclamation_item" v-if="cb.attention">!</span>
        </td>
        <td class="table-yui-kit__td center">
          {{ cb.kolvo_for_product ? cb.kolvo_for_product : '' }}
        </td>
      </tr>
    </template>
  </BasePaginationTable>
</template>
<script setup lang="ts">
import BasePaginationTable from '@/UI/BasePaginationTable';
import { computed, onMounted, reactive } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { ITableCbedProps } from '@/components/CbEd/interfaces/interfaces';
import { IUnmountPagination } from '@/UI/interfaces/base-pagination-table';

const cbedStore = useCbedStore();

const props = withDefaults(defineProps<ITableCbedProps>(), {
  width: '545px'
});

const emit = defineEmits(['unmount_set_cbed', 'unmount_db_set_cbed']);

const state = reactive({
  loader: false,
  withOperationsCbedCount: [],
  allCbed: computed(() => cbedStore.allCbed)
});

const updateDataFetch = async (data: IUnmountPagination): Promise<void> => {
  state.loader = true;

  const parametrs = {
    ...data,
    isSortedByAttention: props.filterParams.isSortedByAttention,
    isSortedByDate: props.filterParams.isSortedByDate,
    isSortedByOwn: props.filterParams.isSortedByOwn,
    idsToIgnore: props.idsToIgnore || []
  };
  await cbedStore.getAllCbedPagination(parametrs);
  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  state.withOperationsCbedCount = await cbedStore.getCbEdOperations();
  state.loader = false;
});
</script>
