<template>
  <div>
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
      :loader="state.loader"
      :light="props.light"
    >
      <template v-slot:header>
        <tr
          class="table-yui-kit__tr"
          data-testid="TableCbed-TableHead-TableRow"
        >
          <th
            class="table-yui-kit__th colored"
            data-testid="TableCbed-TableHead-Designation"
            width="36%"
          >
            Обозначение
          </th>
          <th
            class="table-yui-kit__th colored"
            width="66%"
            data-testid="TableCbed-TableHead-Name"
          >
            Наименование
          </th>
        </tr>
      </template>
      <template v-slot:table-body>
        <tr
          v-for="cb in state.allCbed"
          :key="cb"
          :class="['table-yui-kit__tr', activateElement(cb.id)]"
          @click="umountSetElements(cb)"
          @dblclick="unmountDbClick(cb)"
          :data-testid="`TableCbed-TableBody-TableRow${cb.id}`"
        >
          <td
            class="table-yui-kit__td"
            width="36%"
            :data-testid="`TableCbed-TableBody-Designation${cb.id}`"
          >
            {{ cb.designation }}
          </td>
          <td
            class="table-yui-kit__td"
            width="66%"
            :data-testid="`TableCbed-TableBody-Name${cb.id}`"
          >
            {{ cb.name
            }}<span
              class="warning-block"
              v-if="cb.attention"
              :data-testid="`TableCbed-TableBody-Attention${cb.id}`"
            >
              <YIcon name="alert-triangle" width="20" height="20" />
            </span>
            <DiscontinuedIcon v-if="cb.discontinued" />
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
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { ModelCbed } from '@sep-erp-server/zod-shared';
import { IBasePaginationTableNewEmits } from '@/UI/types/pagination-table';
import { useActiveElements } from '@/extensions/use-active-elements';

const cbedStore = useCbedStore();

const props = withDefaults(defineProps<ITableCbedProps>(), {
  width: '540px',
  idsToIgnore: () => []
});

const emits = defineEmits<IBasePaginationTableNewEmits<ModelCbed>>();

const basePaginationTable = ref(null);

const state = reactive({
  withOperationsCbedCount: [],
  allCbed: computed(() =>
    cbedStore.allCbed.filter(item => !props.idsToIgnore.includes(item.id))
  ),
  unmountPaginationData: null,
  loader: false
});

const { entity, activateElement } = useActiveElements(props);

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

const umountSetElements = (cb: ModelCbed): void => {
  entity.id = cb.id;
  emits('unmountSet', cb);
};

const unmountDbClick = (cb: ModelCbed): void => emits('unmountDbSet', cb);

const updateDataFetch = async (deleteOlds = false): Promise<void> => {
  const parametrs = {
    ...state.unmountPaginationData,
    isSortedByAttention: props.filterParams?.isSortedByAttention,
    isSortedByDate: props.filterParams?.isSortedByDate,
    isSortedByOwn: props.filterParams?.isSortedByOwn,
    isDiscontinued: props.filterParams?.isDiscontinued,
    idsToIgnore: props.idsToIgnore || [],
    enableIsDiscontinuedView: props.enableDiscontinuedView
  };
  await cbedStore.getAllCbedPagination(parametrs, deleteOlds);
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
