<template>
  <div>
    <Loader v-if="state.loader" />
    <BasePaginationTable
      ref="basePaginationTable"
      title="Деталь (Тип Д)"
      @unmount-pagination="unmountPagination"
      :is-show-responsible-filter="false"
      :items-length="state.allDetal?.length || 0"
      type="detal"
      @clear-all-items-mutation="detalStore.clearDetal()"
      :total-items-count="detalStore.allDetalCount"
      :with-operations-items-count="state.withOperationsDetalCount.length"
      :list-detal="props.listDetal"
    >
      <template v-slot:header>
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored" width="36%">Обозначение</th>
          <th class="table-yui-kit__th colored" width="66%">Наименование</th>
        </tr>
      </template>
      <template v-slot:table-body>
        <tr
          v-for="detal in state.allDetal"
          :key="detal"
          class="table-yui-kit__tr"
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
        >
          <td class="table-yui-kit__td">{{ detal.designation }}</td>
          <td class="table-yui-kit__td">
            {{ detal.name }}
            <span class="warning-block" v-if="detal.attention">
              <YIcon name="alert-triangle" width="17" height="17" />
            </span>
          </td>
          <td class="table-yui-kit__td center">
            {{ detal.kolvo_for_detal ? detal.kolvo_for_detal : '' }}
          </td>
        </tr>
      </template>
    </BasePaginationTable>
  </div>
</template>
<script setup lang="ts">
import BasePaginationTable from '@/UI/BasePaginationTable';
import { computed, onMounted, reactive, watch, ref } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { ITableDetalProps } from '@/components/BaseDetal/interfaces/interfaces';
import { IUnmountPagination } from '@/UI/interfaces/base-pagination-table';

const detalStore = useDetalStore();

const props = withDefaults(defineProps<ITableDetalProps>(), {});

const emit = defineEmits(['unmount_set_detal', 'unmount_db_set_detal']);

const state = reactive({
  loader: false,
  withOperationsDetalCount: [],
  allDetal: computed(() => detalStore.allDetal),
  unmountPaginationData: null
});

const basePaginationTable = ref(null);

watch(
  () => props.filterParams,
  async () => {
    basePaginationTable.value.clearFilters('');
    state.unmountPaginationData.page = 1;
    await updateDataFetch(true);
  },
  { deep: true }
);

const unmountPagination = async (data: IUnmountPagination): Promise<void> => {
  state.unmountPaginationData = data;
  await updateDataFetch();
};

const updateDataFetch = async (deleteOlds = false): Promise<void> => {
  const parametrs = {
    ...state.unmountPaginationData,
    isSortedByAttention: props.filterParams?.isSortedByAttention,
    isSortedByDate: props.filterParams?.isSortedByDate,
    isSortedByOwn: props.filterParams?.isSortedByOwn
  };

  await detalStore.getAllDetalPagination(parametrs, deleteOlds);
};

onMounted(async () => {
  state.loader = true;
  state.withOperationsDetalCount = await detalStore.fetchAllDetalOperation();
  state.loader = false;
});
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');
</style>
