<template>
  <BasePage
    id="consumption-sclad"
    class="consumption-sclad"
    data-testid="ConsumptionSclad"
    data-tour-id="ConsumptionSclad-Main"
    @unmount-support="startThisTour"
  >
    <template #title>Расход со склада</template>

    <template #default>
      <div
        class="consumption-sclad__content"
        data-testid="ConsumptionSclad-Content"
      >
        <div
          class="consumption-sclad__filters"
          data-testid="ConsumptionSclad-Content-Filters"
        >
          <YCalendar
            class="consumption-sclad__calendar"
            data-testid="ConsumptionSclad-Content-Filters-Calendar"
            data-tour-id="ConsumptionSclad-Filter-DateRange"
            is-range
            :range
            @change="handleRange"
          />

          <FilterType
            v-model="stateTable.type"
            class="consumption-sclad__customer"
            data-testid="ConsumptionSclad-Content-Filters-Type"
            data-tour-id="ConsumptionSclad-Filter-Zakazchik-1"
            title="Заказчик:"
            show-clear-button
            :multipy="false"
            :options="stateTable.optionsType"
          />
        </div>

        <div
          class="consumption-sclad__table-wrapper"
          data-testid="ConsumptionSclad-Content-TableWrapper"
        >
          <ConsumptionScladTable
            class="consumption-sclad__table"
            data-testid="ConsumptionSclad-Content-Table"
            :is-error-fetch="stateTable.isErrorFetch"
            :is-loading="stateTable.loader"
            :is-paginating="stateTable.isPaginating"
            :orders="stateTable.items"
            :row-offset="stateTable.rowOffset"
            :search-value="stateTable.searchString"
            :selected-columns="selectedExcelColumns"
            @unmount-refresh="retryConsumptions"
            @unmount-save-waybill="unmountChangeWaybill"
            @unmount-scroll="callPagination"
            @unmount-search="unmountSearch"
          />
        </div>

        <div class="consumption-sclad__buttons">
          <HtmlTablePrintControl
            button-size="small"
            class="consumption-sclad__button"
            data-testid="ConsumptionSclad-Content-Print"
            data-tour-id="ConsumptionSclad-Button-Pechat-1"
            print-target="#consumption-sclad"
            selection-key="views/Sclad/ConsumptionSclad/ConsumptionSclad:print"
            side-panel-target=".consumption-sclad__table-wrapper"
            :column-definitions="
              WarehouseConsumptionExcelExportColumnDefinitions
            "
            :disabled="
              stateTable.loader || stateTable.isErrorFetch || isPreparingPrint
            "
            :print-action="printPage"
          />

          <TableExcelExportControl
            class="consumption-sclad__button"
            data-testid="ConsumptionSclad-ExcelExport"
            data-tour-id="ConsumptionSclad-Button-ExcelExport"
            selection-key="views/Sclad/ConsumptionSclad/ConsumptionSclad:excel"
            side-panel-target=".consumption-sclad__table-wrapper"
            side-panel
            :column-definitions="
              WarehouseConsumptionExcelExportColumnDefinitions
            "
            :create-request="createExcelExportRequest"
            :disabled="stateTable.loader || stateTable.isErrorFetch"
            @selection-change="selectedExcelColumns = $event"
          />
        </div>
      </div>
      <Teleport v-if="printRows" to="body">
        <div ref="printTable" hidden>
          <ConsumptionScladTable for-print :orders="printRows" />
        </div>
      </Teleport>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import { useTour } from '@/extensions/use-tour';
import { consumptionScladTour } from './consumption-sclad.tour';
import { ref, onMounted, onUnmounted } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import FilterType from '@/UI/Filters/FilterType.vue';
import useConsumptionScladTable from '@/components/Sclad/ConsumptionSclad/extensions/use-consumption-sclad-table';
import ConsumptionScladTable from '@/components/Sclad/ConsumptionSclad/ConsumptionScladTable.vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import { useTableWindowPrint } from '@/extensions/use-table-window-print';
import { printTableSafely } from '@/utils/print/print-html-safely';
import {
  ExpenditureTypeEnum,
  ExcelExportReportType,
  WarehouseConsumptionExcelExportColumnDefinitions,
  type CreateWarehouseConsumptionExcelExport
} from '@pksep/zod-shared';
import { getTimeForRequest } from '@/utils/date/default-date';

const selectedExcelColumns = ref<Set<string>>(new Set());

const props = defineProps<{
  q?: string;
  rangeStart?: string | null;
  rangeEnd?: string | null;
  type?: ExpenditureTypeEnum | ExpenditureTypeEnum[];
}>();

const {
  state: stateTable,
  range,
  handleRange,
  callPagination,
  fetchConsumptions,
  retryConsumptions,
  getPrintRows,
  unmountChangeWaybill,
  unmountSearch,
  resetFilters
} = useConsumptionScladTable({
  filters: {
    q: props.q,
    range: {
      start: props.rangeStart ? new Date(props.rangeStart) : null,
      end: props.rangeEnd ? new Date(props.rangeEnd) : null
    },
    type: props.type
      ? Array.isArray(props.type)
        ? props.type
        : [props.type]
      : undefined
  }
});

const { printRows, printTable, isPreparingPrint, preparePrint } =
  useTableWindowPrint(
    'consumption-sclad',
    '.consumption-sclad-table',
    getPrintRows
  );

/**
 * Печатает прежнее представление журнала расходов.
 */
const printPage = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  const printable = await preparePrint();
  if (!printable) return;

  await printTableSafely({
    columnSelection,
    printable,
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Расход со склада',
    font_size: '10pt',
    maxWidth: 100,
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.7;
        }
      }
    `
  });
};

/** Сохраняет в выгрузке поиск, заказчика и период основной таблицы. */
const createExcelExportRequest = (
  columns: string[]
): CreateWarehouseConsumptionExcelExport => {
  // Используем те же границы дат и единственного заказчика, что в запросе таблицы.
  return {
    reportType: ExcelExportReportType.warehouseConsumptionList,
    columns: columns as CreateWarehouseConsumptionExcelExport['columns'],
    filters: {
      searchString: stateTable.searchString,
      customer: stateTable.type?.[0] || null,
      dateRange: getTimeForRequest(range.value)
    }
  };
};

onMounted(fetchConsumptions);

onUnmounted(() => {
  resetFilters();
});
const { startThisTour } = useTour(
  'consumption-sclad-tour',
  consumptionScladTour
);
</script>

<style scoped>
.consumption-sclad__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.consumption-sclad__filters {
  display: flex;
  gap: 10px;
}

:deep(.consumption-sclad__calendar button button) {
  padding: 0;
  min-height: auto;
}

.consumption-sclad__table-wrapper {
  padding: 12px;
  background-color: var(--surface-overlay);
  border-radius: 10px;
}

.consumption-sclad__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 12px 3px 12px 12px;
}

.consumption-sclad__table {
  height: calc(100vh - 310px);
}

.consumption-sclad__button {
  align-self: flex-end;
}

/* Панель занимает высоту таблицы и действий, не меняя верхние фильтры. */
.consumption-sclad__content {
  position: relative;
  min-width: 0;
}

.consumption-sclad__table-wrapper,
.consumption-sclad__buttons {
  min-width: 0;
}
.consumption-sclad__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
:global(
    .consumption-sclad__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(.consumption-sclad__table-wrapper, .consumption-sclad__buttons)
  ) {
  margin-right: 322px;
  min-width: 0;
  width: auto;
}
</style>
