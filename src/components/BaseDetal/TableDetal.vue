<template>
  <div>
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
      :loader="state.loader"
      :light="props.light"
      :list-detal="props.listDetal"
    >
      <template v-slot:header>
        <tr
          class="table-yui-kit__tr"
          data-testid="TableDetal-TableHead-TableRow"
        >
          <th
            class="table-yui-kit__th colored"
            width="36%"
            data-testid="TableDetal-TableHead-Designation"
          >
            Обозначение
          </th>
          <th
            class="table-yui-kit__th colored"
            width="66%"
            data-testid="TableDetal-TableHead-Name"
          >
            Наименование
          </th>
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
              emit('unmount_db_set_detal', detal);
            }
          "
          :data-testid="`TableDetal-TableBody-TableRow${detal.id}`"
        >
          <td
            class="table-yui-kit__td"
            width="36%"
            :data-testid="`TableDetal-TableBody-Designation${detal.id}`"
          >
            {{ detal.designation }}
          </td>
          <td
            class="table-yui-kit__td"
            width="66%"
            :data-testid="`TableDetal-TableBody-Name${detal.id}`"
          >
            {{ detal.name
            }}<span
              class="warning-block"
              v-if="detal.attention"
              :data-testid="`TableDetal-TableBody-Attention${detal.id}`"
            >
              <YIcon name="alert-triangle" width="20" height="20" />
            </span>
            <DiscontinuedIcon v-if="detal.discontinued" />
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
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

const detalStore = useDetalStore();

const props = withDefaults(defineProps<ITableDetalProps>(), {
  light: false,
  idsToIgnore: () => []
});

const emit = defineEmits(['unmount_set_detal', 'unmount_db_set_detal']);

const state = reactive({
  loader: false,
  withOperationsDetalCount: [],
  allDetal: computed(() =>
    detalStore.allDetal.filter(item => !props.idsToIgnore.includes(item.id))
  ),
  unmountPaginationData: null
});

const basePaginationTable = ref(null);

watch(
  () => props.filterParams,
  async () => {
    basePaginationTable.value.clearFilters();
    state.unmountPaginationData.page = 0;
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
    isSortedByOwn: props.filterParams?.isSortedByOwn,
    isDiscontinued: props.filterParams?.isDiscontinued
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
