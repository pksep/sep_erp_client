<template>
  <div
    id="body-production-result-work"
    class="body-production-result-work body-production-result-work__export-layout"
    :data-testid
  >
    <YCalendar
      class="body-production-result-work__calendar"
      data-tour-id="Results-Calendar"
      is-range
      :data-testid="`${dataTestid}-Calendar`"
      :range
      @change="handleChange"
    />

    <YSwitch
      class="body-production-result-work__switch"
      data-tour-id="Results-Switch"
      theme="contrast"
      :data-testid="`${dataTestid}-TableWrapper-Switch`"
      :items="switchTypes"
      @change="unmountSwitch"
    />

    <div
      class="body-production-result-work__table-wrapper"
      :data-test="`${dataTestid}-TableWrapper`"
    >
      <div v-if="state.loader" class="body-production-result-work__wrapper">
        <YLoader />
      </div>

      <TableProductionResultWork
        v-else
        class="body-production-result-work__table"
        :data-testid="`${dataTestid}-TableWrapper-Table`"
        :is-fetch-error="stateTable.isFetchError"
        :items="stateTable.items"
        :range
        :selected-columns="selectedExcelColumns"
        @unmount-refresh="fetchResultWorks"
      />

      <div class="body-production-result-work__export-actions no-print">
        <TableExcelExportControl
          data-tour-id="Results-ExcelExport"
          disabled-reason="Дождитесь загрузки таблицы"
          side-panel-fallback-target=".body-production-result-work__table"
          side-panel-target=".body-production-result-work__calendar, .body-production-result-work__switch"
          side-panel
          :column-definitions="
            ProductionResultSummaryExcelExportColumnDefinitions
          "
          :create-request="createExcelExportRequest"
          :data-testid="`${dataTestid}-ExcelExport`"
          :disabled="state.loader || stateTable.isFetchError"
          @selection-change="selectedExcelColumns = $event"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import { ProductionResultSummaryExcelExportColumnDefinitions } from '@pksep/zod-shared';
import useTableProductionResultWork from '@/components/Production/extensions/use-table-production-result-work';
import TableProductionResultWork from '@/components/Production/TableProductionResultWork.vue';
import { IDataTestidProp } from '@/utils/types/types';
import { reactive, ref } from 'vue';

defineOptions({
  name: 'BodyProductionResultWork'
});

withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'BodyProductionResultWork'
});

const {
  unmountSwitch,
  switchTypes,
  range,
  handleChange,
  createExcelExportRequest,
  state: stateTable,
  fetchTasks: fetchResultWorks
} = useTableProductionResultWork({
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
</script>

<style scoped>
.body-production-result-work,
.body-production-result-work__table-wrapper {
  display: flex;
  flex-direction: column;
}

.body-production-result-work {
  gap: 15px;
}

:deep(.body-production-result-work__calendar button button) {
  padding: 0;
  min-height: auto;
}

.body-production-result-work__table-wrapper {
  gap: 10px;
}

.body-production-result-work .body-production-result-work__switch {
  align-self: flex-start;
  width: fit-content;
  max-width: 100%;
}

.body-production-result-work__table {
  min-height: 280px;
  height: max(280px, calc(100vh - 552px));
  max-height: max(280px, calc(100vh - 552px));
}

.body-production-result-work__button {
  align-self: flex-end;
}

.body-production-result-work__export-layout {
  position: relative;
  min-width: 0;
}
.body-production-result-work__export-actions {
  display: flex;
  justify-content: flex-end;
  min-height: 32px;
}
.body-production-result-work__export-layout:has(
    .table-excel-export-control__column-selection_side-panel
  )
  :is(
    .body-production-result-work__table,
    .body-production-result-work__export-actions
  ) {
  width: calc(100% - var(--production-excel-panel-space, 322px));
  margin-right: var(--production-excel-panel-space, 322px);
}
</style>
