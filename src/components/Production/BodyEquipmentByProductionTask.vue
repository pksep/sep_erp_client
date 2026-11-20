<template>
  <div
    id="body-equipment-by-production-task"
    class="body-equipment-by-production-task body-equipment-by-production-task__export-layout"
    :data-testid
  >
    <YBaseFilter
      v-model="stateTable.typeOperationId"
      class="body-equipment-by-production-task__filter"
      data-tour-id="EquipmentTask-OperationTypeFilter"
      default-option="Все"
      no-option-text="Все"
      title="Тип операции:"
      is-posible-to-clear
      is-search
      :disabled="stateTable.isFetching"
      :options="stateTypeOperationFilter.options"
    />

    <div
      class="body-equipment-by-production-task__table-wrapper"
      :data-testid="`${dataTestid}-TableWrapper`"
    >
      <!-- Основная сводка сохраняет размер; загрузка выбранного ПЗ остаётся ниже. -->
      <div
        v-if="stateTable.isFetching"
        aria-label="Загрузка таблицы"
        class="body-equipment-by-production-task__table body-equipment-by-production-task__table_loading"
        role="status"
      >
        <YLoader />
      </div>

      <TableEquipmentByProductionTask
        v-else
        class="body-equipment-by-production-task__table"
        :data-testid="`${dataTestid}-TableWrapper-Table`"
        :is-fetch-error="stateTable.isFetchError"
        :items="stateTable.items"
        :order-type="stateTable.orderType"
        :selected-columns="selectedExcelColumns"
        @unmount-refresh="fetchEquipmentsByProductionTask"
        @unmount-select-equipment="unmountSelectEquipment"
      />

      <div class="body-equipment-by-production-task__export-actions no-print">
        <HtmlTablePrintControl
          button-size="small"
          class="body-equipment-by-production-task__button"
          data-tour-id="EquipmentTask-Print"
          print-target="#body-equipment-by-production-task"
          selection-key="components/Production/BodyEquipmentByProductionTask:print"
          right-modal
          :column-definitions="
            ProductionEquipmentSummaryExcelExportColumnDefinitions
          "
          :data-testid="`${dataTestid}-ButtonPrint`"
          :disabled="state.loader || stateTable.isFetchError"
          :print-action="handlePrint"
        />

        <TableExcelExportControl
          data-tour-id="EquipmentTask-ExcelExport"
          disabled-reason="Дождитесь загрузки таблицы"
          selection-key="components/Production/BodyEquipmentByProductionTask:excel"
          right-modal
          :column-definitions="
            ProductionEquipmentSummaryExcelExportColumnDefinitions
          "
          :create-request="createExcelExportRequest"
          :data-testid="`${dataTestid}-ExcelExport`"
          :disabled="state.loader || stateTable.isFetchError"
          @selection-change="selectedExcelColumns = $event"
        />
      </div>
    </div>

    <div
      v-if="state.loader && !stateTable.isFetching"
      class="body-user-by-production-task__wrapper"
    >
      <YLoader />
    </div>
    <template v-else>
      <div
        v-if="
          (stateTasks.items.length || stateTasks.isFetchError) && !state.loader
        "
        class="body-equipment-by-production-task__block"
        :data-testid="`${dataTestid}-Block`"
      >
        <div
          class="body-equipment-by-production-task__title"
          :data-testid="`${dataTestid}-Block-Title`"
        >
          Производственные задания по оборудованию
        </div>

        <TableTaskByEntity
          class="body-equipment-by-production-task__table"
          data-tour-id="EquipmentTask-ProductionTasks"
          :data-testid="`${dataTestid}-Block-Table`"
          :is-fetch-error="stateTasks.isFetchError"
          :items="stateTasks.items"
          @unmount-refresh="fetchTasksByEquipment"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import { ProductionEquipmentSummaryExcelExportColumnDefinitions } from '@pksep/zod-shared';
import TableEquipmentByProductionTask from '@/components/Production/TableEquipmentByProductionTask.vue';
import { IDataTestidProp } from '@/utils/types/types';
import { reactive, ref } from 'vue';
import useTableEquipmentByProductionTask from '@/components/Production/extensions/use-table-equipment-by-production-task';
import TableTaskByEntity from '@/components/Production/TableTaskByEntity.vue';
import useTableTaskByEquipment from '@/components/Production/extensions/use-table-task-by-equipment';

defineOptions({
  name: 'BodyEquipmentByProductionTask'
});

withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'BodyEquipmentByProductionTask'
});

const {
  state: stateTable,
  createExcelExportRequest,
  handlePrint,
  stateTypeOperationFilter,
  fetchTasks: fetchEquipmentsByProductionTask
} = useTableEquipmentByProductionTask({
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

const {
  fetchTasks: fetchTasksByEquipment,
  state: stateTasks,
  clearPagination
} = useTableTaskByEquipment({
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

const selectedExcelColumns = ref<Set<string>>(new Set());

const state = reactive<{
  loader: boolean;
}>({
  loader: false
});

const unmountSelectEquipment = async (id: number): Promise<void> => {
  clearPagination();
  stateTasks.responsibleEquipmentIds = [id];
  await fetchTasksByEquipment();
};
</script>

<style scoped>
.body-equipment-by-production-task,
.body-equipment-by-production-task__table-wrapper,
.body-equipment-by-production-task__block {
  display: flex;
  flex-direction: column;
}

.body-equipment-by-production-task {
  gap: 15px;
}

.body-equipment-by-production-task__table-wrapper {
  gap: 10px;
}

.body-equipment-by-production-task .body-equipment-by-production-task__switch {
  align-self: flex-start;
}

.body-equipment-by-production-task__table {
  width: 100%;
  max-height: var(--max-height-table, 400px);
}

.body-equipment-by-production-task__button {
  align-self: flex-end;
}

.body-equipment-by-production-task__block {
  gap: 15px;
}

.body-equipment-by-production-task__title {
  font-size: 18px;
}

.body-equipment-by-production-task__export-layout {
  position: relative;
  min-width: 0;
}
.body-equipment-by-production-task__table-wrapper
  > .body-equipment-by-production-task__table {
  min-height: 280px;
  height: var(--max-height-table, 400px);
}
.body-equipment-by-production-task__table_loading {
  display: grid;
  place-items: center;
}
.body-equipment-by-production-task__export-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  min-height: 32px;
}

.body-equipment-by-production-task__filter {
  --width: auto;
  align-self: flex-start;
}
</style>
