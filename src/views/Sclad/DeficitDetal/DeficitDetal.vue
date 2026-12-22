<template>
  <BasePage
    class="deficit-detal"
    data-testid="DeficitIzd"
    data-tour-id="DeficitDetal"
    @unmount-support="startThisTour"
  >
    <template #title>{{ $t('sclad.partsDeficit') }}</template>

    <template #default>
      <main class="deficit-detal__content" data-testid="DeficitIzd-Main">
        <div class="order-filter-controls">
          <OrderFilter
            :key="state.filterResetKey"
            class="deficit-detal__order-filter"
            data-testid="DeficitIzd-Main-OrderFilter"
            data-tour-id="DeficitDetal-Filters-OrderFilter"
            :selected-ids="state.filterResetKey ? [] : staticOrderIds"
            :subtype-entity="[IzdType.detal]"
            :type-entity="stateDeficitDetalTable.typeEntity"
            @unmount-select="unmountSelectOrderFilter"
            @unmount-type="unmountChangeTypeOrderFilter"
          />

          <div
            class="deficit-detal__filters"
            data-testid="DeficitIzd-Main-Filters"
          >
            <YFilterTag
              class="deficit-detal__filter-tag"
              data-testid="DeficitIzd-Main-Filters-Status"
              data-tour-id="DeficitDetal-Filters-Status"
              :multiply="false"
              :options="state.statusWorkings"
              :selected-values="[stateDeficitDetalTable.selectEnumStatus]"
              :title="`${$t('deficit.detal.filters.titles.status')}:`"
              @change="value => unmountSelectFilter('selectEnumStatus', value)"
            />

            <Chip
              class="deficit-detal__warehouse-readiness"
              data-testid="DeficitDetal-Filters-WarehouseReadinessDate"
              name="warehouseReadinessDateFilter"
              :model-value="
                stateDeficitDetalTable.warehouseReadinessDateFilter ===
                WarehouseReadinessDateFilterEnum.requiredDateMismatch
              "
              :value="true"
              @update:model-value="unmountWarehouseReadinessDateFilter"
            >
              Несоответствие требуемой дате
            </Chip>

            <Chip
              v-model="stateDeficitDetalTable.isDiscontinued"
              class="deficit-detal__filter-discontinued"
              data-testid="DeficitDetal-Filters-Discontinued"
              data-tour-id="DeficitDetal-Filters-Discontinued"
              name="isDiscontinued"
              :value="true"
            >
              Снято с производства
            </Chip>

            <YButton
              class="deficit-detal__reset-button"
              data-testid="DeficitDetal-Filters-ResetButton"
              size="small"
              pill
              :disabled="isResetFiltersDisabled"
              @click="handleResetFilters"
            >
              Сбросить
            </YButton>
          </div>
        </div>

        <DeficitDetalTable
          :key="state.filterResetKey"
          class="deficit-detal__table"
          data-testid="DeficitIzd-Main-Table"
          :detals="stateDeficitDetalTable.items"
          :is-error-fetch="stateDeficitDetalTable.isErrorFetch"
          :is-loading="stateDeficitDetalTable.loader"
          :is-paginating="stateDeficitDetalTable.isPaginating"
          :search-value="stateDeficitDetalTable.searchString"
          :selected-columns="selectedExcelColumns"
          @unmount-change-stock-order-item="unmountChangeStockOrderItem"
          @unmount-delete-stock-order="unmountDeleteStockOrder"
          @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
          @unmount-refresh="unmountRefresh"
          @unmount-scroll="unmountScroll"
          @unmount-search="unmountSearch"
          @unmount-select="unmountSelect"
          @unmount-sort="unmountChangeSortTh"
        />

        <div class="deficit-detal__footer" data-testid="DeficitIzd-Main-Footer">
          <TableExcelExportControl
            data-testid="DeficitDetal-ExcelExport"
            data-tour-id="DeficitDetal-ExcelExport"
            disabled-reason="Дождитесь загрузки таблицы"
            selection-key="views/Sclad/DeficitDetal/DeficitDetal:excel"
            side-panel-target=".deficit-detal__table"
            side-panel
            :column-definitions="DetalDeficitExcelExportColumnDefinitions"
            :create-request="createDetalDeficitExcelExportRequest"
            :disabled="stateDeficitDetalTable.loader"
            @selection-change="handleExcelColumnSelection"
          />

          <YButton
            v-permission-disabled="WAREHOUSE_DETAL_DEFICIT_PERMISSIONS.update"
            class="deficit-detal__button"
            data-testid="DeficitIzd-Main-Footer-Button-IntoProduction"
            data-tour-id="DeficitDetal-StartButton"
            size="small"
            :disabled="!isCanPutIntoProduction"
            @click="handlePutIntoProduction"
          >
            {{ $t('deficit.detal.buttons.putIntoProduction') }}
          </YButton>
        </div>
      </main>

      <ModalStartProduction
        :action-permission="WAREHOUSE_DETAL_DEFICIT_PERMISSIONS.update"
        :data-testid="`DeficitIzd-ModalStartProduction`"
        :open="state.isShowStartModal"
        :parametrs="state.parametrs"
        @unmount-close="unmountCloseStartModal"
        @unmount-save="unmountStartProduction"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { showMessage } from '@/utils';
import {
  reactive,
  computed,
  onMounted,
  onUnmounted,
  ref,
  defineAsyncComponent
} from 'vue';
import {
  CreateDetalDeficitExcelExportDtoZodType,
  DetalDeficitExcelExportColumn,
  DetalDeficitExcelExportColumnDefinitions,
  ExcelExportReportType,
  IzdType,
  ModelDetal,
  ProductionPlanSortField,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import DeficitDetalTable from '@/components/Sclad/DeficitDetal/DeficitDetalTable.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useDeficitDetalTable } from '@/components/Sclad/DeficitDetal/extension/use-deficit-detal-table';
import { TModalStartProductionSave } from '@/components/Sclad/interfaces/interfaces';
import {
  IDeficitDetalRouteProps,
  IDeficitDetalTableItem
} from '@/components/Sclad/DeficitDetal/interface/interface';
import { useTour } from '@/extensions/use-tour';
import { deficitdetalTour } from './deficit-detal.tour';
import Chip from '@/UI/Chips/Chip.vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  getWarehouseReadinessDateFilterByActiveState,
  WarehouseReadinessDateFilterEnum
} from '@/utils/filters/warehouse-readiness-date-filter';
import { isEqual } from 'lodash';
import { WAREHOUSE_DETAL_DEFICIT_PERMISSIONS } from '@/utils/permissions/permission-policies';

const ModalStartProduction = defineAsyncComponent(
  () => import('@/components/Sclad/ModalStartProduction.vue')
);

const { startThisTour } = useTour('deficit-detal-tour', deficitdetalTour);

const props = defineProps<IDeficitDetalRouteProps>();
const selectedExcelColumns = ref<Set<string>>(new Set());

const {
  fetchProductDeficit,
  callPagination,
  resetFilters,
  staticOrderIds,
  state: stateDeficitDetalTable,
  clearPagination,
  getExcelExportFilters,
  unmountChangeTypeOrderFilter,
  unmountSelectFilter,
  unmountSelectOrderFilter,
  unmountChangeSortTh,
  changeMyQuantity,
  unmountChangeStockOrderItem,
  unmountDeleteStockOrder,
  unmountDeleteStockOrderItem
} = useDeficitDetalTable({
  decorators: {
    clearPagination: <T extends () => void>(func: T) => {
      return () => {
        func();
        state.toProductionArr = [];
      };
    }
  },
  filters: {
    searchString: props.q,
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

const createDetalDeficitExcelExportRequest = (
  columns: string[]
): CreateDetalDeficitExcelExportDtoZodType => ({
  reportType: ExcelExportReportType.detalDeficitList,
  columns: columns as DetalDeficitExcelExportColumn[],
  filters: getExcelExportFilters()
});

const handleExcelColumnSelection = (columns: Set<string>): void => {
  selectedExcelColumns.value = columns;
};

const state = reactive({
  isShowStartModal: false,
  showDescriptionModal: false,

  parametrs: null,
  description: '',

  toProductionArr: [],
  filterResetKey: 0,

  statusWorkings: [
    {
      label: 'Заказано',
      value: statusWorkingsDeficit.order,
      type: 'green'
    },
    {
      label: 'Не заказано',
      value: statusWorkingsDeficit.notOrder,
      type: 'red'
    }
  ]
});

const isCanPutIntoProduction = computed(
  () => state.toProductionArr.length !== 0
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
    !stateDeficitDetalTable.shipmentsIds.length &&
    !stateDeficitDetalTable.stockIds.length &&
    !stateDeficitDetalTable.searchString &&
    stateDeficitDetalTable.selectEnumStatus === statusWorkingsDeficit.all &&
    !stateDeficitDetalTable.isDiscontinued &&
    stateDeficitDetalTable.warehouseReadinessDateFilter ===
      WarehouseReadinessDateFilterEnum.all &&
    isEqual(stateDeficitDetalTable.sortedThColumns, defaultSort)
  );
});

/**
 * Переключает фильтр несоответствия требуемой складской дате.
 * @param isActive Новое состояние Chip.
 */
const unmountWarehouseReadinessDateFilter = (isActive: boolean): void => {
  // Преобразуем состояние Chip в значение фильтра API и URL.
  stateDeficitDetalTable.warehouseReadinessDateFilter =
    getWarehouseReadinessDateFilterByActiveState(isActive);
};

/**
 * Сбрасывает фильтры и внутреннее состояние таблицы и фильтра заказов.
 */
const handleResetFilters = async (): Promise<void> => {
  // Перемонтируем составные компоненты для очистки поиска, сортировки и выбора.
  state.filterResetKey += 1;
  // Очищаем локальный выбор деталей.
  state.toProductionArr = [];
  // Запускаем единый сброс состояния, URL и данных таблицы.
  await resetFilters();
};

// Выбор дефицита
const unmountSelect = (products: IDeficitDetalTableItem[]): void => {
  state.toProductionArr = products;
};

// Скролл таблицы
const unmountScroll = async (event: Event): Promise<void> => {
  callPagination(event);
};

/**
 * Повторно загружает текущую страницу дефицита деталей после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton до завершения повторного запроса.
  stateDeficitDetalTable.loader = true;

  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.
  await fetchProductDeficit();
};

// Ввод поиска
const unmountSearch = async (value: string): Promise<void> => {
  stateDeficitDetalTable.searchString = value;
};

// Закрытие модально окна "Запустить в производство"
const unmountCloseStartModal = (): void => {
  state.isShowStartModal = false;
};

// Меняем параметры с учетом заказа
const unmountStartProduction = (
  data: TModalStartProductionSave<ModelDetal>[]
) => {
  if (!data && data.length === 0) return;

  data.forEach(item => {
    changeMyQuantity(item.id, Number(item.myQuantity));
  });
};

const handlePutIntoProduction = (): void => {
  if (!state.toProductionArr.length)
    return showMessage('', 'Для начала выберите Д и заказ', 'w');
  state.parametrs = {
    izd: state.toProductionArr,
    type: IzdType.detal
  };
  state.isShowStartModal = true;
};

onMounted(async () => {
  /**
   * очищаем все данные при загрузке страницы, потому что на других страницах
   * в store могли загрузить не корректные данные и забыть очистить
   */
  clearPagination();
  stateDeficitDetalTable.loader = true;
  await fetchProductDeficit();
});

onUnmounted(() => {
  // Очищаем данные без запуска нового запроса при уходе со страницы.
  clearPagination();
});
</script>

<style scoped>
.table_block {
  display: flex;
  gap: 4px;
}

.block {
  padding: 5px;
}

.block .btn {
  margin: 0px;
}

th {
  font-size: 11px;
}

.defdet_table {
  overflow: scroll;
  width: 100%;
  height: 75vh;
}

.scroll-table {
  user-select: none;
  width: 100%;
  display: inline-block;
  height: 67vh !important;
  overflow: scroll;
}

.min_width-100 {
  width: 100px;
  overflow: hidden;
  word-break: normal;
}

.min_width-120 {
  word-break: normal;
  overflow: hidden;
  width: 120px;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}

.deficit-detal {
  width: 100%;
}
.deficit-detal__content {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

:global(
    .deficit-detal__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
  ) {
  overflow-x: hidden;
}

:global(
    .deficit-detal__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(.deficit-detal__table, .deficit-detal__footer)
  ) {
  width: auto;
  margin-right: 322px;
}

.deficit-detal__order-filter {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 326px);
}

.deficit-detal__filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: start;
  gap: 10px;
}

.deficit-detal__filter-tag {
  grid-area: filter;
}

.deficit-detal__filter-discontinued {
  align-self: center;
}

.deficit-detal__warehouse-readiness,
.deficit-detal__reset-button {
  align-self: center;
  flex-shrink: 0;
}

.deficit-detal__table-wrapper {
  width: 100%;
}

.deficit-detal__table {
  padding: 10px;
  background-color: var(--surface-overlay);
  border: 0.5px solid var(--border-table);
  border-radius: 10px;
  grid-area: table;
  overflow: auto;
  width: 100%;
  height: calc(100vh - 285px);
}

.deficit-detal__footer {
  grid-area: footer;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

:deep(.deficit-detal__filter-tag_deficit) {
  min-width: 175px;
}

button.deficit-detal__button {
  height: 40px;
  padding: 11.5px 13px;
}
</style>
