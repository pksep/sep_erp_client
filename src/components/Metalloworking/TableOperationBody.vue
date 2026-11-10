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
      <div class="order-filter-controls">
        <OrderFilter
          class="table-operation-body__order-filter"
          data-tour-id="TableOperationBody-Filter-Filtr1-1"
          :data-testid="`${props.dataTestid}-OrderFilter`"
          :selected-ids="staticOrderIds"
          :subtype-entity="[IzdType.detal]"
          :type-entity="stateOperations.orderTypeEntity"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="unmountChangeTypeOrderFilter"
        />

        <div
          class="table-operation-body__filters"
          :data-testid="`${props.dataTestid}-Filters`"
        >
          <ParentFilter
            class="table-operation-body__parent-filter"
            data-tour-id="TableOperationBody-Filter-Filtr2-2"
            multiple
            :data-testid="`${props.dataTestid}-ParentFilter`"
            :initial-ids="stateOperations.initialParentIds"
            @unmount-select="unmountChangePrantData"
          />

          <FilterType
            v-model="stateOperations.status"
            class="table-operation-body__filter-type"
            data-tour-id="TableOperationBody-Filter-Status-3"
            title="Статус:"
            show-clear-button
            :data-testid="`${props.dataTestid}-FilterType`"
            :multiply="false"
            :options="stateOperations.typeOptions"
          />
        </div>
      </div>

      <div class="table-operation-body__table-layout">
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
              data-tour-id="TableOperationBody-Button-StolbcyDlyaPechati-1"
              size="small"
              :data-testid="`${props.dataTestid}-Button-Columns`"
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
            data-tour-id="TableOperationBody-Button-EksportVExcel-2"
            disabled-reason="Дождитесь загрузки выбранной операции"
            selection-key="components/Metalloworking/TableOperationBody:excel"
            side-panel-target=".table-operation-body__table-wrapper"
            side-panel
            :column-definitions="
              MetalloworkingOperationExcelExportColumnDefinitions
            "
            :create-request="createExcelExportRequest"
            :data-testid="`${props.dataTestid}-ExcelExport`"
            :disabled="stateOperations.loader || !props.typeOperationId"
            @selection-change="handleExcelColumnSelection"
          />

          <YButton
            class="table-operation-body__button"
            data-tour-id="TableOperationBody-Button-SformirovatZayavku-3"
            size="small"
            disabled
            :data-testid="`${props.dataTestid}-Button-Request`"
          >
            Сформировать заявку
          </YButton>
        </div>

        <ShiftTransition>
          <ExportTable
            v-if="isPrintColumnSelectionOpen"
            class="table-operation-body__select-сolumn no-print"
            selection-key="components/Metalloworking/TableOperationBody:print"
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
import { printTableSafely } from '@/utils/print/print-html-safely';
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

/** Сохраняет выбор Excel независимо от временного выбора столбцов печати. */
const handleExcelColumnSelection = (columns: Set<string>): void => {
  // Печать, Excel и таблица используют единый ключ workpiece для заготовки.
  selectedTableColumns.value = new Set(
    Array.from(
      columns,
      column => column as keyof IMetalloworkingTableOperationItem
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
const unmountPrint = async (): Promise<void> => {
  await printTableSafely({
    printable: 'metalloworking-operation',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Сборка',
    style: `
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
  display: flex;
  flex-direction: column;
  gap: 15px;
  align-items: stretch;
}

.table-operation-body__table-layout {
  width: 100%;
  min-width: 0;
  display: grid;
  gap: 15px;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    'table'
    'buttons';
  align-items: start;
}

.table-operation-body__table-layout:has(.export-table) {
  grid-template-columns: minmax(0, 1fr) 312px;
  grid-template-areas:
    'table columns'
    'buttons columns';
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
</style>
