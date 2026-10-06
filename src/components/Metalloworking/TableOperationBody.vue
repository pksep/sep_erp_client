<template>
  <div
    id="metalloworking-operation"
    class="table-operation-body"
    :data-testid="`${props.dataTestid}-TableOperationBody`"
  >
    <div
      class="table-operation-body__content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <OrderFilter
        class="table-operation-body__order-filter"
        :data-testid="`${props.dataTestid}-OrderFilter`"
        :selected-ids="staticOrderIds"
        :subtype-entity="[IzdType.detal]"
        :type-entity="stateOperations.orderTypeEntity"
        @unmount-select="unmountSelectOrderFilter"
        @unmount-type="unmountChangeTypeOrderFilter"
        data-tour-id="TableOperationBody-Filter-Filtr1-1"
      />

      <div
        class="table-operation-body__filters"
        :data-testid="`${props.dataTestid}-Filters`"
      >
        <ParentFilter
          class="table-operation-body__parent-filter"
          multiple
          :data-testid="`${props.dataTestid}-ParentFilter`"
          :initial-ids="stateOperations.initialParentIds"
          @unmount-select="unmountChangePrantData"
          data-tour-id="TableOperationBody-Filter-Filtr2-2"
        />

        <FilterType
          v-model="stateOperations.status"
          class="table-operation-body__filter-type"
          title="Статус:"
          show-clear-button
          :data-testid="`${props.dataTestid}-FilterType`"
          :multiply="false"
          :options="stateOperations.typeOptions"
          data-tour-id="TableOperationBody-Filter-Status-3"
        />
      </div>

      <div
        class="table-operation-body__table-wrapper"
        :data-testid="`${props.dataTestid}-TableWrapper`"
      >
        <TableOperation
          class="table-operation-body__table"
          :data-testid="`${props.dataTestid}-TableOperation`"
          :is-error-fetch="stateOperations.isErrorFetch"
          :is-loading="stateOperations.loader"
          :is-paginating="stateOperations.isPaginating"
          :items="stateOperations.items"
          :search-value="stateOperations.searchString"
          :selected-columns="activeSelectedColumns"
          @unmount-refresh="unmountRefresh"
          @unmount-scroll="callPagination"
          @unmount-search="unmountSearch"
          @unmount-sort="unmountChangeSortTh"
        />
      </div>

      <div
        class="table-operation-body__buttons no-print"
        :data-testid="`${props.dataTestid}-Buttons`"
      >
        <YTooltip
          class="table-operation-body__tooltip"
          hint="Сначала закончите настройку столбцов"
          position="top-center"
          :data-testid="`${props.dataTestid}-Tooltip`"
          :is-can-show="isPrintColumnSelectionOpen"
        >
          <YButton
            class="table-operation-body__button"
            size="small"
            :data-testid="`${props.dataTestid}-Button-Columns`"
            data-tour-id="TableOperationBody-Button-StolbcyDlyaPechati-1"
            :disabled="isPrintColumnSelectionOpen"
            @click="handleClickShowColumnsSelect"
          >
            <template #left-icon>
              <YIcon
                class="table-operation-body__icon"
                height="16"
                name="printer"
                width="16"
                :data-testid="`${props.dataTestid}-Icon-Printer`"
              />
            </template>

            <template #default>Столбцы для печати</template>
          </YButton>
        </YTooltip>

        <TableExcelExportControl
          class="table-operation-body__button"
          disabled-reason="Дождитесь загрузки выбранной операции"
          side-panel-target=".table-operation-body__table-wrapper"
          side-panel
          :column-definitions="
            MetalloworkingOperationExcelExportColumnDefinitions
          "
          :create-request="createExcelExportRequest"
          :data-testid="`${props.dataTestid}-ExcelExport`"
          data-tour-id="TableOperationBody-Button-EksportVExcel-2"
          :disabled="stateOperations.loader || !props.typeOperationId"
          @selection-change="handleExcelColumnSelection"
        />

        <YButton
          class="table-operation-body__button"
          size="small"
          disabled
          :data-testid="`${props.dataTestid}-Button-Request`"
          data-tour-id="TableOperationBody-Button-SformirovatZayavku-3"
        >
          Сформировать заявку
        </YButton>
      </div>

      <ShiftTransition>
        <ExportTable
          v-if="isPrintColumnSelectionOpen"
          class="table-operation-body__select-сolumn no-print"
          translation-prefix="operation"
          :columns="printColumnOptions"
          :data-testid="`${props.dataTestid}-ExportTable`"
          @unmount-cancel="unmountCloseSelectColumn"
          @unmount-print="unmountPrint"
          @unmount-select="unmountSelectColumns"
        />
      </ShiftTransition>
    </div>
  </div>
</template>

<script setup lang="ts">
import useMetalloworkingTableOperation from '@/components/Metalloworking/extensions/use-metalloworking-table-operation';
import {
  IMetalloworkingTableOperationBodyProps,
  IMetalloworkingTableOperationItem
} from '@/components/Metalloworking/interfaces/interfaces';
import TableOperation from '@/components/Metalloworking/TableOperation.vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import { IExportTableItems } from '@/UI/ExportTable/interface/interface';
import FilterType from '@/UI/Filters/FilterType.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import {
  CreateMetalloworkingOperationExcelExportDtoZodType,
  ExcelExportReportType,
  IzdType,
  MetalloworkingOperationExcelExportColumn,
  MetalloworkingOperationExcelExportColumnDefinitions
} from '@pksep/zod-shared';
import { printSafely } from '@/utils/print/print-html-safely';
import { computed, onMounted, ref, watch } from 'vue';

defineOptions({
  name: 'TableOperationBody'
});

const props = defineProps<IMetalloworkingTableOperationBodyProps>();
const selectedTableColumns = ref<Set<keyof IMetalloworkingTableOperationItem>>(
  new Set()
);
const selectedPrintColumns = ref<Set<keyof IMetalloworkingTableOperationItem>>(
  new Set()
);
const isPrintColumnSelectionOpen = ref(false);
const activeSelectedColumns = computed(() =>
  isPrintColumnSelectionOpen.value
    ? selectedPrintColumns.value
    : selectedTableColumns.value
);
const printColumnOptions: IExportTableItems<
  keyof IMetalloworkingTableOperationItem
>[] = [
  { label: '№', field: 'number' },
  { label: 'Изображение', field: 'image' },
  { label: 'Обозначение', field: 'designation' },
  { label: 'Наименование', field: 'name' },
  { label: 'Кол-во, шт', field: 'count' },
  { label: 'Заказано по ПЗ', field: 'orderedByProduction' },
  {
    label: 'Готовность к комплектации',
    field: 'childrenCalculateNeedsTime'
  },
  { label: 'Требуемое время готовности', field: 'calculatedCreateTime' },
  { label: 'Расчётная дата изготовления', field: 'calculateNeedsTime' },
  { label: 'Дата плановой отгрузки', field: 'dateShipment' },
  { label: 'Параметры заготовки', field: 'parametrs' },
  { label: 'Заготовка', field: 'workpiece' },
  { label: 'Предыдущая операция', field: 'prevOperation' },
  { label: 'Статус', field: 'status' },
  { label: 'Сделано, шт', field: 'complited' },
  { label: 'Осталось, шт', field: 'remaining' },
  { label: 'Норма времени', field: 'standartTime' },
  { label: 'Дата исполнения', field: 'dataExecution' },
  { label: 'Исполнитель', field: 'executer' },
  { label: 'Отработано, н.ч.', field: 'worked' },
  { label: 'Следущая операция', field: 'nextOperation' }
];

const {
  fetchOperations,
  getExcelExportFilters,
  state: stateOperations,
  staticOrderIds,
  clearPagination,
  callPagination,
  unmountChangePrantData,
  unmountChangeTypeOrderFilter,
  unmountSelectOrderFilter,
  unmountChangeSortTh,
  unmountSearch,
  setPath
} = useMetalloworkingTableOperation(() => props.typeOperationId, {
  decorators: {
    fetch: calle => {
      return async () => {
        return await calle();
      };
    }
  },
  filters: {
    q: props.q,
    status: props.status,
    parentIds: props.parentIds,
    ordersIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    orderType: props.orderType as any
  }
});

/** Создаёт запрос отчёта с текущими фильтрами и выбранным порядком столбцов. */
const createExcelExportRequest = (
  columns: string[]
): CreateMetalloworkingOperationExcelExportDtoZodType => ({
  reportType: ExcelExportReportType.metalloworkingOperationList,
  columns: columns as MetalloworkingOperationExcelExportColumn[],
  filters: getExcelExportFilters()
});

const handleExcelColumnSelection = (columns: Set<string>): void => {
  selectedTableColumns.value = new Set(
    Array.from(columns, column =>
      column === 'workpiece'
        ? 'material'
        : (column as keyof IMetalloworkingTableOperationItem)
    )
  );
};

/** Открывает прежний выбор столбцов для печати. */
const handleClickShowColumnsSelect = (): void => {
  isPrintColumnSelectionOpen.value = true;
};

/** Закрывает выбор столбцов для печати и возвращает отображение Excel-выбора. */
const unmountCloseSelectColumn = (): void => {
  isPrintColumnSelectionOpen.value = false;
  selectedPrintColumns.value = new Set();
};

/** Сохраняет выбранные пользователем столбцы печатной формы. */
const unmountSelectColumns = (
  columns: Set<keyof IMetalloworkingTableOperationItem>
): void => {
  selectedPrintColumns.value = columns;
};

/** Печатает таблицу операций металлообработки в прежнем формате. */
const unmountPrint = (): void => {
  const styles = Array.from(
    document.querySelectorAll('link[rel="stylesheet"], style')
  )
    .map(node => node.outerHTML)
    .join('\n');

  printSafely({
    printable: 'metalloworking-operation',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Сборка',
    style: `
      ${styles}

      @page {
        size: A4 landscape !important;
        margin: 10mm;
      }

      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          position: static !important;
        }
        body {
          zoom: 0.65;
        }
        body .link {
          text-decoration: none !important;
        }
        .no-print {
          display: none !important;
        }
      }
    `
  });
};

watch(
  () => props.typeOperationId,
  () => {
    init();
  }
);

const init = async (): Promise<void> => {
  // Сбрасываем страницу, сохраняя текущие строки до успешного ответа.
  clearPagination(true);
  stateOperations.loader = true;
  if (props.typeOperationId) await fetchOperations();
};

/**
 * Повторно загружает операции металлообработки после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton до завершения повторного запроса.
  stateOperations.loader = true;

  // Повторяем запрос с текущими фильтрами, сортировкой и страницей.
  await fetchOperations();
};

onMounted(async () => {
  init();
});

watch(
  () => stateOperations.status,
  () => {
    setPath();
  }
);
</script>

<style scoped>
.table-operation-body {
  display: grid;
  gap: 15px;
}
.table-operation-body__content {
  position: relative;
  display: grid;
  gap: 15px 10px;
  grid-template-columns: 400px minmax(100px, 1fr) auto;
  grid-template-rows: minmax(44px, auto) auto;
  grid-template-areas:
    'order filter filter'
    'table table table'
    'buttons buttons buttons';

  align-items: start;
}

.table-operation-body__content:has(.order-filter_open) {
  grid-template-areas:
    'order filter filter'
    'order table table'
    'order buttons buttons';
}

.table-operation-body__content:has(.export-table) {
  grid-template-areas:
    'order filter columns'
    'table table columns'
    'buttons buttons columns';
}

.table-operation-body__content:has(
    .order-filter_open
  ).table-operation-body__content:has(.export-table) {
  grid-template-areas:
    'order filter columns'
    'order table columns'
    'order buttons columns';
}

:global(
    .table-operation-body__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
  ) {
  overflow-x: hidden;
}

:global(
    .table-operation-body__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(.table-operation-body__table-wrapper, .table-operation-body__buttons)
  ) {
  margin-right: 322px;
}

.table-operation-body__order-filter {
  padding: 9px 0;
  --order-filter-table-height: var(
    --operation-order-filter-table-height,
    calc(100vh - 333px)
  );
  grid-area: order;
}

.table-operation-body__filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  grid-area: filter;
}

.table-operation-body__table-wrapper {
  height: calc(100vh - 280px);
  padding: 10px;
  border-radius: 5px;
  background-color: var(--surface-overlay);
  grid-area: table;
  scrollbar-width: none;
}

.table-operation-body__table-wrapper::-webkit-scrollbar {
  display: none;
}

.table-operation-body__table {
  height: calc(100vh - 310px);
}

.table-operation-body__select-сolumn {
  --export-table-offset: 365px;
  max-width: 312px;
  grid-area: columns;
}

.table-operation-body__buttons {
  grid-area: buttons;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

:deep(.parent-filter) {
  --width: 400px;
}

@media screen and (width < 1280px) {
  .table-operation-body__content {
    grid-template-areas:
      'order order order'
      'filter filter filter'
      'table table table'
      'buttons buttons buttons';
  }
  .table-operation-body__content:has(.order-filter_open) {
    grid-template-areas:
      'order order order'
      'order filter filter'
      'order table table'
      'order buttons buttons';
  }

  .table-operation-body__content:has(.export-table) {
    grid-template-areas:
      'order order columns'
      'filter filter columns'
      'table table columns'
      'buttons buttons columns';
  }
}
</style>
