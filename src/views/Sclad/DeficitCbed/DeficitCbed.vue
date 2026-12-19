<template>
  <BasePage
    class="deficit-cbed"
    data-testid="DeficitCbed"
    data-tour-id="DeficitCbed"
    @unmount-support="startThisTour"
  >
    <template #title>
      {{ $tt('sclad.assemblies') }}
    </template>
    <template #default>
      <div
        class="deficit-cbed__with-filters"
        data-testid="DeficitCbed-Filters-Wrapper"
      >
        <div class="order-filter-controls">
          <OrderFilter
            :key="state.filterResetKey"
            class="deficit-cbed__order-filter"
            data-testid="DeficitCbed-Filters-OrderFilter"
            data-tour-id="DeficitCbed-Filters-OrderFilter"
            :selected-ids="state.filterResetKey ? [] : staticOrderIds"
            :subtype-entity="[IzdType.cbed]"
            :type-entity="stateTable.typeEntity"
            @unmount-select="unmountSelectOrderFilter"
            @unmount-type="unmountChangeTypeOrderFilter"
          />
          <div class="deficit-cbed__filters" data-testid="DeficitCbed-Filters">
            <YFilterTag
              data-testid="DeficitCbed-Filters-Status"
              data-tour-id="DeficitCbed-Filters-Status"
              title="Статус: "
              :multiply="false"
              :options="stateTable.optionsWorking"
              :selected-values="[stateTable.statusWorking]"
              @change="unmountChangeStatusWorking"
            />

            <Chip
              class="deficit-cbed__warehouse-readiness"
              data-testid="DeficitCbed-Filters-WarehouseReadinessDate"
              name="warehouseReadinessDateFilter"
              :model-value="
                stateTable.warehouseReadinessDateFilter ===
                WarehouseReadinessDateFilterEnum.requiredDateMismatch
              "
              :value="true"
              @update:model-value="unmountWarehouseReadinessDateFilter"
            >
              Несоответствие требуемой дате
            </Chip>

            <Chip
              v-model="stateTable.isDiscontinued"
              class="deficit-cbed__filter-discontinued"
              data-testid="DeficitCbed-Filters-Discontinued"
              data-tour-id="DeficitCbed-Filters-Discontinued"
              name="isDiscontinued"
              :value="true"
            >
              Снято с производства
            </Chip>

            <YButton
              class="deficit-cbed__reset-button"
              data-testid="DeficitCbed-Filters-ResetButton"
              size="small"
              pill
              :disabled="isResetFiltersDisabled"
              @click="handleResetFilters"
            >
              Сбросить
            </YButton>
          </div>
        </div>
        <section
          class="deficit-cbed__section"
          data-testid="DeficitCbed-Section"
        >
          <DeficitCbedTable
            :key="state.filterResetKey"
            ref="deficitTable"
            class="deficit-cbed__table"
            data-testid="DeficitCbed-Section-Table"
            data-tour-id="DeficitCbed-Section-Table"
            :is-error-fetch="stateTable.isErrorFetch"
            :is-loading="stateTable.loader"
            :is-paginating="stateTable.isPaginating"
            :items="stateTable.items"
            :search-value="stateTable.searchValue"
            :selected-columns="selectedExcelColumns"
            @unmount-change-stock-order-item="unmountChangeStockOrderItem"
            @unmount-delete-stock-order="unmountDeleteStockOrder"
            @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
            @unmount-paginate="unmountPaginate"
            @unmount-refresh="unmountRefresh"
            @unmount-scroll="callPagination"
            @unmount-search="unmountSearch"
            @unmount-select="unmountSelectCbeds"
            @unmount-sort="unmountChangeSortTh"
          />
        </section>

        <div class="deficit-cbed__footer">
          <TableExcelExportControl
            data-testid="DeficitCbed-ExcelExport"
            data-tour-id="DeficitCbed-ExcelExport"
            disabled-reason="Дождитесь загрузки таблицы"
            selection-key="views/Sclad/DeficitCbed/DeficitCbed:excel"
            side-panel-target=".deficit-cbed__section"
            side-panel
            :column-definitions="CbedDeficitExcelExportColumnDefinitions"
            :create-request="createCbedDeficitExcelExportRequest"
            :disabled="stateTable.loader"
            @selection-change="handleExcelColumnSelection"
          />

          <YButton
            v-permission-disabled="WAREHOUSE_CBED_DEFICIT_PERMISSIONS.update"
            class="deficit-cbed__start-button"
            data-testid="DeficitCbed-StartButton"
            data-tour-id="DeficitCbed-StartButton"
            size="small"
            :disabled="isDisabledPutIntoProductin"
            @click="handlePutIntoProduction"
          >
            Запустить в производство
          </YButton>
        </div>
      </div>

      <ModalStartProduction
        :action-permission="WAREHOUSE_CBED_DEFICIT_PERMISSIONS.update"
        :data-testid="`DeficitCbed-StartProductionModal`"
        :open="state.isShowStartModal"
        :parametrs="state.parametrs"
        @unmount-close="unmountCloseModal"
        @unmount-save="unmountStartProduction"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import {
  CbedDeficitExcelExportColumn,
  CbedDeficitExcelExportColumnDefinitions,
  CreateCbedDeficitExcelExportDtoZodType,
  ExcelExportReportType,
  IzdType,
  ProductionPlanSortField,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  useTemplateRef
} from 'vue';

import BasePage from '@/components/BasePage/BasePage.vue';
import { useCbedStore } from '@/stores/cbed';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import DeficitCbedTable from '@/components/Sclad/DeficitCbed/DeficitCbedTable.vue';
import useDeficitCbedTable from '@/components/Sclad/DeficitCbed/extension/use-deficit-cbed-table';
import {
  IDeficitCbedRouteProps,
  IDeficitCbedTableItem
} from '@/components/Sclad/DeficitCbed/interface/interface';
import { useTour } from '@/extensions/use-tour';
import { deficitСbedTour } from './deficit-cbed.tour';
import Chip from '@/UI/Chips/Chip.vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  getWarehouseReadinessDateFilterByActiveState,
  WarehouseReadinessDateFilterEnum
} from '@/utils/filters/warehouse-readiness-date-filter';
import { isEqual } from 'lodash';
import { WAREHOUSE_CBED_DEFICIT_PERMISSIONS } from '@/utils/permissions/permission-policies';

const ModalStartProduction = defineAsyncComponent(
  () => import('@/components/Sclad/ModalStartProduction.vue')
);

const cbedStore = useCbedStore();
const { startThisTour } = useTour('deficit-cbed-tour', deficitСbedTour);

const props = defineProps<IDeficitCbedRouteProps>();
const selectedExcelColumns = ref<Set<string>>(new Set());

const {
  fetchCbedDeficit,
  state: stateTable,
  staticOrderIds,
  unmountSearch,
  unmountPaginate,
  callPagination,
  changeMyQuantity,
  clearPagination,
  resetFilters,
  getExcelExportFilters,
  unmountChangeStockOrderItem,
  unmountDeleteStockOrder,
  unmountDeleteStockOrderItem,
  unmountChangeStatusWorking,
  unmountChangeSortTh,
  unmountChangeTypeOrderFilter,
  unmountSelectOrderFilter
} = useDeficitCbedTable({
  filters: {
    searchValue: props.q,
    statusWorking: props.statusWorking,
    ordersIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    orderType: props.orderType,
    isDiscontinued: props.isDiscontinued,
    warehouseReadinessDateFilter: props.warehouseReadinessDateFilter
  }
});

const createCbedDeficitExcelExportRequest = (
  columns: string[]
): CreateCbedDeficitExcelExportDtoZodType => ({
  reportType: ExcelExportReportType.cbedDeficitList,
  columns: columns as CbedDeficitExcelExportColumn[],
  filters: getExcelExportFilters()
});

const handleExcelColumnSelection = (columns: Set<string>): void => {
  selectedExcelColumns.value = columns;
};

const state = reactive<{
  parametrs: {
    izd: any;
    type: IzdType;
  };
  selectedCbeds: IDeficitCbedTableItem[];
  isShowStartModal: boolean;
  filterResetKey: number;
}>({
  parametrs: {
    izd: [],
    type: IzdType.cbed
  },
  selectedCbeds: [],
  isShowStartModal: false,
  filterResetKey: 0
});

const deficitTable = useTemplateRef('deficitTable');

const isDisabledPutIntoProductin = computed(
  () => state.selectedCbeds.length === 0
);

/**
 * Определяет, находится ли страница в исходном состоянии фильтров.
 */
const isResetFiltersDisabled = computed(() => {
  // Формируем исходную сортировку для сравнения.
  const defaultSort = [
    {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.warehouseReadinessDate
    }
  ];

  // Кнопка недоступна только при полностью исходном состоянии фильтров.
  return (
    !stateTable.shipmentsIds.length &&
    !stateTable.stockIds.length &&
    !stateTable.searchValue &&
    stateTable.statusWorking === statusWorkingsDeficit.all &&
    !stateTable.isDiscontinued &&
    stateTable.warehouseReadinessDateFilter ===
      WarehouseReadinessDateFilterEnum.all &&
    isEqual(stateTable.sortedThColumns, defaultSort)
  );
});

/**
 * Переключает фильтр несоответствия требуемой складской дате.
 * @param isActive Новое состояние Chip.
 */
const unmountWarehouseReadinessDateFilter = (isActive: boolean): void => {
  // Преобразуем состояние Chip в значение фильтра API и URL.
  stateTable.warehouseReadinessDateFilter =
    getWarehouseReadinessDateFilterByActiveState(isActive);
};

/**
 * Сбрасывает фильтры и внутреннее состояние таблицы и фильтра заказов.
 */
const handleResetFilters = async (): Promise<void> => {
  // Перемонтируем составные компоненты для очистки поиска, сортировки и выбора.
  state.filterResetKey += 1;
  // Очищаем локальный выбор сборочных единиц.
  state.selectedCbeds = [];
  // Запускаем единый сброс состояния, URL и данных таблицы.
  await resetFilters();
};

const unmountCloseModal = (): void => {
  state.isShowStartModal = false;
};

const unmountSelectCbeds = (cbeds: IDeficitCbedTableItem[]): void => {
  state.selectedCbeds = cbeds;
};

/**
 * Повторно загружает текущую страницу дефицита сборочных единиц после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton до завершения повторного запроса.
  stateTable.loader = true;

  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.
  await fetchCbedDeficit();
};

const clearData = (): void => {
  cbedStore.clearAllDeficits();
};

const unmountStartProduction = (data: IDeficitCbedTableItem[]) => {
  if (!data?.length) return;

  data.forEach(item => {
    changeMyQuantity(item.id, Number(item.myQuantity));
  });

  /**
   * Если элементы были запущены в производство, то сбрасываем выбор старых элементов
   */
  if (deficitTable.value) {
    deficitTable.value.resetSelectedItems();
  }
};

const handlePutIntoProduction = (): void => {
  if (!state.selectedCbeds)
    return showMessage('', 'Для начала выберите сборку', 'w');

  state.parametrs = {
    izd: state.selectedCbeds,
    type: IzdType.cbed
  };

  state.isShowStartModal = true;
};

onMounted(async () => {
  clearPagination();
  stateTable.loader = true;
  fetchCbedDeficit();
});

onBeforeUnmount(() => {
  clearData();
});
</script>
<style scoped>
.table_block {
  display: flex;
  gap: 4px;
}

.deficit-cbed {
  display: grid;
  gap: 10px;
  width: 100%;
}

.deficit-cbed__footer {
  grid-area: footer;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.deficit-cbed__with-filters {
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

:global(
    .deficit-cbed__with-filters:has(
        .table-excel-export-control__column-selection_side-panel
      )
  ) {
  overflow-x: hidden;
}

:global(
    .deficit-cbed__with-filters:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(.deficit-cbed__section, .deficit-cbed__footer)
  ) {
  margin-right: 322px;
}

.deficit-cbed__filters {
  display: flex;
  grid-column: filters;
  align-items: center;
  flex-wrap: wrap;
  justify-content: start;
  gap: 10px;
}

.deficit-cbed__filter-discontinued {
  align-self: center;
}

.deficit-cbed__warehouse-readiness,
.deficit-cbed__reset-button {
  align-self: center;
  flex-shrink: 0;
}

.deficit-cbed__section {
  padding: 10px;
  background: var(--surface-overlay);
  border-radius: 10px;
  overflow-x: hidden;
  grid-area: table;
  min-width: 0;
  border: 0.5px solid var(--border-table);
}

.deficit-cbed__table {
  --table-background: var(--surface-overlay);
  color: var(--text-primary);
  width: 100%;
  height: calc(100vh - 305px);
  background: var(--table-background);
}

.deficit-cbed__table th {
  padding: 7.5px;
  word-wrap: break-word;
  line-height: inherit;
  overflow: visible;
}

.deficit-cbed__table td.td-popover {
  overflow: visible;

  & :deep(.popover-yui-kit__wrapper) {
    height: 100%;
    color: var(--text-light-color);

    &:hover,
    &.active-yui-kit {
      color: var(--border-hover);
    }
  }
}

.deficit-cbed__table td.deficit-cbed__td-deficit {
  color: var(--status-errorDark);
  text-align: center;
}

.deficit-cbed__table td.deficit-cbed__status {
  padding: 0;
  padding-left: 8px;
}

.deficit-cbed__table td.deficit-cbed__checkbox {
  text-align: center;
  & .checkbox-yui-kit {
    margin-top: 4px;
    margin-left: 0.5px;
  }
}

.deficit-cbed__table td.deficit-cbed__td-clickable {
  /* Remove after lib publish */
  --text-link: var(--text-link);

  user-select: none;
  color: var(--color, var(--text-link));
  text-decoration: underline;
}

td.deficit-cbed__td-clickable_blue {
  --color: var(--text-brand);
  text-align: center;
}

td.deficit-cbed__td-center {
  text-align: center;
}

.deficit-cbed__order-filter {
  overflow: hidden;
  padding-block: 9px;
  grid-area: filter;
  --order-filter-table-height: calc(100vh - 330px);
}
</style>
