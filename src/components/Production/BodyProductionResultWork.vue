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
      <!-- Загрузчик занимает тот же размер, что и таблица: кнопка не смещается. -->
      <div
        v-if="state.loader"
        aria-label="Загрузка таблицы"
        class="body-production-result-work__table body-production-result-work__table_loading"
        role="status"
      >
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
        <HtmlTablePrintControl
          button-size="small"
          class="body-production-result-work__button no-print"
          data-tour-id="Results-Print"
          print-target="#body-production-result-work"
          selection-key="components/Production/BodyProductionResultWork:print"
          right-modal
          :column-definitions="
            ProductionResultSummaryExcelExportColumnDefinitions
          "
          :data-testid="`${dataTestid}-ButtonPrint`"
          :disabled="state.loader || stateTable.isFetchError"
          :print-action="handlePrint"
        />

        <TableExcelExportControl
          data-tour-id="Results-ExcelExport"
          disabled-reason="Дождитесь загрузки таблицы"
          selection-key="components/Production/BodyProductionResultWork:excel"
          right-modal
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
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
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
  handlePrint,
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

.body-production-result-work__table_loading {
  display: grid;
  place-items: center;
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
  gap: 10px;
  min-height: 32px;
}
</style>
