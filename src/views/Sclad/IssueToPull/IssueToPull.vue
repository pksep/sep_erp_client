<template>
  <BasePage
    id="issue-to-pull"
    data-testid="IssueToPull"
    data-tour-id="IssueToPull-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Склад: Задачи на отгрузку </template>
    <div
      class="issue-to-pull__export-layout"
      :class="{
        'issue-to-pull__export-layout_column-selection':
          isPrintSelectionOpen || isExcelSelectionOpen
      }"
    >
      <ShipmentsTableBlock
        ref="shipmentsTableBlockRef"
        data-testid="IssueToPull-ShipmentsTableBlock-ShippingTasks"
        :buyer-id="state.buyerId"
        :is-sclad="true"
        :is-show-kit-remnants="true"
        :is-show-plus="true"
        :range="state.range"
        :search-string="state.q"
        :selected-columns="selectedExcelColumns"
        :shipment-status="state.status"
        :warehouse-readiness-date-filter="state.warehouseReadinessDateFilter"
        @unmount-buyer-id="unmountBuyerId"
        @unmount-range="unmountRange"
        @unmount-search="unmountSearch"
        @unmount-select-shipment="unmountSelectShipment"
        @unmount-shipment-status="unmountShipmentStatus"
        @unmount-warehouse-readiness-date-filter="
          unmountWarehouseReadinessDateFilter
        "
      />
      <div
        id="action-buttons"
        class="action-btns"
        data-testid="IssueToPull-ActionsButtons"
      >
        <YButton
          data-testid="IssueToPull-Button-Ship-Complit"
          data-tour-id="IssueToPull-Button-OtkrytOtgruzki-1"
          size="small"
          type="primary"
          :disabled="!state.selectShipments?.id"
          @click="openShComplit"
        >
          Открыть отгрузки
        </YButton>

        <YButton
          v-permission-disabled="WAREHOUSE_SHIPPING_TASKS_PERMISSIONS.create"
          data-testid="IssueToPull-Button-Ship"
          data-tour-id="IssueToPull-Button-Otgruzit-2"
          size="small"
          type="primary"
          :disabled="!state.selectShipments?.id"
          @click="openShipment"
        >
          Отгрузить data-tour-id="IssueToPull-Button-Pechat-3"
        </YButton>

        <YButton
          data-testid="IssueToPull-Button-Print"
          size="small"
          type="primary"
          :disabled="
            isPrintSelectionOpen ||
            (shipmentsTableBlockRef?.isExcelExportDisabled ?? true)
          "
          @click="openPrintSelection"
        >
          <template #left-icon>
            <YIcon name="printer" :height="16" :width="16" />
          </template>
          Печать
        </YButton>

        <TableExcelExportControl
          ref="excelExportControlRef"
          data-testid="IssueToPull-ExcelExport"
          side-panel-target=".shipments-table-block__table-wrapper"
          side-panel
          :column-definitions="WarehouseShipmentExcelExportColumnDefinitions"
          :create-request="createExcelExportRequest"
          :disabled="
            isPrintSelectionOpen ||
            (shipmentsTableBlockRef?.isExcelExportDisabled ?? true)
          "
          @selection-change="selectedExcelColumns = $event"
          @selection-visibility-change="isExcelSelectionOpen = $event"
        />
      </div>
      <ExportTable
        v-if="isPrintSelectionOpen"
        class="issue-to-pull__print-column-selection no-print"
        data-testid="IssueToPull-PrintColumns"
        :check-columns="selectedPrintColumns"
        :columns="printColumns"
        :interactive-headers="false"
        :show-description="false"
        :style="{ top: `${printPanelTop}px` }"
        @unmount-cancel="closePrintSelection"
        @unmount-print="printPage"
        @unmount-select="selectPrintColumns"
      >
        <template #title>Выбор столбцов для печати</template>
      </ExportTable>
    </div>
    <Loader v-if="state.loader" data-testid="IssueToPull-Loader-Loading" />
    <ModalShComlit
      :data-testid="`IssueToPull-ShipmentDetails-ModalShComlit${state.selectShipments?.id}`"
      :open="state.showShipmentModal"
      :shipments-id="state.selectShipments?.id"
      @close="state.showShipmentModal = false"
    />
    <ModalShComplitList
      :data-testid="`IssueToPull-ShipmentDetails-ModalShComlitList${state.selectShipments?.id}`"
      :open="state.showShComplitModal"
      :shipment-id="state.selectShipments?.id"
      @close="state.showShComplitModal = false"
    />
  </BasePage>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { issueToPullTour } from './issue-to-pull.tour';
import { computed, nextTick, onBeforeUnmount, reactive, ref } from 'vue';
import ModalShComplitList from '@/components/Sclad/ModalShComplitList.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock.vue';
import {
  ModelShipments,
  statusShipment,
  WarehouseShipmentExcelExportColumnDefinitions,
  type CreateWarehouseShipmentExcelExport
} from '@pksep/zod-shared';
import ModalShComlit from '@/components/Sclad/IssueToPull/ModalShComlit.vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import type { IExportTableItems } from '@/UI/ExportTable/interface/interface';
import { printSafely } from '@/utils/print/print-html-safely';
import { createSelectedShipmentPrint } from '@/utils/print/create-selected-shipment-print';
import {
  attachColumnHeaderSelection,
  type ColumnHeaderSelection
} from '@/utils/table/attach-column-header-selection';
import useFilters from '@/extensions/filters/use-filter';
import { IRangeForDatePicker } from '@pksep/yui';
import {
  getWarehouseReadinessDateFilter,
  getWarehouseReadinessDateFilterQuery,
  WarehouseReadinessDateFilterEnum
} from '@/utils/filters/warehouse-readiness-date-filter';
import { WAREHOUSE_SHIPPING_TASKS_PERMISSIONS } from '@/utils/permissions/permission-policies';

const isPrintSelectionOpen = ref(false);
const selectedExcelColumns = ref<Set<string>>(new Set());
const selectedPrintColumns = ref<Set<string>>(new Set());
const isExcelSelectionOpen = ref(false);
const printColumns = ref<IExportTableItems<string>[]>([]);
const printPanelTop = ref(0);
let printPanelObserver: ResizeObserver | null = null;
let printHeaderSelection: ColumnHeaderSelection | null = null;
const excelExportControlRef = ref<InstanceType<
  typeof TableExcelExportControl
> | null>(null);

const props = defineProps<{
  q?: string;
  rangeStart?: string | null;
  rangeEnd?: string | null;
  buyerId?: string;
  status?: statusShipment | statusShipment[];
  warehouseReadinessDateFilter?: string | string[];
}>();

const { setQueries } = useFilters();
const initialStatus = props.status
  ? Array.isArray(props.status)
    ? props.status
    : [props.status]
  : [statusShipment.order, statusShipment.overbue];

const state = reactive({
  loader: false,
  selectShipments: null,
  showShipmentModal: false,
  showShComplitModal: false,
  q: props.q || '',
  buyerId: props.buyerId ? Number(props.buyerId) : null,
  range: {
    start: props.rangeStart ? new Date(props.rangeStart) : null,
    end: props.rangeEnd ? new Date(props.rangeEnd) : null
  },
  status: initialStatus,
  warehouseReadinessDateFilter: getWarehouseReadinessDateFilter(
    props.warehouseReadinessDateFilter
  ),
  shipmentComplit: computed(() => shipmentsTableBlockRef.value?.shipmentComplit)
});
const shipmentsTableBlockRef = ref(null);

/**
 * Сохраняет текущий набор фильтров страницы в query-параметры.
 */
const syncQueries = (): void => {
  setQueries({
    q: state.q || undefined,
    buyerId: state.buyerId ? String(state.buyerId) : undefined,
    rangeStart: state.range.start?.toISOString() || undefined,
    rangeEnd: state.range.end?.toISOString() || undefined,
    status: state.status.length ? state.status : undefined,
    warehouseReadinessDateFilter: getWarehouseReadinessDateFilterQuery(
      state.warehouseReadinessDateFilter
    )
  });
};

const unmountSelectShipment = (shipment: ModelShipments): void => {
  state.selectShipments = shipment;
};

const unmountSearch = (value: string): void => {
  state.q = value;
  syncQueries();
};

const unmountBuyerId = (value: number | null): void => {
  state.buyerId = value;
  syncQueries();
};

const unmountRange = (value: IRangeForDatePicker): void => {
  state.range = value;
  syncQueries();
};

const unmountShipmentStatus = (value: statusShipment[]): void => {
  state.status = value;
  syncQueries();
};

/**
 * Сохраняет фильтр плановой готовности склада и синхронизирует URL.
 * @param value Выбранный вариант фильтра.
 */
const unmountWarehouseReadinessDateFilter = (
  value: WarehouseReadinessDateFilterEnum
): void => {
  // Значение передаётся обратно в блок таблицы через реактивный state.
  state.warehouseReadinessDateFilter = value;
  syncQueries();
};

const updatePrintPanelPosition = (): void => {
  const layout = document.querySelector<HTMLElement>(
    '.issue-to-pull__export-layout'
  );
  const table = layout?.querySelector<HTMLElement>(
    '.shipments-table-block__table-wrapper'
  );

  if (!layout || !table) return;

  printPanelTop.value = Math.max(
    Math.round(
      table.getBoundingClientRect().top - layout.getBoundingClientRect().top
    ),
    0
  );
};

/** Opens the choices for the columns that are actually visible in this table. */
const openPrintSelection = async (): Promise<void> => {
  excelExportControlRef.value?.closeColumnSelection();

  const headers = document.querySelectorAll<HTMLElement>(
    '#tableshipments thead tr [data-excel-column]'
  );

  printColumns.value = Array.from(headers, header => ({
    field: header.dataset.excelColumn || '',
    label: header.innerText.trim()
  })).filter(column => column.field);

  if (!printColumns.value.length) return;

  selectedPrintColumns.value = new Set(
    printColumns.value.map(column => column.field || '')
  );
  isPrintSelectionOpen.value = true;

  await nextTick();

  if (!isPrintSelectionOpen.value) return;

  updatePrintPanelPosition();

  const layout = document.querySelector<HTMLElement>(
    '.issue-to-pull__export-layout'
  );
  const table = layout?.querySelector<HTMLElement>(
    '.shipments-table-block__table-wrapper'
  );

  if (!layout || !table) return;

  printHeaderSelection = attachColumnHeaderSelection({
    root: table,
    getColumns: () =>
      printColumns.value.map(column => ({
        field: column.field || '',
        label: column.label
      })),
    getSelected: () => selectedPrintColumns.value,
    onToggle: (field: string): void => {
      const nextSelection = new Set(selectedPrintColumns.value);

      if (nextSelection.has(field)) nextSelection.delete(field);
      else nextSelection.add(field);

      selectedPrintColumns.value = nextSelection;
    }
  });

  printPanelObserver = new ResizeObserver(updatePrintPanelPosition);
  printPanelObserver.observe(layout);
  printPanelObserver.observe(table);
  window.addEventListener('resize', updatePrintPanelPosition);
};

const selectPrintColumns = (columns: Set<string | number>): void => {
  selectedPrintColumns.value = new Set(Array.from(columns, String));
  printHeaderSelection?.refresh();
};

const closePrintSelection = (): void => {
  printHeaderSelection?.dispose();
  printHeaderSelection = null;
  printPanelObserver?.disconnect();
  printPanelObserver = null;
  window.removeEventListener('resize', updatePrintPanelPosition);
  isPrintSelectionOpen.value = false;
  selectedPrintColumns.value = new Set();
};

/** Prints the existing layout with only the chosen table columns. */
const printPage = async (): Promise<void> => {
  if (!selectedPrintColumns.value.size) return;

  const selectedColumns = new Set(selectedPrintColumns.value);

  closePrintSelection();
  await nextTick();

  printSafely({
    printable: createSelectedShipmentPrint(selectedColumns),
    type: 'html',
    scanStyles: false,
    targetStyles: ['*'],
    documentTitle: 'Склад: Задачи на отгрузку',
    font_size: '10pt',
    ignoreElements: ['action-buttons'],
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          max-width: 100% !important;
        }
        body {
          zoom: 0.74;
        }

        .static {
          position: static !important;
        }
      }
    `
  });
};

onBeforeUnmount(closePrintSelection);

/** Uses the filters and sorting of the current table for the Excel request. */
const createExcelExportRequest = (
  columns: string[]
): CreateWarehouseShipmentExcelExport => {
  return shipmentsTableBlockRef.value.createExcelExportRequest(
    columns as CreateWarehouseShipmentExcelExport['columns']
  );
};

const openShComplit = () => {
  state.showShComplitModal = true;
};

const openShipment = () => {
  state.showShipmentModal = true;
};
const { startThisTour } = useTour('issue-to-pull-tour', issueToPullTour);
</script>

<style scoped>
.komplect_p span {
  border-bottom: 1px solid #d3d3d3;
  border-left: 1px solid #d3d3d3;
}

.action-btns {
  display: flex;
  justify-content: end;
  gap: 10px;
  height: 40px;
  min-width: 0;
}

:deep(.action-btns__btn svg) {
  display: flex;
}

/* Панель занимает высоту таблицы и действий, не меняя верхние фильтры. */
.issue-to-pull__export-layout {
  position: relative;
  min-width: 0;
  display: grid;
  gap: 10px;
}
.issue-to-pull__export-layout > :deep(section) {
  min-width: 0;
}

:global(
    .issue-to-pull__export-layout_column-selection
      :is(.shipments_block, .action-btns)
  ) {
  margin-right: 322px;
  min-width: 0;
  width: auto;
}

.issue-to-pull__print-column-selection {
  position: absolute;
  z-index: 9;
  right: 0;
  bottom: 0;
  width: 312px;
  box-sizing: border-box;
  height: auto;
  min-height: 0;
  overflow: hidden;
  align-content: stretch;
  grid-template-rows: auto minmax(0, 1fr) auto;
}

.issue-to-pull__print-column-selection :deep(.export-table__table-wrapper) {
  height: auto;
  max-height: none;
  min-height: 0;
  overflow: hidden;
}

.issue-to-pull__print-column-selection :deep(.export-table__table) {
  height: 100%;
  min-height: 0 !important;
  --scroll-wrapper-min-height: 0px !important;
  --scroll-wrapper-height: 100% !important;
  --scroll-wrapper-max-height: 100% !important;
}

.issue-to-pull__print-column-selection
  :deep(
    :is(
        .scroll-wrapper,
        .scroll-wrapper__vertical-wrapper,
        .scroll-wrapper__horizont-wrapper
      )
  ) {
  height: 100%;
  min-height: 0;
}

.issue-to-pull__print-column-selection :deep(.scroll-wrapper__slot) {
  height: 100% !important;
  max-height: 100% !important;
  min-height: 0 !important;
  overflow-y: auto;
}
</style>
