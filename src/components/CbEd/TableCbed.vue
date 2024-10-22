<template>
  <div>
    <Loader v-if="state.loader" />
    <BasePaginationTable
      ref="basePaginationTable"
      title="Сборочная единица (Тип СБ)"
      type="cbed"
      @unmount-pagination="unmountPagination"
      :is-show-responsibleFilter="false"
      :items-length="state.allCbed?.length || 0"
      @clear-all-items-mutation="cbedStore.clearAllCbed()"
      :total-items-count="cbedStore.totalCbedCount"
      :with-operations-items-count="state.withOperationsCbedCount.length"
      :list-cbed="props.listCbed"
    >
      <template v-slot:header>
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored" width="40%">Обозначение</th>
          <th class="table-yui-kit__th colored" width="78%">Наименование</th>
          <th class="table-yui-kit__th colored" width="50%">
            Кол-во СБ на Изделие
          </th>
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
            <span class="warning-block" v-if="cb.attention">
              <YIcon name="alert-triangle" width="17" height="17" />
            </span>
          </td>
          <td class="table-yui-kit__td center">
            {{ cb.kolvo_for_product ? cb.kolvo_for_product : '' }}
          </td>
        </tr>
      </template>
    </BasePaginationTable>
  </div>
</template>
<script setup lang="ts">
import BasePaginationTable from '@/UI/BasePaginationTable';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { ITableCbedProps } from '@/components/CbEd/interfaces/interfaces';
import { IUnmountPagination } from '@/UI/interfaces/base-pagination-table';

const cbedStore = useCbedStore();

const props = withDefaults(defineProps<ITableCbedProps>(), {
  width: '540px'
});

const emit = defineEmits(['unmount_set_cbed', 'unmount_db_set_cbed']);

const basePaginationTable = ref(null);

const state = reactive({
  loader: false,
  withOperationsCbedCount: [],
  allCbed: computed(() => cbedStore.allCbed),
  unmountPaginationData: null
});

watch(
  () => props.filterParams,
  async () => {
    await updateDataFetch();
  },
  { deep: true }
);

const unmountPagination = async (data: IUnmountPagination): Promise<void> => {
  state.unmountPaginationData = data;
  await updateDataFetch();
};

const updateDataFetch = async (): Promise<void> => {
  state.loader = true;

  basePaginationTable.value.clearFilters();
  basePaginationTable.value.scrollToTop();
  const parametrs = {
    ...state.unmountPaginationData,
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

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');
</style>
