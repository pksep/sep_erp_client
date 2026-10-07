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
        <template #title>Выбор столбцов</template>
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
import { printElementInPage } from '@/utils/print/print-element-in-page';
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
import { useNotificationsStore } from '@/stores/notifications';

const PRINT_PREPARATION_NOTIFICATION_ID = -538;
const PRINT_COLUMNS_STORAGE_KEY = 'issue-to-pull-print-columns';

const isPrintSelectionOpen = ref(false);
const selectedExcelColumns = ref<Set<string>>(new Set());
const selectedPrintColumns = ref<Set<string>>(new Set());
const isExcelSelectionOpen = ref(false);
const printColumns = ref<IExportTableItems<string>[]>([]);
const printPanelTop = ref(0);
const notificationsStore = useNotificationsStore();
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

/** Возвращает доступные для печати столбцы в порядке таблицы. */
const getAvailablePrintColumnFields = (): string[] =>
  printColumns.value.flatMap(column =>
    column.field ? [String(column.field)] : []
  );

/** Восстанавливает сохранённый выбор и отбрасывает исчезнувшие столбцы. */
const readStoredPrintColumns = (availableColumns: string[]): Set<string> => {
  const defaultSelection = new Set(availableColumns);

  if (typeof window === 'undefined') return defaultSelection;

  try {
    const rawValue = window.localStorage.getItem(PRINT_COLUMNS_STORAGE_KEY);

    if (rawValue === null) return defaultSelection;

    const parsedValue: unknown = JSON.parse(rawValue);

    if (!Array.isArray(parsedValue)) return defaultSelection;

    const availableColumnSet = new Set(availableColumns);
    const storedColumns = parsedValue.filter(
      (column): column is string =>
        typeof column === 'string' && availableColumnSet.has(column)
    );

    if (parsedValue.length > 0 && storedColumns.length === 0) {
      return defaultSelection;
    }

    return new Set(storedColumns);
  } catch {
    return defaultSelection;
  }
};

/** Сохраняет выбранные столбцы в браузере в порядке текущей таблицы. */
const savePrintColumns = (selectedColumns: ReadonlySet<string>): void => {
  if (typeof window === 'undefined') return;

  const storedColumns = getAvailablePrintColumnFields().filter(column =>
    selectedColumns.has(column)
  );

  try {
    window.localStorage.setItem(
      PRINT_COLUMNS_STORAGE_KEY,
      JSON.stringify(storedColumns)
    );
  } catch {
    // Ошибка localStorage не должна мешать открытию панели и печати.
  }
};

/** Открывает видимые столбцы в том же порядке и с теми же названиями, что и Excel. */
const openPrintSelection = async (): Promise<void> => {
  excelExportControlRef.value?.closeColumnSelection();

  const headers = document.querySelectorAll<HTMLElement>(
    '#tableshipments thead tr [data-excel-column]'
  );

  const availableFields = new Set(
    Array.from(headers, header => header.dataset.excelColumn)
  );

  printColumns.value = Object.entries(
    WarehouseShipmentExcelExportColumnDefinitions
  )
    .filter(([field]) => availableFields.has(field))
    .map(([field, definition]) => ({ field, label: definition.header }));

  if (!printColumns.value.length) return;

  selectedPrintColumns.value = readStoredPrintColumns(
    getAvailablePrintColumnFields()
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
      savePrintColumns(nextSelection);
    }
  });

  printPanelObserver = new ResizeObserver(updatePrintPanelPosition);
  printPanelObserver.observe(layout);
  printPanelObserver.observe(table);
  window.addEventListener('resize', updatePrintPanelPosition);
};

const selectPrintColumns = (columns: Set<string | number>): void => {
  selectedPrintColumns.value = new Set(Array.from(columns, String));
  savePrintColumns(selectedPrintColumns.value);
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

/** Показывает уведомление до начала синхронной подготовки печатной версии. */
const showPrintPreparationNotification = async (): Promise<void> => {
  notificationsStore.addUserActionNotified({
    id: PRINT_PREPARATION_NOTIFICATION_ID,
    title: 'Печать',
    message: 'Подготавливаем печать…',
    type: 'i'
  });

  await nextTick();
  await new Promise<void>(resolve => {
    requestAnimationFrame(() => window.setTimeout(resolve));
  });
};

/** Убирает уведомление после завершения подготовки печатной версии. */
const hidePrintPreparationNotification = (): void => {
  notificationsStore.removeUserActionNotified(
    PRINT_PREPARATION_NOTIFICATION_ID
  );
};

/** Объясняет ограничение среды, если системный диалог печати недоступен. */
const showPrintUnavailableNotification = (): void => {
  notificationsStore.addUserActionNotified({
    id: PRINT_PREPARATION_NOTIFICATION_ID,
    title: 'Печать недоступна',
    message:
      'Этот встроенный браузер не поддерживает системную печать. Откройте страницу в Chrome или Edge.',
    type: 'e'
  });
};

/** Prints the existing layout with only the chosen table columns. */
const printPage = async (): Promise<void> => {
  if (!selectedPrintColumns.value.size) return;

  const selectedColumns = new Set(selectedPrintColumns.value);

  closePrintSelection();
  await showPrintPreparationNotification();

  printElementInPage({
    printable: createSelectedShipmentPrint(selectedColumns),
    documentTitle: 'Склад: Задачи на отгрузку',
    onLoadingEnd: hidePrintPreparationNotification,
    onUnsupported: showPrintUnavailableNotification,
    style: `
      @media print {
        @page {
          size: landscape;
          margin: 8mm;
        }

        body {
          margin: 0;
          color: #1f2937;
          font-family: Inter, Arial, sans-serif;
          font-size: 8pt;
        }

        .shipment-print {
          width: 100%;
        }

        .shipment-print--compact {
          font-size: 6.5pt;
        }

        .shipment-print--dense {
          font-size: 5.5pt;
        }

        .shipment-print__title {
          margin: 0 0 8px;
          font-size: 14pt;
        }

        .shipment-print--compact .shipment-print__title {
          margin-bottom: 5px;
          font-size: 11pt;
        }

        .shipment-print--dense .shipment-print__title {
          margin-bottom: 4px;
          font-size: 10pt;
        }

        .shipment-print__table {
          width: 100%;
          max-width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
        }

        .shipment-print__table * {
          box-sizing: border-box !important;
          min-width: 0 !important;
        }

        .shipment-print__table thead {
          display: table-header-group;
        }

        .shipment-print__table tr {
          break-inside: avoid;
        }

        .shipment-print__table th,
        .shipment-print__table td {
          position: static !important;
          left: auto !important;
          right: auto !important;
          width: auto !important;
          min-width: 0 !important;
          max-width: none !important;
          height: auto !important;
          padding: 3px 4px;
          border: 1px solid #d8dee8;
          overflow: visible !important;
          vertical-align: top;
          white-space: normal !important;
          word-break: break-word;
          overflow-wrap: anywhere;
        }

        .shipment-print--compact :is(th, td) {
          padding: 2px;
        }

        .shipment-print--dense :is(th, td) {
          padding: 1px;
        }

        .shipment-print__table a {
          color: inherit;
          text-decoration: none;
        }

        .shipment-print__table th {
          background: #f2f4f7;
          font-weight: 600;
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
