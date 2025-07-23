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
          :is-show-detal="false"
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
          :selected-columns="stateOperations.selectedColumns"
          :items="stateOperations.items"
          class="table-operation-body__table"
        />
      </div>

      <ShiftTransition>
        <ExportTable
          v-if="state.isShowColumnsSelect"
          translation-prefix="operation"
          class="table-operation-body__select-сolumn"
          :columns="stateOperations.optionsSelectedColumns"
          @unmount-cancel="unmountCloseSelectColumn"
          @unmount-select="unmountSelectColumns"
          @unmount-print="unmountPrint"
        />
      </ShiftTransition>
    </div>

    <div class="table-operation-body__buttons">
      <YTooltip
        hint="Сначала закончите настройку столбцов"
        position="top-center"
        class="table-operation-body__tooltip"
        :is-can-show="state.isShowColumnsSelect"
      >
        <YButton
          size="small"
          class="table-operation-body__button"
          :disabled="state.isShowColumnsSelect"
          @click="handleClickShowColumnsSelect"
        >
          Столбцы для печати
        </YButton>
      </YTooltip>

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
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import FilterType from '@/UI/Filters/FilterType.vue';
import Loader from '@/UI/Loader.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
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
  unmountSelectOrderFilter,
  unmountSelectColumns,
  unmountPrint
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
  isShowColumnsSelect: boolean;
}>({
  loader: false,
  isShowColumnsSelect: false
});

const unmountCloseSelectColumn = (): void => {
  state.isShowColumnsSelect = false;
  stateOperations.selectedColumns = new Set();
};

watch(
  () => props.typeOperationId,
  () => {
    init();
  }
);

const handleClickShowColumnsSelect = (): void => {
  state.isShowColumnsSelect = true;
};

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
  grid-template-columns: 383px minmax(100px, 1fr) auto;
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

.table-operation-body__content:has(.export-table) {
  grid-template-areas:
    'order filter columns'
    'table table columns';
}

.table-operation-body__content:has(
    .order-filter_open
  ).table-operation-body__content:has(.export-table) {
  grid-template-areas:
    'order filter columns'
    'order table columns';
}

.table-operation-body__order-filter {
  --order-filter-table-height: var(
    --operation-order-filter-table-height,
    calc(100vh - 333px)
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
  --export-table-offset: 420px;
  max-width: 312px;
  grid-area: columns;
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
