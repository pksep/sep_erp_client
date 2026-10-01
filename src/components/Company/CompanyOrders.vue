<template>
  <div class="company_orders" :data-testid="props.dataTestid">
    <h4 :data-testid="`${props.dataTestid}-Title`">Поставки/покупки</h4>
    <FilterOrders
      :data-testid="`${props.dataTestid}-FilterOrders`"
      :type="props.type"
      data-tour-id="CompanyOrders-Filter-Filtr1-1"
    />
    <YFilterTag
      class="company_orders__filter"
      title="Статус:"
      :data-testid="`${props.dataTestid}-FilterType`"
      :options="deliveryStatusFilterOptions"
      :selected-values="state.statuses"
      @change="handleChangeStatus"
      data-tour-id="CompanyOrders-Filter-Status-2"
    />

    <YTable
      class="company_orders__table"
      :data-testid="`${props.dataTestid}-Table`"
    >
      <template #head>
        <YHeadTableRow class="select-attachment__head-row">
          <YTableTh
            class="table-yui-kit__th colored center"
            width="70"
            :class="{
              'selected-th':
                props.selectedExcelColumns?.has('deliveries.number')
            }"
            :data-testid="`${props.dataTestid}-Thead-Index`"
            data-tour-id="CompanyOrders-Column-Element-1"
          >
            №
          </YTableTh>

          <YTableTh
            class="table-yui-kit__th colored"
            width="140"
            :class="{
              'selected-th': props.selectedExcelColumns?.has('deliveries.order')
            }"
            :data-testid="`${props.dataTestid}-Thead-NumberOrder`"
            data-tour-id="CompanyOrders-Column-NomerZakaza-2"
          >
            Номер заказа
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="140"
            :class="{
              'selected-th': props.selectedExcelColumns?.has(
                'deliveries.comingDate'
              )
            }"
            :data-testid="`${props.dataTestid}-Thead-DateComing`"
            data-tour-id="CompanyOrders-Column-PlaniruemayaDataPrihoda-3"
          >
            Планируемая дата прихода
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="135"
            :class="{
              'selected-th': props.selectedExcelColumns?.has(
                'deliveries.orderDate'
              )
            }"
            :data-testid="`${props.dataTestid}-Thead-DateOrder`"
            data-tour-id="CompanyOrders-Column-DataZakaza-4"
          >
            Дата заказа
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="140"
            :class="{
              'selected-th': props.selectedExcelColumns?.has('deliveries.sum')
            }"
            :data-testid="`${props.dataTestid}-Thead-Sum`"
            data-tour-id="CompanyOrders-Column-SummaRub-5"
          >
            Сумма, руб
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="100"
            :class="{
              'selected-th':
                props.selectedExcelColumns?.has('deliveries.invoice')
            }"
            :data-testid="`${props.dataTestid}-Thead-Check`"
            data-tour-id="CompanyOrders-Column-Schet-6"
          >
            Счет
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="100"
            :class="{
              'selected-th': props.selectedExcelColumns?.has('deliveries.count')
            }"
            :data-testid="`${props.dataTestid}-Thead-Count`"
            data-tour-id="CompanyOrders-Column-KolVoPozicii-7"
          >
            Кол-во позиций
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="100"
            :class="{
              'selected-th': props.selectedExcelColumns?.has(
                'deliveries.description'
              )
            }"
            :data-testid="`${props.dataTestid}-Thead-Description`"
            data-tour-id="CompanyOrders-Column-Primechanie-8"
          >
            Примечание
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="105"
            :class="{
              'selected-th':
                props.selectedExcelColumns?.has('deliveries.status')
            }"
            :data-testid="`${props.dataTestid}-Thead-Status`"
            data-tour-id="CompanyOrders-Column-Status-9"
          >
            Статус
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #search>
        <YSearch
          v-model="state.searchString"
          class="company-orders__search"
          placeholder="Поиск по номеру счета и заказа"
          show-history
          data-tour-id="CompanyOrders-Filter-PoiskPoNomeruSchetaIZakaza-3"
        />
      </template>

      <template #body>
        <YTableRow
          v-for="(delivery, index) in filteredDeliveries"
          :key="delivery.id || `${delivery.number_order}-${index}`"
          class="table-yui-kit__tr"
          :class="{
            company_orders__row_selected:
              state.selectedDeliveryId === delivery.id
          }"
          :data-testid="`${props.dataTestid}-Tbody-Row-${index}`"
          @click="handleClickRow(delivery)"
        >
          <YTableTd
            class="table-yui-kit__td center"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-Index`"
          >
            {{ index + 1 }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-NumberOrder`"
          >
            {{ delivery.number_order || '-' }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-DateComing`"
          >
            {{ getLocalDate(delivery.date_shipments, '-') }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-DateOrder`"
          >
            {{ getLocalDate(delivery.createdAt, '-') }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-Sum`"
          >
            {{ delivery.count ?? '-' }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-Check`"
          >
            {{ delivery.number_check || '-' }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td center"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-Count`"
          >
            {{ getDeliveryPositionsCount(delivery) }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-Description`"
          >
            {{ delivery.description || '-' }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td table__td-center"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-Status`"
          >
            <YBadges
              v-if="getDeliveryStatus(delivery) !== '-'"
              class="badge"
              disabled
              readonly
              :data-testid="`${props.dataTestid}-StatusOrder-Badges`"
              :text="getDeliveryStatus(delivery)"
              :type="getDeliveryStatusBadgeType(delivery)"
            />
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>
  </div>
</template>

<script setup lang="ts">
import FilterOrders from '@/components/Company/FilterOrders.vue';
import { computed, reactive, watch } from 'vue';
import type { ICompanyOrdersProps } from '@/components/Company/interfaces/interface';
import type { IModelDeliveriesExtended } from '@/api/interface/delivery.interface';
import {
  EnumCompanyType,
  EnumStatusOrder,
  CompanyDeliveryFilters,
  CompanyDeliveryFiltersSchema,
  matchesCompanyDelivery
} from '@pksep/zod-shared';
import { getDeliveryStatusBadge } from '@/utils/deliveries/get-delivery-status-badge.utils';
import { deliveryStatusFilterOptions } from '@/utils/deliveries/delivery-status-filter-options.utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import useDelivery from '@/api/delivery';

const props = withDefaults(defineProps<ICompanyOrdersProps>(), {
  type: () => [EnumCompanyType.provider, EnumCompanyType.buyer],
  companyId: null,
  refreshKey: 0,
  dataTestid: 'CompanyOrders'
});

const emit = defineEmits<{
  (
    e: 'unmount-select-delivery',
    delivery: IModelDeliveriesExtended | null
  ): void;
}>();

const { fetchDeliveryOrdersByCompany } = useDelivery();
const exportFilters = defineModel<CompanyDeliveryFilters>('exportFilters', {
  default: () => CompanyDeliveryFiltersSchema.parse({})
});

const state = reactive({
  searchString: '',
  statuses: [] as EnumStatusOrder[],
  deliveries: [] as IModelDeliveriesExtended[],
  selectedDeliveryId: null as number | null
});

/**
 * Возвращает количество позиций внутри поставки.
 */
const getDeliveryPositionsCount = (
  delivery: IModelDeliveriesExtended
): number | string => {
  if (
    delivery.positions_count !== undefined &&
    delivery.positions_count !== null
  ) {
    return delivery.positions_count;
  }

  if (!Array.isArray(delivery.delivery_position_list)) {
    return '-';
  }

  return delivery.delivery_position_list.length;
};

const getStatusBadge = (delivery: IModelDeliveriesExtended) =>
  getDeliveryStatusBadge(delivery.status_computed);

const getDeliveryStatus = (delivery: IModelDeliveriesExtended): string =>
  getStatusBadge(delivery).statusValue || '-';

const getDeliveryStatusBadgeType = (delivery: IModelDeliveriesExtended) =>
  getStatusBadge(delivery).badgeType;

/**
 * Обновляет выбранные значения фильтра статусов.
 */
const handleChangeStatus = (values: EnumStatusOrder[]): void => {
  state.statuses = values;
};

/**
 * Обрабатывает выбор строки поставки.
 * @param delivery
 */
const handleClickRow = (delivery: IModelDeliveriesExtended): void => {
  if (state.selectedDeliveryId === delivery.id) {
    state.selectedDeliveryId = null;
    return;
  }

  state.selectedDeliveryId = delivery.id;
};

const filteredDeliveries = computed(() => {
  const deliveries = [...state.deliveries];
  return deliveries.filter(delivery =>
    matchesCompanyDelivery(delivery, {
      searchString: state.searchString,
      statuses: state.statuses
    })
  );
});

// Экспорт использует те же фильтры; строки таблицы на сервер не отправляются.
watch(
  () => ({ searchString: state.searchString, statuses: [...state.statuses] }),
  value => {
    exportFilters.value = value;
  },
  { immediate: true }
);

const fetchDeliveries = async (): Promise<void> => {
  if (!props.companyId) {
    state.deliveries = [];
    state.selectedDeliveryId = null;
    return;
  }

  state.deliveries = await fetchDeliveryOrdersByCompany(
    props.companyId,
    state.searchString,
    state.statuses
  );

  if (state.selectedDeliveryId) {
    emit(
      'unmount-select-delivery',
      state.deliveries.find(
        delivery => delivery.id === state.selectedDeliveryId
      ) || null
    );
  }
};

watch(
  () => state.selectedDeliveryId,
  () => {
    emit(
      'unmount-select-delivery',
      filteredDeliveries.value.find(
        delivery => delivery.id === state.selectedDeliveryId
      ) || null
    );
  }
);

watch(
  filteredDeliveries,
  deliveries => {
    if (
      state.selectedDeliveryId &&
      !deliveries.some(delivery => delivery.id === state.selectedDeliveryId)
    ) {
      state.selectedDeliveryId = null;
    }
  },
  {
    deep: true
  }
);

watch(
  [
    () => props.companyId,
    () => props.refreshKey,
    () => state.searchString,
    () => state.statuses
  ],
  async () => {
    await fetchDeliveries();
  },
  {
    deep: true,
    immediate: true
  }
);
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.company_orders {
  display: grid;
  gap: 15px;
}

.company_orders__search {
  max-width: 420px;
}

.company_orders__table {
  max-height: 512px;
  overflow-y: auto;
}

.company_orders__empty {
  text-align: center;
  color: var(--text-light-color);
}

h4 {
  margin: 0 0;
  font-weight: 400;
  font-size: 18px;
  line-height: 21.78px;
}

.table-yui-kit__th {
  height: 66px;
}

.table-yui-kit__td {
  height: 40px;
}

.table__td-center {
  justify-items: center;
}

.company-orders__search {
  max-width: 470px;
}
</style>
