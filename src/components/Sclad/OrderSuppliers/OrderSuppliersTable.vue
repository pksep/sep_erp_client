<template>
  <YTable
    class="order-suppliers-table"
    :data-testid="`${props.dataTestid}`"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="order-suppliers-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_number"
          data-tour-id="OrderSuppliersTable-Column-Zakaza-1"
          :data-testid="`${props.dataTestid}-HeadRow-ThNumber`"
        >
          № Заказа
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_date-create"
          data-tour-id="OrderSuppliersTable-Column-DataSozdaniya-2"
          :data-testid="`${props.dataTestid}-HeadRow-ThDateCreate`"
        >
          Дата создания
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_name"
          data-tour-id="OrderSuppliersTable-Column-Postavschik-3"
          :data-testid="`${props.dataTestid}-HeadRow-ThName`"
        >
          Поставщик
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_number-bill"
          data-tour-id="OrderSuppliersTable-Column-SchetaIData-4"
          :data-testid="`${props.dataTestid}-HeadRow-ThNumberBill`"
        >
          № счета и дата
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_sum"
          data-tour-id="OrderSuppliersTable-Column-SummaRub-5"
          :data-testid="`${props.dataTestid}-HeadRow-ThSum`"
        >
          Сумма, руб
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_date-coming"
          data-tour-id="OrderSuppliersTable-Column-Stolbec6-6"
          :data-testid="`${props.dataTestid}-HeadRow-ThDateComing`"
        >
          {{ labelDate }}
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_status"
          data-tour-id="OrderSuppliersTable-Column-Status-7"
          :data-testid="`${props.dataTestid}-HeadRow-ThStatus`"
        >
          Статус
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchValue"
        class="order-suppliers-table__search"
        data-tour-id="OrderSuppliersTable-Filter-PoiskPoOboznacheniyuNaimenovaniyuINomeruZakaza-1"
        placeholder="Поиск по обозначению, наименованию и номеру заказа"
        show-history
        :data-testid="`${props.dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow v-for="l in 25" :key="l" class="order-suppliers-table__row">
          <YTableTd v-for="i in 7" :key="i" class="order-suppliers-table__td">
            <YSkeleton class="order-suppliers-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <OrderTooltip
          v-for="item in items"
          :key="item.id"
          :data-testid="`${props.dataTestid}-Tooltip${item.id}`"
          :description="item.description"
          :items="item.tooltips"
          :type="item.tooltipType"
        >
          <template #default="{ handleMouseLeave, handleMouseEnter }">
            <YTableRow
              class="order-suppliers-table__row"
              :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row`"
              @dblclick="handleDoubleClick(item)"
              @mouseenter="handleMouseEnter"
              @mouseleave="handleMouseLeave"
            >
              <!-- № Заказа -->
              <YTableTd
                class="order-suppliers-table__td"
                :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdNumber`"
              >
                {{ item.numberOrder }}
              </YTableTd>

              <!-- Дата создания -->
              <YTableTd
                class="order-suppliers-table__td center"
                :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdDateCreate`"
              >
                {{ item.dateCreation }}
              </YTableTd>

              <!-- Наименование поставщика -->
              <YTableTd
                v-if="item.type === EnumOrderSuppliers.provider"
                v-permission-disabled="COMPANIES_VIEW_PERMISSION"
                class="order-suppliers-table__td link"
                :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdName`"
                @click="handleClickName(item)"
              >
                {{ item.name }}
              </YTableTd>

              <YTableTd
                v-else
                class="order-suppliers-table__td"
                :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdName`"
              >
                <YBadges
                  disabled
                  :text="item.name"
                  :type="item.nameBadgesStatus"
                />
              </YTableTd>

              <!-- № счета и дата -->
              <YTableTd
                class="order-suppliers-table__td center"
                :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdNumberBill`"
              >
                {{ item.numberBill }}
              </YTableTd>

              <!-- Сумма, руб -->
              <YTableTd
                class="order-suppliers-table__td order-suppliers-table__td_center"
                :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdSum`"
              >
                {{ item.sum }}
              </YTableTd>

              <!-- Планируемая дата прихода -->
              <YTableTd
                class="order-suppliers-table__td center"
                :class="{
                  'order-suppliers-table__td_warehouse-readiness-date_attention':
                    isWarehouseReadinessDateNeedsAttention(
                      item.dateArrival,
                      true
                    )
                }"
                :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdDateComing`"
              >
                {{ item.dateArrival }}
              </YTableTd>

              <!-- Статус -->
              <YTableTd
                class="order-suppliers-table__td table__td-center"
                :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdStatus`"
              >
                <YBadges
                  class="order-suppliers-table__badges"
                  disabled
                  :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdStatus-Badges`"
                  :text="item.status"
                  :type="item.badgesStatus"
                />
              </YTableTd>
            </YTableRow>
          </template>
        </OrderTooltip>
      </template>

      <YTableRow v-if="isPaginating" class="order-suppliers-table__row">
        <YTableTd v-for="i in 7" :key="i" class="order-suppliers-table__td">
          <YSkeleton class="order-suppliers-table__skeleton" />
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalProviderOrderSupply
          :data-testid="`${props.dataTestid}-Modal-Provider`"
          :delivery-id="state.selectedId"
          :open="state.isShowProviderModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalWorker
          :archive-permission="WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS.archive"
          :data-testid="`${props.dataTestid}-Modal-Worker`"
          :open="state.isShowOrdersModal"
          :stock-order-id="state.selectedId"
          @unmount-close="unmountCloseModal"
          @unmount-delete-stock-order="unmountDeleteStockOrder"
        />

        <ModalCompany
          :id="state.selectedId"
          view-only
          :data-testid="`${props.dataTestid}-Modal-Company`"
          :open="state.isShowCompanyModal"
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import OrderTooltip from '@/components/Sclad/Order/OrderTooltip.vue';
import { EnumOrderSuppliers } from '@/components/Sclad/OrderSuppliers/enum';
import {
  IOrderSuppliersItem,
  IOrderSuppliersTableEmit
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import { useWarehouseReadinessDateAttention } from '@/extensions/use-warehouse-readiness-date-attention';
import { ITableLoadProps, ITableProps } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { ModelStockOrder } from '@pksep/zod-shared';
import { computed, defineAsyncComponent, reactive } from 'vue';
import {
  COMPANIES_VIEW_PERMISSION,
  WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS
} from '@/utils/permissions/permission-policies';
import { usePermissionsStore } from '@/stores/permissions';

const ModalWorker = defineAsyncComponent(
  () => import('@/components/Sclad/ModalWorker.vue')
);
const ModalCompany = defineAsyncComponent(
  () => import('@/components/Company/ModalCompany.vue')
);
const ModalProviderOrderSupply = defineAsyncComponent(
  () => import('@/components/Sclad/OrderSuppliers/ModalProviderOrderSupply.vue')
);

const { isWarehouseReadinessDateNeedsAttention } =
  useWarehouseReadinessDateAttention();
const permissionsStore = usePermissionsStore();

defineOptions({
  name: 'OrderSuppliersTable'
});

const props = withDefaults(
  defineProps<
    {
      type: number;
      items: IOrderSuppliersItem[];
      isErrorFetch?: boolean;
    } & IDataTestidProp &
      ITableLoadProps &
      ITableProps
  >(),
  {
    type: 3,
    dataTestid: 'OrderSuppliersTable',
    searchValue: '',
    isLoading: false,
    isPaginating: false,
    isErrorFetch: false
  }
);

const emit = defineEmits<IOrderSuppliersTableEmit>();

/**
 * Запрашивает повторную загрузку заказов поставщика у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими фильтрами и страницей.
  emit('unmount-refresh');
};

const state = reactive<{
  selectedId: number | null;
  isShowOrdersModal: boolean;
  isShowCompanyModal: boolean;
  isShowProviderModal: boolean;
  searchValue: string;
}>({
  selectedId: null,
  isShowOrdersModal: false,
  isShowCompanyModal: false,
  isShowProviderModal: false,
  searchValue: props.searchValue
});

const isWarehouseDate = computed<boolean>(() => {
  return props.type !== 2;
});

const labelDate = computed(() => {
  if (!isWarehouseDate.value) return 'Планируемая дата прихода';

  return 'Дата требуемой готовности склада';
});

/**
 * Обрабатывает закрытие модального окна
 */
const unmountCloseModal = (): void => {
  state.isShowOrdersModal = false;
  state.isShowCompanyModal = false;
  state.isShowProviderModal = false;
};

/**
 * Обрабатывает событие скролла таблицы
 * @param event
 */
const unmountScroll = (event: Event): void => emit('unmount-scroll', event);

/**
 * Обрабатывает событие архивирования заказа
 * @param id
 */
const unmountDeleteStockOrder = (stockOrder: ModelStockOrder): void => {
  emit('unmount-delete-stock-order', stockOrder.id);
  unmountCloseModal();
};

/**
 * Обрабатывает событие поиска
 * @param value
 */
const unmountSearch = (value: string): void => {
  emit('unmount-search', value);
};

/**
 * Обрабатывает двойной клик.
 * Открывает карточку поставщика либо существующую карточку заказа склада.
 * @param item Строка выбранного заказа.
 */
const handleDoubleClick = (item: IOrderSuppliersItem): void => {
  // Закрываем карточку компании, если первый клик пришёлся на её название.
  unmountCloseModal();
  state.selectedId = item.id;

  // Для поставки используем её id, а не идентификатор компании.
  state.isShowProviderModal = item.type === EnumOrderSuppliers.provider;
  if (item.type === EnumOrderSuppliers.stock) {
    state.isShowOrdersModal = true;
  }
};

const handleClickName = (item: IOrderSuppliersItem): void => {
  // Не открываем карточку поставщика без права просмотра компаний.
  if (!permissionsStore.canRequirement(COMPANIES_VIEW_PERMISSION)) return;

  if (item.type === EnumOrderSuppliers.provider) {
    state.selectedId = item.companyId;
    state.isShowCompanyModal = true;
  }
};
</script>

<style scoped>
th.order-suppliers-table__th {
  --th-horizontal-padding: 2px;
  height: 66px;
}
.order-suppliers-table__th_number {
  width: 140px;
}

.order-suppliers-table__th_number-bill,
.order-suppliers-table__th_date-create,
.order-suppliers-table__th_sum,
.order-suppliers-table__th_date-coming,
.order-suppliers-table__th_status {
  width: 100px;
}

.order-suppliers-table__th_status {
  width: 104px;
}

.order-suppliers-table__th_name {
  width: 300px;
}

.order-suppliers-table__th,
.order-suppliers-table__td {
  hyphens: auto;
}

.order-suppliers-table__td {
  height: 40px;
}

.order-suppliers-table__search {
  max-width: 580px;
}

.order-suppliers-table__td_center {
  text-align: center;
}

.order-suppliers-table__td_link {
  color: var(--text-link);
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-skip-ink: none;
}

.order-suppliers-table__skeleton {
  min-height: 1lh;
}

.table__td-center {
  justify-items: center;
}

.order-suppliers-table__td_warehouse-readiness-date_attention {
  background-color: var(--table-surface-ban);
  color: var(--status-errorDark);
}
</style>
