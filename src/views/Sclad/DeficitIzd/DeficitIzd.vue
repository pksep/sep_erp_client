<template>
  <BasePage
    class="deficit-izd"
    data-testid="DeficitIzd"
    data-tour-id="DeficitIzd"
    @unmount-support="startThisTour"
  >
    <template #title>{{ $t('sclad.deficit') }}</template>

    <template #default>
      <main class="deficit-izd__content" data-testid="DeficitIzd-Main">
        <div class="order-filter-controls">
          <OrderFilter
            :key="state.filterResetKey"
            class="deficit-izd__order-filter"
            data-testid="DeficitIzd-Main-OrderFilter"
            data-tour-id="DeficitIzd-Filters-OrderFilter"
            :selected-ids="state.filterResetKey ? [] : staticOrderIds"
            :subtype-entity="[IzdType.product]"
            :type-entity="stateDeficitIzdTable.typeEntity"
            @unmount-select="unmountSelectOrderFilter"
            @unmount-type="unmountChangeTypeOrderFilter"
          />

          <div
            class="deficit-izd__filters"
            data-testid="DeficitIzd-Main-Filters"
          >
            <YFilterTag
              class="deficit-izd__filter-tag"
              data-testid="DeficitIzd-Main-Filters-Status"
              data-tour-id="DeficitIzd-Filters-Status"
              :multiply="false"
              :options="state.statusWorkings"
              :selected-values="[stateDeficitIzdTable.selectEnumStatus]"
              :title="`${$t('deficit.izd.filters.titles.status')}:`"
              @change="value => unmountSelectFilter('selectEnumStatus', value)"
            />

            <Chip
              class="deficit-izd__warehouse-readiness"
              data-testid="DeficitIzd-Main-Filters-WarehouseReadinessDate"
              name="warehouseReadinessDateFilter"
              :model-value="
                stateDeficitIzdTable.warehouseReadinessDateFilter ===
                WarehouseReadinessDateFilterEnum.requiredDateMismatch
              "
              :value="true"
              @update:model-value="unmountWarehouseReadinessDateFilter"
            >
              Несоответствие требуемой дате
            </Chip>

            <Chip
              v-model="stateDeficitIzdTable.isDiscontinued"
              class="deficit-izd__filter-discontinued"
              data-testid="DeficitIzd-Main-Filters-Discontinued"
              data-tour-id="DeficitIzd-Filters-Discontinued"
              name="isDiscontinued"
              :value="true"
            >
              Снято с производства
            </Chip>

            <YButton
              class="deficit-izd__reset-button"
              data-testid="DeficitIzd-Main-Filters-ResetButton"
              size="small"
              pill
              :disabled="isResetFiltersDisabled"
              @click="handleResetFilters"
            >
              Сбросить
            </YButton>
          </div>
        </div>

        <div class="deficit-izd__table-wrapper">
          <DeficitIzdTable
            :key="state.filterResetKey"
            ref="table"
            class="deficit-izd__table"
            data-testid="DeficitIzd-Main-Table"
            :is-error-fetch="stateDeficitIzdTable.isErrorFetch"
            :is-loading="stateDeficitIzdTable.loader"
            :is-paginating="stateDeficitIzdTable.isPaginating"
            :products="stateDeficitIzdTable.items"
            :search-value="stateDeficitIzdTable.searchString"
            :selected-columns="selectedExcelColumns"
            @unmount-open-description="unmountOpenDescription"
            @unmount-open-order="unmountOpenOrder"
            @unmount-open-product="unmountOpenProduct"
            @unmount-refresh="unmountRefresh"
            @unmount-scroll="unmountScroll"
            @unmount-search="unmountSearch"
            @unmount-select="unmountSelect"
            @unmount-sort="unmountChangeSortTh"
          />
        </div>

        <div class="deficit-izd__footer" data-testid="DeficitIzd-Main-Footer">
          <TableExcelExportControl
            data-testid="DeficitIzd-ExcelExport"
            data-tour-id="DeficitIzd-ExcelExport"
            disabled-reason="Дождитесь загрузки таблицы"
            selection-key="views/Sclad/DeficitIzd/DeficitIzd:excel"
            side-panel-target=".deficit-izd__table-wrapper"
            side-panel
            :column-definitions="ProductDeficitExcelExportColumnDefinitions"
            :create-request="createProductDeficitExcelExportRequest"
            :disabled="stateDeficitIzdTable.loader"
            @selection-change="handleExcelColumnSelection"
          />

          <YButton
            v-permission-disabled="WAREHOUSE_PRODUCT_DEFICIT_PERMISSIONS.update"
            class="deficit-izd__button"
            data-testid="DeficitIzd-Main-Footer-Button-IntoProduction"
            data-tour-id="DeficitIzd-StartButton"
            size="small"
            :disabled="isDisabledPutIntoProductin"
            @click="handlePutIntoProduction"
          >
            Запустить в производство
          </YButton>
        </div>
      </main>

      <ModalDescription
        :data-testid="`DeficitIzd-ModalDescription`"
        :open="state.showDescriptionModal"
        :parametrs="state.description"
        @unmount-close="state.showDescriptionModal = false"
      />
      <ModalNormTimeOperation
        v-if="state.showNormTimeOperation"
        :key="state.normTimeOperationKey"
        :data-testid="`DeficitIzd-ModalNormTimeOperation${state.normTimeOperationKey}`"
        :izdelie="state.selectIzd"
        :type="IzdType.product"
      />
      <ModalShipmentsToIzed
        v-if="state.shipmentKey"
        :id="state.idForSchipment"
        :key="state.shipmentKey"
        :acess="state.hasAcess"
        :data-testid="`DeficitIzd-ModalShipmentsToIzed${state.idForSchipment}`"
        :type="state.typeForShipment"
        @unmount-change-stock-order-item="unmountChangeStockOrderItem"
        @unmount-delete-stock-order="unmountDeleteStockOrder"
        @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
      />
      <ModalProduct
        :id="state.parametrsProduct"
        :data-testid="`DeficitIzd-ModalProduct${state.parametrsProduct}`"
        :open="state.isShowProductModal"
        @unmount-close="() => (state.isShowProductModal = false)"
      />
      <ModalStartProduction
        :action-permission="WAREHOUSE_PRODUCT_DEFICIT_PERMISSIONS.update"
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
import { isEqual, random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  reactive,
  computed,
  onBeforeMount,
  onBeforeUnmount,
  ref,
  useTemplateRef,
  defineAsyncComponent
} from 'vue';
import { usePermissionsStore } from '@/stores/permissions';
import {
  CreateProductDeficitExcelExportDtoZodType,
  EntityTypes,
  ExcelExportReportType,
  IzdType,
  ModelProductDeficit,
  ModelStockOrder,
  ModelStockOrderItem,
  OrderTypeEnum,
  ProductionPlanSortField,
  ProductDeficitExcelExportColumn,
  ProductDeficitExcelExportColumnDefinitions,
  moreMinusNum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import DeficitIzdTable from '@/components/Sclad/DeficitIzd/DeficitIzdTable.vue';
import { deficitizdTour } from './deficit-izd.tour';
import { useDeficitIzdTable } from '@/components/Sclad/DeficitIzd/extension/use-deficit-izd-table';
import { TModalStartProductionSave } from '@/components/Sclad/interfaces/interfaces';
import { useTour } from '@/extensions/use-tour';
import Chip from '@/UI/Chips/Chip.vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import { IDeficitIzdRouteProps } from '@/components/Sclad/DeficitIzd/interface/interface';
import {
  getWarehouseReadinessDateFilterByActiveState,
  WarehouseReadinessDateFilterEnum
} from '@/utils/filters/warehouse-readiness-date-filter';
import { WAREHOUSE_PRODUCT_DEFICIT_PERMISSIONS } from '@/utils/permissions/permission-policies';

const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);
const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalStartProduction = defineAsyncComponent(
  () => import('@/components/Sclad/ModalStartProduction.vue')
);
const ModalNormTimeOperation = defineAsyncComponent(
  () => import('@/components/Sclad/ModalNormTimeOperation.vue')
);

const permissionsStore = usePermissionsStore();
const { startThisTour } = useTour('deficit-izd-tour', deficitizdTour);

const props = defineProps<IDeficitIzdRouteProps>();
const selectedExcelColumns = ref<Set<string>>(new Set());
const {
  fetchProductDeficit,
  callPagination,
  state: stateDeficitIzdTable,
  clearPagination,
  setProductById,
  staticOrderIds,
  resetFilters,
  getExcelExportFilters,
  unmountChangeSortTh
} = useDeficitIzdTable({
  decorators: {
    clearPagination: <T extends () => void>(func: T) => {
      return () => {
        func();
        resetSelected();
        state.toProductionArr = [];
      };
    }
  },
  filters: {
    ordersIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    orderType: props.orderType,
    selectEnumStatus: props.statusWorking,
    searchString: props.q,
    isDiscontinued: props.isDiscontinued,
    warehouseReadinessDateFilter: props.warehouseReadinessDateFilter
  }
});

const createProductDeficitExcelExportRequest = (
  columns: string[]
): CreateProductDeficitExcelExportDtoZodType => ({
  reportType: ExcelExportReportType.productDeficitList,
  columns: columns as ProductDeficitExcelExportColumn[],
  filters: getExcelExportFilters()
});

const handleExcelColumnSelection = (columns: Set<string>): void => {
  selectedExcelColumns.value = columns;
};

const isDisabledPutIntoProductin = computed(
  () => state.toProductionArr.length === 0
);

/**
 * Определяет, находится ли страница в исходном состоянии фильтров.
 */
const isResetFiltersDisabled = computed(() => {
  // Проверяем отсутствие выбранных заказов покупателей.
  const isShipmentsEmpty = !stateDeficitIzdTable.shipmentsIds.length;
  // Проверяем отсутствие выбранных заказов склада.
  const isStocksEmpty = !stateDeficitIzdTable.stockIds.length;
  // Формируем исходное состояние сортировки для сравнения.
  const defaultSort = [
    {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.warehouseReadinessDate
    }
  ];

  // Кнопка недоступна только при полностью исходном состоянии фильтров.
  return (
    isShipmentsEmpty &&
    isStocksEmpty &&
    !stateDeficitIzdTable.searchString &&
    stateDeficitIzdTable.selectEnumStatus === statusWorkingsDeficit.all &&
    !stateDeficitIzdTable.isDiscontinued &&
    stateDeficitIzdTable.warehouseReadinessDateFilter ===
      WarehouseReadinessDateFilterEnum.all &&
    isEqual(stateDeficitIzdTable.sortedThColumns, defaultSort)
  );
});

const state = reactive({
  filterResetKey: 0,
  showDescriptionModal: false,
  description: '',

  shipmentKey: null,

  showNormTimeOperation: false,
  normTimeOperationKey: random(1, 999),

  parametrs: null,
  isShowStartModal: false,

  selectIzd: null,

  idForSchipment: null,
  typeForShipment: null,
  toProductionArr: [],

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
  ],
  parametrsProduct: null,
  isShowProductModal: false,

  hasAcess: computed(() =>
    permissionsStore.canRequirement(
      WAREHOUSE_PRODUCT_DEFICIT_PERMISSIONS.update
    )
  ),
  isShowShipments: false
});

const table = useTemplateRef<InstanceType<typeof DeficitIzdTable>>('table');

/**
 * Переключает фильтр несоответствия требуемой складской дате.
 * @param isActive Новое состояние Chip.
 */
const unmountWarehouseReadinessDateFilter = (isActive: boolean): void => {
  // Преобразуем состояние Chip в значение фильтра API и URL.
  stateDeficitIzdTable.warehouseReadinessDateFilter =
    getWarehouseReadinessDateFilterByActiveState(isActive);
};

/**
 * Сбрасывает фильтры и очищает внутреннее состояние составных компонентов.
 */
const handleResetFilters = async (): Promise<void> => {
  // Перемонтируем фильтр заказов и таблицу для очистки поиска и сортировки в UI.
  state.filterResetKey += 1;
  // Запускаем единый сброс состояния, URL и данных таблицы.
  await resetFilters();
};

// Выбор дефицита
const unmountSelect = (products: ModelProductDeficit[]): void => {
  state.toProductionArr = products;
};

// Скролл таблицы
const unmountScroll = async (event: Event): Promise<void> => {
  callPagination(event);
};

/**
 * Повторно загружает текущую страницу дефицита изделий после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton до завершения повторного запроса.
  stateDeficitIzdTable.loader = true;

  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.
  await fetchProductDeficit();
};

// Ввод поиска
const unmountSearch = async (value: string): Promise<void> => {
  stateDeficitIzdTable.searchString = value;
};

// Открытие модального окна примечания
const unmountOpenDescription = (description: string): void => {
  state.showDescriptionModal = true;
  state.description = description;
};

// Открытия модального окна списка заказов
const unmountOpenOrder = (id: number): void => {
  state.typeForShipment = EntityTypes.product;
  state.idForSchipment = id;
  state.shipmentKey = random(1, 999);
};

// Откытие модального окна изделия
const unmountOpenProduct = (id: number): void => {
  state.parametrsProduct = id;
  state.isShowProductModal = true;
};

// Закрытие модально окна "Запустить в производство"
const unmountCloseStartModal = (): void => {
  state.isShowStartModal = false;
};

// Получение id выбранных заказов в фильтре заказа
const unmountSelectOrderFilter = (ids: number[]): void => {
  switch (stateDeficitIzdTable.typeEntity) {
    case OrderTypeEnum.buyer:
      stateDeficitIzdTable.shipmentsIds = ids;
      break;

    case OrderTypeEnum.sclad:
      stateDeficitIzdTable.stockIds = ids;
      break;
  }
};
// Смена типа в фильтре заказов
const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
  stateDeficitIzdTable.typeEntity = type;
};

// Меняем параметры с учетом заказа
const unmountStartProduction = (
  data: TModalStartProductionSave<ModelProductDeficit>[]
) => {
  if (!data.length) return;

  data.forEach(item => {
    changeMyQuantity(item.id, Number(item.myQuantity));
  });
};

// выбор в фильтре тега
const unmountSelectFilter = (
  select: string,
  value: statusWorkingsDeficit
): void => {
  if (value.length > 0) {
    stateDeficitIzdTable[select] = value[0];
  } else {
    stateDeficitIzdTable[select] = statusWorkingsDeficit.all;
  }
};

/**
 * Обрабатывает перенос заказа склада в архив
 * @param item
 */
const unmountDeleteStockOrder = (item: ModelStockOrder): void => {
  const unfinishedStockOrderItems = item.items.filter(item => !item.ban);

  unfinishedStockOrderItems.forEach(orderItem => {
    unmountDeleteStockOrderItem(orderItem);
  });
};

/**
 * Обрабатывает перенос в архив элемента заказа склада
 * @param stockOrderItem
 */
const unmountDeleteStockOrderItem = (
  stockOrderItem: ModelStockOrderItem
): void => {
  const value = -stockOrderItem.count_shipments;

  changeMyQuantity(stockOrderItem.product_id, value);
};

/**
 * Обрабатывает изменения элемента заказа склада
 * @param newItem
 * @param oldItem
 */
const unmountChangeStockOrderItem = (
  newItem: ModelStockOrderItem,
  oldItem: ModelStockOrderItem
): void => {
  const value = newItem.count_shipments - oldItem.count_shipments;
  changeMyQuantity(newItem.product_id, value);
};

const handlePutIntoProduction = () => {
  if (!state.toProductionArr.length)
    return showMessage('', 'Для начала выберите Изделие', 'w');
  state.parametrs = {
    izd: state.toProductionArr,
    type: IzdType.product
  };

  state.isShowStartModal = true;
};

/**
 * Изменяем количество "реального остатка" и "заказано на приозводстве"
 * @param id
 * @param minusValue
 */
const changeMyQuantity = (id: number, minusValue: number): void => {
  const item = stateDeficitIzdTable.items.find(item => item.id === id);

  item.myQuantity = moreMinusNum(item.myQuantity - minusValue);
  item.production_ordered = item.production_ordered + minusValue;
  setProductById(item.id, item);
};

const resetSelected = (): void => {
  if (table.value) {
    table.value.resetSelected();
  }
};

onBeforeMount(async () => {
  clearPagination();
  stateDeficitIzdTable.loader = true;
  await fetchProductDeficit();
});

onBeforeUnmount(() => {
  clearPagination();
});
</script>
<style scoped>
.deficit-izd {
  width: 100%;
}
.deficit-izd__content {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

:global(
    .deficit-izd__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
  ) {
  overflow-x: hidden;
}

:global(
    .deficit-izd__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(.deficit-izd__table-wrapper, .deficit-izd__footer)
  ) {
  margin-right: 322px;
}

.deficit-izd__order-filter {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 338px);
}

.deficit-izd__filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: start;
  gap: 10px;
}

.deficit-izd__filter-discontinued {
  align-self: center;
}

.deficit-izd__warehouse-readiness,
.deficit-izd__reset-button {
  align-self: center;
  flex-shrink: 0;
}

.deficit-izd__filter-tag {
  grid-area: filter;
}

.deficit-izd__table-wrapper {
  grid-area: table;
  overflow: auto;
  padding: 10px 10px 10px 10px;
  background-color: var(--surface-overlay);
  border-radius: 10px;
  border: 0.5px solid var(--border-table);
}

.deficit-izd__table-wrapper:not(:has(.scroll-wrapper__track_vertical)) {
  padding: 10px;
}

.deficit-izd__table {
  width: 100%;
  height: calc(100vh - 305px);
}

.deficit-izd__footer {
  grid-area: footer;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

button.deficit-izd__button {
  padding: 11.5px 13px;
  height: 40px;
}
</style>
