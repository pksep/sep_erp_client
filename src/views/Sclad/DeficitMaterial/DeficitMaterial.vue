<template>
  <BasePage
    class="deficit-material"
    data-testid="DeficitMaterial"
    data-tour-id="DeficitMaterial"
    @unmount-support="startThisTour"
  >
    <template #title> Дефицит материалов </template>

    <template #default>
      <div
        class="deficit-material__content"
        data-testid="DeficitMaterial-Content"
      >
        <div
          class="deficit-material__body"
          data-testid="DeficitMaterial-Content-Body"
        >
          <div class="order-filter-controls">
            <OrderFilter
              :key="state.filterResetKey"
              class="deficit-material__order"
              data-testid="DeficitMaterial-Content-Body-OrderFilter"
              data-tour-id="DeficitMaterial-Filters-OrderFilter"
              :access-type-entity="[OrderTypeEnum.buyer]"
              :selected-ids="state.filterResetKey ? [] : staticOrderIds"
              :subtype-entity="[IzdType.material]"
              :type-entity="stateTable.selectedTypeOrder"
              @unmount-select="unmountSelectOrderFilter"
              @unmount-type="unmountChangeTypeOrderFilter"
            />

            <div
              class="deficit-material__filters"
              data-testid="DeficitMaterial-Content-Body-Filters"
            >
              <YFilterTag
                class="deficit-material__filter deficit-material__filter_status"
                data-testid="DeficitMaterial-Content-Body-Filters-Status"
                data-tour-id="DeficitMaterial-Filters-Status"
                :multiply="false"
                :options="stateTable.statusWorkings"
                :selected-values="[stateTable.selectedStatusWorking]"
                :title="`${$t('deficit.izd.filters.titles.status')}:`"
                @change="unmountChangeStatusWorking"
              />

              <Chip
                class="deficit-material__warehouse-readiness"
                data-testid="DeficitMaterial-Filters-WarehouseReadinessDate"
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

              <YButton
                class="deficit-material__reset-button"
                data-testid="DeficitMaterial-Filters-ResetButton"
                size="small"
                pill
                :disabled="isResetFiltersDisabled"
                @click="handleResetFilters"
              >
                Сбросить
              </YButton>
            </div>
          </div>

          <div
            class="deficit-material__main"
            data-testid="DeficitMaterial-Content-Body-Main"
          >
            <div
              class="deficit-material__type-filter"
              data-testid="DeficitMaterial-Content-Body-Main-TypeFilter"
            >
              <div
                class="deficit-material__recources-label"
                data-testid="DeficitMaterial-Content-Body-Main-TypeFilter-Label"
              >
                Выбор типа и подтипа
              </div>

              <RecourcesRepresintation
                :key="state.filterResetKey"
                class="deficit-material__recources"
                data-testid="DeficitMaterial-Content-Body-Main-TypeFilter-Recources"
                data-tour-id="DeficitMaterial-RecourcesRepresintation"
                type="contrast"
                :is-show-entity="false"
                :selected-subtype="subtypeEntityLabel"
                :selected-subtype-id="stateTable.entitySubtypeId"
                :selected-type="typeEntityLabel"
                :selected-type-id="stateTable.entityTypeId"
                :switches-type="[EnumEntityDeliveryItem.material]"
                @unmount-change-entity-subtype="unmountChangeEntitySubType"
                @unmount-change-entity-type="unmountChangeEntityType"
                @unmount-select-subtype="unmountSelectEntitySubtype"
                @unmount-select-type="unmountSelectEntityType"
              />
            </div>

            <div
              class="deficit-material__table-wrapper"
              data-testid="DeficitMaterial-Content-Body-Main-TableWrapper"
            >
              <DeficitMaterialTable
                :key="state.filterResetKey"
                class="deficit-material__table"
                data-testid="DeficitMaterial-Content-Body-Main-TableWrapper-Table"
                data-tour-id="DeficitMaterial-DeficitMaterialTable"
                :is-error-fetch="stateTable.isErrorFetch"
                :is-loading="stateTable.loader"
                :is-paginating="stateTable.isPaginating"
                :items="stateTable.items"
                :search-value="stateTable.searchValue"
                :selected-columns="selectedExcelColumns"
                @unmount-refresh="unmountRefresh"
                @unmount-scroll="callPagination"
                @unmount-search="unmountSearch"
                @unmount-select="unmountSelectItems"
                @unmount-sort="unmountChangeSortTh"
              />
            </div>
          </div>
        </div>

        <div class="deficit-material__footer">
          <TableExcelExportControl
            data-testid="DeficitMaterial-ExcelExport"
            data-tour-id="DeficitMaterial-ExcelExport"
            disabled-reason="Дождитесь загрузки таблицы"
            selection-key="views/Sclad/DeficitMaterial/DeficitMaterial:excel"
            side-panel-target=".deficit-material__table-wrapper"
            side-panel
            :column-definitions="MaterialDeficitExcelExportColumnDefinitions"
            :create-request="createMaterialDeficitExcelExportRequest"
            :disabled="stateTable.loader"
            @selection-change="handleExcelColumnSelection"
          />

          <YButton
            v-permission-disabled="
              WAREHOUSE_MATERIAL_DEFICIT_PERMISSIONS.update
            "
            class="deficit-material__button"
            data-testid="DeficitMaterial-Content-Button-IntoProduction"
            data-tour-id="DeficitMaterial-StartButton"
            size="small"
            :disabled="isDisabledToCreateOrder"
            @click="handleClickOnCreateOrder"
          >
            <template #left-icon>
              <YIcon
                class="deficit-material__icon"
                data-testid="DeficitMaterial-Content-Button-IntoProduction-Icon"
                height="16"
                name="plus"
                width="16"
              />
            </template>

            <template #default> Создать заказ </template>
          </YButton>
        </div>
      </div>

      <ModalAddProviderOrderSupply
        data-testid="DeficitMaterial-ModalAddProviderOrderSupply"
        is-material-deficit-order
        :action-permission="WAREHOUSE_MATERIAL_DEFICIT_PERMISSIONS.update"
        :open="state.isShowOrderSupply"
        :selected-items="state.selectedOriginItems"
        @unmount-close="unmountCloseModal"
        @unmount-create="unmountCreateDelivery"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  onMounted,
  onUnmounted,
  reactive,
  ref
} from 'vue';
import useDeficitMaterialTable from '@/components/Sclad/DeficitMaterial/extension/use-deficit-material-table';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import DeficitMaterialTable from '@/components/Sclad/DeficitMaterial/DeficitMaterialTable.vue';
import {
  CreateMaterialDeficitExcelExportDtoZodType,
  EnumEntityDeliveryItem,
  ExcelExportReportType,
  InstansMaterial,
  IzdType,
  MaterialDeficitExcelExportColumn,
  MaterialDeficitExcelExportColumnDefinitions,
  MaterialDeficitSortField,
  ModelDeliveries,
  OrderTypeEnum,
  PromisePoolService,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import {
  IDeficitMaterialItem,
  IDeficitMaterialRouteProps
} from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';
import { TRecourceEntity } from '@/components/Recources/interface/interface';
import useMaterials from '@/api/materials';
import { useTour } from '@/extensions/use-tour';
import { deficitmaterialTour } from './deficit-material.tour';
import SkeletonResoucesRepresintation from '@/components/Recources/SkeletonResoucesRepresintation.vue';
import Chip from '@/UI/Chips/Chip.vue';
import {
  getWarehouseReadinessDateFilterByActiveState,
  WarehouseReadinessDateFilterEnum
} from '@/utils/filters/warehouse-readiness-date-filter';
import { isEqual } from 'lodash';
import { WAREHOUSE_MATERIAL_DEFICIT_PERMISSIONS } from '@/utils/permissions/permission-policies';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';

const ModalAddProviderOrderSupply = defineAsyncComponent(
  () =>
    import('@/components/Sclad/OrderSuppliers/ModalAddProviderOrderSupply.vue')
);

const RecourcesRepresintation = defineAsyncComponent({
  loader: () => import('@/components/Recources/RecourcesRepresintation.vue'),
  loadingComponent: SkeletonResoucesRepresintation,
  delay: 0
});

defineOptions({
  name: 'DeficitMaterial'
});

const { fetchDeficitMaterial } = useMaterials();
const { startThisTour } = useTour('deficit-material-tour', deficitmaterialTour);

const props = defineProps<IDeficitMaterialRouteProps>();
const selectedExcelColumns = ref<Set<string>>(new Set());

const {
  unmountSearch,
  callPagination,
  state: stateTable,
  staticOrderIds,
  resetFilters,
  getExcelExportFilters,
  fetchMaterials,
  subtypeEntityLabel,
  typeEntityLabel,
  getTableMaterialDeficitItem,
  unmountChangeStatusWorking,
  unmountChangeSortTh,
  unmountChangeEntityType,
  unmountChangeEntitySubType,
  unmountSelectOrderFilter,
  unmountChangeTypeOrderFilter,
  unmountSelectEntitySubtype,
  unmountSelectEntityType
} = useDeficitMaterialTable({
  filters: {
    searchValue: props.q,
    selectedEntityType: props.sTypeEntity,
    selectedEntitySubType: props.sSubtypeEntity
      ? +props.sSubtypeEntity
      : undefined,
    selectedStatusWorking: props.statusWorking,
    selectedOrderIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    selectedTypeOrder: props.orderType,
    entityTypeId: +props.entityTypeId,
    entitySubtypeId: +props.entitySubtypeId,
    warehouseReadinessDateFilter: props.warehouseReadinessDateFilter
  }
});

const createMaterialDeficitExcelExportRequest = (
  columns: string[]
): CreateMaterialDeficitExcelExportDtoZodType => ({
  reportType: ExcelExportReportType.materialDeficitList,
  columns: columns as MaterialDeficitExcelExportColumn[],
  filters: getExcelExportFilters()
});

const handleExcelColumnSelection = (columns: Set<string>): void => {
  selectedExcelColumns.value = columns;
};

const state = reactive<{
  isShowOrderSupply: boolean;
  selectedItems: IDeficitMaterialItem[];
  selectedOriginItems: (TRecourceEntity & { myQuantity?: number })[];
  filterResetKey: number;
}>({
  isShowOrderSupply: false,
  selectedItems: [],
  selectedOriginItems: [],
  filterResetKey: 0
});

const isDisabledToCreateOrder = computed(
  () => state.selectedItems.length === 0
);

/**
 * Определяет, находится ли страница в исходном состоянии фильтров.
 */
const isResetFiltersDisabled = computed(() => {
  // Формируем исходную сортировку для сравнения.
  const defaultSort = [
    {
      sortDesc: undefined,
      sortField: MaterialDeficitSortField.plannedDeliveryDate
    }
  ];

  // Кнопка недоступна только при полностью исходном состоянии фильтров.
  return (
    !stateTable.shipmentsIds.length &&
    !stateTable.stockIds.length &&
    !stateTable.searchValue &&
    stateTable.selectedStatusWorking === statusWorkingsDeficit.all &&
    stateTable.selectedEntityType === EnumEntityDeliveryItem.material &&
    stateTable.selectedEntitySubType === InstansMaterial.all &&
    !stateTable.entityTypeId &&
    !stateTable.entitySubtypeId &&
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
 * Сбрасывает фильтры и внутреннее состояние составных компонентов страницы.
 */
const handleResetFilters = async (): Promise<void> => {
  // Перемонтируем фильтр заказов, классификатор ресурсов и таблицу.
  state.filterResetKey += 1;
  // Очищаем выбранные форматированные материалы.
  state.selectedItems = [];
  // Очищаем выбранные исходные модели материалов.
  state.selectedOriginItems = [];
  // Запускаем единый сброс состояния, URL и данных таблицы.
  await resetFilters();
};

/**
 * Обрабатывает закрытие модальных окон
 */
const unmountCloseModal = (): void => {
  state.isShowOrderSupply = false;
};

/**
 * Обрабатывает выбор элементов из таблицы
 *
 * Записывает форматированные данные в массив,
 * записывает оригинальные данные с сервера в массим, добавляя количество
 * @param items
 */
const unmountSelectItems = (items: IDeficitMaterialItem[]): void => {
  const ids = items.map(item => item.id);

  state.selectedItems = items;
  state.selectedOriginItems = stateTable.originItems.filter(item =>
    ids.includes(item.id)
  );

  // Выбираем оригинальные данные из TRecourceEntity и добавляем к нему myQyuantity
  state.selectedOriginItems = state.selectedOriginItems.map(item => {
    const formatedItem = state.selectedItems.find(i => i.id === item.id);

    if (formatedItem) {
      const baseMeasurementId =
        formatedItem.originUnits.find(unit => unit.isBase)?.unitTypeId || 1;

      const unitItem = formatedItem.unitItems.find(
        unit => unit.measurementId === baseMeasurementId
      );

      return {
        ...item,
        myQuantity: unitItem ? unitItem.myQuantity : 0
      };
    }
  });
};

/**
 * Обрабатывает создание заказа
 *
 * Получает оригинальные данные элементов из таблицы и делает перерасчет значений
 * @param deliver
 */
const unmountCreateDelivery = async (
  deliver: ModelDeliveries
): Promise<void> => {
  // Очередь в 10 одновременных выполнений
  const pool = new PromisePoolService(10);
  const promises = [];

  const deliveryPositionList = deliver.delivery_position_list;

  for (const deliveryPosition of deliveryPositionList) {
    // Находим ModelMaterial
    const loadedOriginItem = stateTable.originItems.find(
      item => item.id === deliveryPosition.entityId
    );

    // Находим форматированные данные для таблицы
    const loadedItem = stateTable.items.find(
      item => item.id === deliveryPosition.entityId
    );

    // Проверка на пустоту
    if (!loadedOriginItem || !loadedItem) continue;

    const promiseFunc = async (): Promise<void> => {
      // Обновление дефицита не должно требовать чтения карточки из базы.
      const { rows } = await fetchDeficitMaterial({
        ...getExcelExportFilters(),
        materialIds: [loadedOriginItem.id],
        statusWorking: statusWorkingsDeficit.all,
        page: 1
      });
      const material = rows.find(item => item.id === loadedOriginItem.id);

      if (!material) return;

      // Совмещаем данные из запроса на получения материала с данными из запроса на пагинацию
      // т.к. в пагинации есть доп поля
      const mergedMaterial = {
        ...loadedOriginItem,
        ...material
      };

      // Форматируем данные на основе новых значений
      const formatedItem = getTableMaterialDeficitItem(mergedMaterial);

      // Заменяем старый элемент новым
      Object.assign(loadedItem, formatedItem);
    };

    // Добавляем функция в очередь
    promises.push(promiseFunc);
  }

  // Запускаем выполнение функций из очереди
  await pool.runTasks(promises);
};

/**
 * Обрабатывает клик на кнопку "Создать заказ"
 *
 * Открывает модальное окно заказа у поставщика
 */
const handleClickOnCreateOrder = (): void => {
  state.isShowOrderSupply = true;
};

const reset = (): void => {
  state.selectedItems = [];
  state.selectedOriginItems = [];
};

/**
 * Повторно загружает текущую страницу дефицита материалов после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton до завершения повторного запроса.
  stateTable.loader = true;

  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.
  await fetchMaterials();
};

onMounted(() => {
  stateTable.loader = true;
  fetchMaterials();
});

onUnmounted(() => {
  reset();
});
</script>

<style scoped>
.deficit-material__content {
  --horizontal-gap: 10px;

  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

:global(
    .deficit-material__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
  ) {
  overflow-x: hidden;
}

:global(
    .deficit-material__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(.deficit-material__table-wrapper, .deficit-material__footer)
  ) {
  margin-right: 322px;
}

.deficit-material__body {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.deficit-material__order {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 336px);
}

.deficit-material__filters {
  grid-area: filter;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: start;
  gap: var(--horizontal-gap, 10px);
}

.deficit-material__warehouse-readiness,
.deficit-material__reset-button {
  align-self: center;
  flex-shrink: 0;
}

.deficit-material__recources-label {
  font-size: 14px;
  color: var(--text-primary);
}

.deficit-material__main {
  --max-height-table: calc(100vh - 422px);
  grid-area: table;

  width: 100%;

  display: flex;
  gap: var(--horizontal-gap, 10px);
  overflow: auto;
}

.deficit-material__type-filter {
  width: 602px;

  display: flex;
  flex-direction: column;
  gap: 10px;

  padding: 10px 1px 10px 10px;

  flex-shrink: 0;

  background-color: var(--surface-overlay);
  border-radius: 10px;
  border: 0.5px solid var(--border-table);
}

.deficit-material__table-wrapper {
  overflow: auto;
  background-color: var(--surface-overlay);
  padding: 10px;
  border-radius: 10px;
  border: 0.5px solid var(--border-table);
}

.deficit-material__table {
  height: calc(100vh - 300px);
}

.deficit-material__button {
  align-self: center;
}

.deficit-material__footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
}

.deficit-material__recources {
  height: 100%;
}
</style>
