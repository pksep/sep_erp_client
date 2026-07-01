<template>
  <div>
    <BasePaginationTable
      ref="basePaginationTable"
      data-tour-id="BaseDetal-Table"
      title="Деталь (Тип Д)"
      type="detal"
      :is-show-responsible-filter="false"
      :items-length="state.allDetal?.length || 0"
      :light="props.light"
      :list-detal="props.listDetal"
      :loader="state.loader"
      :refetch-data="props.refetchData"
      :search-string="props.searchString"
      :total-items-count="detalStore.allDetalCount"
      :with-operations-items-count="state.withOperationsDetalCount.length"
      @clear-all-items-mutation="detalStore.clearDetal()"
      @unmount-pagination="unmountPagination"
    >
      <template v-slot:header>
        <YTableTh
          class="table-detal__designation"
          data-testid="TableDetal-TableHead-Designation"
          data-tour-id="BaseProducts-TableDetal-Th-Designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-detal__name"
          data-testid="TableDetal-TableHead-Name"
          data-tour-id="BaseProducts-TableDetal-Th-Name"
        >
          Наименование
        </YTableTh>
      </template>

      <template v-slot:table-body>
        <YTableRow
          v-for="detal in state.allDetal"
          :key="detal"
          :class="[activateElement(detal.id)]"
          :data-testid="`TableDetal-TableBody-TableRow${detal.id}`"
          @click="umountSetElements(detal)"
          @dblclick="unmountDbClick(detal)"
        >
          <YTableTd
            class="table-yui-kit__td"
            width="36%"
            :data-testid="`TableDetal-TableBody-Designation${detal.id}`"
          >
            {{ detal.designation }}
          </YTableTd>

          <YTableTd
            class="table-yui-kit__td"
            width="66%"
            :data-testid="`TableDetal-TableBody-Name${detal.id}`"
          >
            <TableNameCell
              :attention="detal?.attention"
              :description="detal?.description"
              :discontinued="detal.discontinued"
              :is-link="false"
            >
              {{ detal.name }}
            </TableNameCell>
          </YTableTd>
        </YTableRow>
      </template>
    </BasePaginationTable>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, watch, ref } from 'vue';
import { isClientError } from '@pksep/reqi';
import { useDetalStore } from '@/stores/detal';
import { useActiveElements } from '@/extensions/use-active-elements';
import BasePaginationTable from '@/UI/BasePaginationTable.vue';

import type { ITableDetalProps } from '@/components/BaseDetal/interfaces/interfaces';
import type { IUnmountPagination } from '@/UI/interfaces/base-pagination-table';
import type { ModelDetal } from '@pksep/zod-shared';
import type { IBasePaginationTableNewEmits } from '@/UI/types/pagination-table';
import { showMessage } from '@/utils';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

const detalStore = useDetalStore();

const props = withDefaults(defineProps<ITableDetalProps>(), {
  light: false,
  refetchData: true
});

const emits = defineEmits<IBasePaginationTableNewEmits<ModelDetal>>();

const state = reactive({
  loader: false,
  withOperationsDetalCount: [],
  allDetal: computed(() =>
    detalStore.allDetal.filter(item =>
      props.idsToIgnore !== undefined
        ? !props.idsToIgnore.includes(item.id)
        : item
    )
  ),
  unmountPaginationData: null
});

const { entity, activateElement } = useActiveElements(props);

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
  emits('unmount-search', data.searchString);
  await updateDataFetch();
};

const umountSetElements = (detal: ModelDetal): void => {
  entity.id = detal.id;
  emits('unmount-set', detal);
};

const unmountDbClick = (detal: ModelDetal): void => {
  emits('unmount-dbl-set', detal);
};

const updateDataFetch = async (deleteOlds = false): Promise<void> => {
  if (!props.refetchData) {
    detalStore.clearDetal();
    return;
  }

  const parametrs = {
    ...state.unmountPaginationData,
    isSortedByAttention: props.filterParams?.isSortedByAttention,
    isSortedByDate: props.filterParams?.isSortedByDate,
    isSortedByOwn: props.filterParams?.isSortedByOwn,
    isDiscontinued: props.filterParams?.isDiscontinued,
    enableIsDiscontinuedView: props.enableDiscontinuedView
  };

  try {
    state.withOperationsDetalCount =
      await detalStore.fetchAllDetalOperation(parametrs);
  } catch (error) {
    if (isClientError(error)) {
      console.error('Ошибка при получении данных на клиенте', error);
      showMessage('', 'Ошибка при получении данных на клиенте', 'e');
    }
    throw error;
  }

  detalStore.getAllDetalPagination(parametrs, deleteOlds);
};

onMounted(async () => {
  try {
    state.loader = true;
    await detalStore.fetchAllDetalOperation({
      ...state.unmountPaginationData,
      isSortedByAttention: props.filterParams?.isSortedByAttention,
      isSortedByDate: props.filterParams?.isSortedByDate,
      isSortedByOwn: props.filterParams?.isSortedByOwn,
      isDiscontinued: props.filterParams?.isDiscontinued,
      idsToIgnore: props.idsToIgnore || [],
      enableIsDiscontinuedView: props.enableDiscontinuedView
    });
  } catch (error) {
    if (isClientError(error)) {
      console.error('Ошибка при получении данных на клиенте', error);
      showMessage('', 'Ошибка при получении данных на клиенте', 'e');
    }
    throw error;
  } finally {
    state.loader = false;
  }
});
</script>

<style scoped>
.table-detal__designation {
  width: 140px;
  height: 66px;
}
.table-detal__name {
  width: clamp(160px, 10vw, 320px);
}
</style>
