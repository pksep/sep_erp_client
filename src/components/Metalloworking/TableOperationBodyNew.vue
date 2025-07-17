<template>
  <div class="table-operation-body">
    <div class="table-operation-body__content">
      <OrderFilter class="table-operation-body__order-filter" />

      <div class="table-operation-body__filters">
        <ParentFilter class="table-operation-body__parent-filter" />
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

      <YButton size="small" class="table-operation-body__button">
        Сформировать заявку
      </YButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import useMetalloworkingTableOperation from '@/components/Metalloworking/extensions/use-metalloworking-table-operation';
import { IMetalloworkingTableOperationBodyProps } from '@/components/Metalloworking/interfaces/interfaces';
import TableOperationNew from '@/components/Metalloworking/TableOperationNew.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import { onMounted, watch } from 'vue';

defineOptions({
  name: 'TableOperationBody'
});

const props = defineProps<IMetalloworkingTableOperationBodyProps>();

const {
  fetchOperations,
  state: stateOperations,
  clearPagination
} = useMetalloworkingTableOperation(() => props.typeOperationId, {
  decorators: {
    fetch: calle => {
      return async () => {
        return await calle();
      };
    }
  }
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
