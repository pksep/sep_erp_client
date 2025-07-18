<template>
  <div class="table-operation-body">
    <div class="table-operation-body__content">
      <OrderFilter
        class="table-operation-body__order-filter"
        :subtype-entity="[IzdType.detal]"
        @unmount-type="unmountChangeTypeOrderFilter"
        @unmount-select="unmountSelectOrderFilter"
      />

      <div class="table-operation-body__filters">
        <ParentFilter
          class="table-operation-body__parent-filter"
          @unmount-select="unmountChangePrantData"
        />

        <FilterType
          v-model="stateOperations.status"
          title="Статус:"
          show-clear-button
          :options="stateOperations.typeOptions"
          :multiply="false"
          class="table-operation-body__filter-type"
        />
      </div>

      <div class="table-operation-body__table-wrapper">
        <TableOperationNew
          :items="stateOperations.items"
          class="table-operation-body__table"
        />
      </div>

      <!-- <ExportTable class="table-operation-body__select-сolumn" /> -->
    </div>

    <div class="table-operation-body__buttons">
      <YButton size="small" class="table-operation-body__button">
        Столбцы для печати
      </YButton>

      <YButton size="small" class="table-operation-body__button" disabled>
        Экспорт в EXCEL
      </YButton>

      <YButton size="small" class="table-operation-body__button" disabled>
        Сформировать заявку
      </YButton>
    </div>

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import useMetalloworkingTableOperation from '@/components/Metalloworking/extensions/use-metalloworking-table-operation';
import { IMetalloworkingTableOperationBodyProps } from '@/components/Metalloworking/interfaces/interfaces';
import TableOperationNew from '@/components/Metalloworking/TableOperationNew.vue';
import FilterType from '@/UI/Filters/FilterType.vue';
import Loader from '@/UI/Loader.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import { IzdType } from '@sep-erp-server/zod-shared';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'TableOperationBody'
});

const props = defineProps<IMetalloworkingTableOperationBodyProps>();

const {
  fetchOperations,
  state: stateOperations,
  clearPagination,
  unmountChangePrantData,
  unmountChangeTypeOrderFilter,
  unmountSelectOrderFilter
} = useMetalloworkingTableOperation(() => props.typeOperationId, {
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const state = reactive<{
  loader: boolean;
}>({
  loader: false
});

watch(
  () => props.typeOperationId,
  () => {
    init();
  }
);

const init = async (): Promise<void> => {
  clearPagination();
  if (props.typeOperationId) await fetchOperations();
};

onMounted(async () => {
  init();
});
</script>

<style scoped>
.table-operation-body {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.table-operation-body__content {
  display: grid;
  gap: 15px;
  grid-template-columns: 383px auto auto;
  grid-template-rows: minmax(44px, auto) auto;
  grid-template-areas:
    'order filter filter'
    'table table table';

  align-items: flex-start;
}

.table-operation-body__content:has(.order-filter_open) {
  grid-template-areas:
    'order filter filter'
    'order table table';
}

.table-operation-body__order-filter {
  --order-filter-table-height: var(
    --operation-order-filter-table-height,
    calc(100vh - 390px)
  );
  grid-area: order;
}

.table-operation-body__filters {
  display: flex;
  gap: 10px;
  grid-area: filter;
}

.table-operation-body__table-wrapper {
  height: calc(100vh - 280px);
  padding: 10px;
  border-radius: 5px;
  overflow: auto;
  background-color: var(--white);
  grid-area: table;
  scrollbar-width: none;
}

.table-operation-body__table-wrapper::-webkit-scrollbar {
  display: none;
}

.table-operation-body__table {
  max-height: calc(100vh - 310px);
}

.table-operation-body__select-сolumn {
}

.table-operation-body__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.table-operation-body__button {
}

:deep(.parent-filter) {
  --width: 400px;
}
</style>
