<template>
  <BasePage
    class="order-suppliers"
    data-testid="OrderSuppliers"
    data-tour-id="OrderSuppliers-Main"
    @unmount-support="startThisTour"
  >
    <template #title>{{ $t('sclad.suppliers') }}</template>

    <template #default>
      <div class="order-suppliers__main" data-testid="OrderSuppliers-Main">
        <div
          class="order-suppliers__filters"
          data-testid="OrderSuppliers-Main-Filters"
        >
          <YTooltip
            data-testid="OrderSuppliers-Main-Filters-Tooltip"
            hint="Дата создания"
            position="top-center"
          >
            <YCalendar
              class="order-suppliers__calendar"
              data-testid="OrderSuppliers-Main-Filters-Tooltip-Calendar"
              data-tour-id="OrderSuppliers-Filter-CreationDate"
              is-range
              :range
              @change="handleRange"
            />
          </YTooltip>

          <YFilterTag
            class="order-suppliers__filter"
            data-testid="OrderSuppliersTable-Main-Filters-Status"
            data-tour-id="OrderSuppliers-Filter-Filtr1-1"
            :options="stateOrderSuppliersTable.optionStatus"
            :selected-values="stateOrderSuppliersTable.status"
            :title="`Статус:`"
            @change="unmountChangeStatus"
          />

          <Chip
            class="order-suppliers__warehouse-readiness"
            data-testid="OrderSuppliers-Main-Filters-WarehouseReadinessDate"
            data-tour-id="OrderSuppliers-Filter-WarehouseReadinessDate"
            name="warehouseReadinessDateFilter"
            :model-value="
              stateOrderSuppliersTable.warehouseReadinessDateFilter ===
              WarehouseReadinessDateFilterEnum.requiredDateMismatch
            "
            :value="true"
            @update:model-value="handleWarehouseReadinessDateFilter"
          >
            Несоответствие требуемой дате
          </Chip>

          <YButton
            class="order-suppliers__reset-button"
            data-testid="OrderSuppliers-Main-Filters-ResetButton"
            data-tour-id="OrderSuppliers-Button-Sbrosit-1"
            size="small"
            pill
            :disabled="isResetFiltersDisabled"
            @click="handleResetFilters"
          >
            Сбросить
          </YButton>
        </div>

        <div
          class="order-suppliers__table-wrapper"
          data-testid="OrderSuppliers-Main-Content"
        >
          <YSwitch
            class="order-suppliers__switch"
            data-testid="OrderSuppliers-Main-Content-Switch"
            data-tour-id="OrderSuppliers-SupplierType"
            theme="contrast"
            :default-value="selecteSwitchLabel"
            :disabled="disabledFilters"
            :items="switchType"
            @change="handleSwitch"
          />

          <OrderSuppliersTable
            :key="state.filterResetKey"
            class="order-suppliers__table"
            data-testid="OrderSuppliers-Main-Content-TableWrapper-Table"
            is-show-vertical-scroll
            :is-error-fetch="stateOrderSuppliersTable.isErrorFetch"
            :is-loading="stateOrderSuppliersTable.loader"
            :is-paginating="stateOrderSuppliersTable.isPagination"
            :items="stateOrderSuppliersTable.items"
            :search-value="stateOrderSuppliersTable.searchString"
            :type="stateOrderSuppliersTable.type"
            @unmount-delete-stock-order="unmountArchiveStockOrder"
            @unmount-refresh="unmountRefresh"
            @unmount-scroll="callPaginationOrderSuppliers"
            @unmount-search="unmountSearch"
          />
        </div>

        <div class="order-suppliers__actions">
          <YButton
            v-permission-disabled="WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS.create"
            data-testid="OrderSuppliers-PurchaseRequests"
            size="small"
            @click="handleOpenPurchaseRequests"
          >
            {{ $t('sclad.materialPurchaseRequests') }}
          </YButton>

          <YButton
            v-permission-disabled="WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS.create"
            data-testid="OrderSuppliers-Main-Button"
            data-tour-id="OrderSuppliers-Button-SozdatZakaz-2"
            size="small"
            @click="handleOpenModalCreate"
          >
            <template #left-icon>
              <YIcon
                class="order-suppliers__icon"
                data-testid="OrderSuppliers-Main-Button-Icon"
                height="16"
                name="plus16"
                width="16"
              />
            </template>

            <template #default> Создать заказ </template>
          </YButton>
        </div>
      </div>

      <ModalAddOrder
        data-testid="OrderSuppliers-Modal-AddOrder"
        :open="state.isShowModalCreate"
        @unmount-close="unmountCloseModal"
        @unmount-create-stock-order="unmountCreateStockOrder"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { orderSuppliersTour } from './order-suppliers.tour';
import {
  ModelStockOrder,
  WarehouseReadinessDateFilterEnum
} from '@pksep/zod-shared';
import { reactive, computed, onMounted, defineAsyncComponent } from 'vue';
import { useRouter } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import useOrderSuppliersTable from '@/components/Sclad/OrderSuppliers/extensions/use-order-suppliers-table';
import OrderSuppliersTable from '@/components/Sclad/OrderSuppliers/OrderSuppliersTable.vue';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import Chip from '@/UI/Chips/Chip.vue';
import { IOrderSuppliersRouteProps } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import { getWarehouseReadinessDateFilterByActiveState } from '@/utils/filters/warehouse-readiness-date-filter';
import { WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS } from '@/utils/permissions/permission-policies';

const ModalAddOrder = defineAsyncComponent(
  () => import('@/components/Sclad/OrderSuppliers/ModalAddOrder.vue')
);

const props = defineProps<IOrderSuppliersRouteProps>();
const router = useRouter();

const {
  state: stateOrderSuppliersTable,
  range,
  handleRange,
  switchType,
  selecteSwitchLabel,
  unmountSwitch,
  fetchOrderSuppliers,
  callPagination: callPaginationOrderSuppliers,
  addOrderSupplyByStockOrder,
  unmountArchiveStockOrder,
  unmountSearch,
  unmountChangeStatus,
  resetFilters,
  unmountWarehouseReadinessDateFilter
} = useOrderSuppliersTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          return await calle();
        } finally {
          stateOrderSuppliersTable.loader = false;
        }
      };
    }
  },
  filters: {
    type: props.type ? Number(props.type) : undefined,
    q: props.q,
    rangeStart: props.rangeStart
      ? new Date(props.rangeStart)
      : props.rangeStart === null
        ? null
        : undefined,
    rangeEnd: props.rangeEnd
      ? new Date(props.rangeEnd)
      : props.rangeEnd === null
        ? null
        : undefined,
    status: props.status
      ? Array.isArray(props.status)
        ? props.status
        : [props.status]
      : undefined,
    warehouseReadinessDateFilter: props.warehouseReadinessDateFilter
  }
});

const state = reactive<{
  isShowModalCreate: boolean;
  filterResetKey: number;
}>({
  isShowModalCreate: false,
  filterResetKey: 0
});

const disabledFilters = computed(
  () => stateOrderSuppliersTable.loader || stateOrderSuppliersTable.isPagination
);

/**
 * Определяет, находится ли страница в исходном состоянии фильтров.
 */
const isResetFiltersDisabled = computed(() => {
  // Получаем текущую дату для сравнения с исходным диапазоном календаря.
  const today = new Date();
  // Проверяем, что начало диапазона соответствует текущему дню.
  const isDefaultStartDate =
    range.value?.start?.toDateString() === today.toDateString();
  // Проверяем, что конец диапазона соответствует текущему дню.
  const isDefaultEndDate =
    range.value?.end?.toDateString() === today.toDateString();

  // Блокируем сброс во время загрузки или при полностью исходных фильтрах.
  return (
    disabledFilters.value ||
    (!stateOrderSuppliersTable.searchString &&
      !stateOrderSuppliersTable.status?.length &&
      stateOrderSuppliersTable.warehouseReadinessDateFilter ===
        WarehouseReadinessDateFilterEnum.all &&
      isDefaultStartDate &&
      isDefaultEndDate)
  );
});

/**
 * Переключает фильтр несоответствия требуемой складской дате.
 * @param isActive Новое состояние Chip.
 */
const handleWarehouseReadinessDateFilter = (isActive: boolean): void => {
  // Преобразуем состояние Chip в значение фильтра API и URL.
  unmountWarehouseReadinessDateFilter(
    getWarehouseReadinessDateFilterByActiveState(isActive)
  );
};

/**
 * Сбрасывает фильтры страницы к исходным значениям.
 */
const handleResetFilters = async (): Promise<void> => {
  // Перемонтируем таблицу, чтобы очистить локальное значение строки поиска.
  state.filterResetKey += 1;
  // Запускаем единый сброс состояния, URL и данных таблицы.
  await resetFilters();
};

const unmountCloseModal = (): void => {
  state.isShowModalCreate = false;
};

const unmountCreateStockOrder = async (
  stockOrder: ModelStockOrder
): Promise<void> => {
  addOrderSupplyByStockOrder(stockOrder);
};

const handleOpenModalCreate = (): void => {
  state.isShowModalCreate = true;
};

/** Открывает список заявок напрямую со страницы заказов. */
const handleOpenPurchaseRequests = (): void => {
  void router.push({ name: 'material-purchase-requests' });
};

const handleSwitch = (choosed: ISwitchEmitItem<number>): void => {
  unmountSwitch(choosed);
};

/**
 * Повторно загружает текущую страницу заказов поставщиков после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton до завершения повторного запроса.
  stateOrderSuppliersTable.loader = true;

  // Повторяем запрос с сохраненными фильтрами и текущей страницей.
  await fetchOrderSuppliers();
};

onMounted(async () => {
  stateOrderSuppliersTable.loader = true;
  await fetchOrderSuppliers();
});
const { startThisTour } = useTour('order-suppliers-tour', orderSuppliersTour);
</script>

<style scoped>
.order-suppliers__filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.order-suppliers__main,
.order-suppliers__content,
.order-suppliers__table-wrapper {
  display: flex;
  flex-direction: column;
}

.order-suppliers__main {
  max-width: 1240px;
  min-width: 0;
  gap: 15px;
}

.order-suppliers .order-suppliers__switch {
  width: max-content;
}

:deep(.order-suppliers__calendar button button) {
  padding: 0;
  min-height: auto;
}

.order-suppliers__table-wrapper {
  min-width: 0;
  gap: 15px;
  padding: 10px;
  background-color: var(--surface-overlay);
  border-radius: 10px;
  border: 0.5px solid var(--border-table);
}

/* Полоса прокрутки с зазором занимает 9 px внутри правого отступа 10 px. */
.order-suppliers__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding-right: 1px;
}

.order-suppliers__table {
  height: calc(100vh - 355px);
}

/* Широкие столбцы прокручиваются внутри таблицы и не вытесняют полосу прокрутки. */
.order-suppliers__table :deep(.scroll-wrapper__horizont-wrapper) {
  min-width: 0;
}

.order-suppliers__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}
</style>
