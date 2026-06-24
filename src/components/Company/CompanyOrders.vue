<template>
  <div class="company_orders" :data-testid="props.dataTestid">
    <h4 :data-testid="`${props.dataTestid}-Title`">Поставки/покупки</h4>
    <FilterOrders
      :data-testid="`${props.dataTestid}-FilterOrders`"
      :type="props.type"
    />
    <YFilterTag
      class="company_orders__filter"
      title="Статус:"
      :data-testid="`${props.dataTestid}-FilterType`"
      :options="deliveryStatusFilterOptions"
      :selected-values="state.statuses"
      @change="handleChangeStatus"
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
            :data-testid="`${props.dataTestid}-Thead-Index`"
          >
            №
          </YTableTh>

          <YTableTh
            class="table-yui-kit__th colored"
            width="140"
            :data-testid="`${props.dataTestid}-Thead-NumberOrder`"
          >
            Номер заказа
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="140"
            :data-testid="`${props.dataTestid}-Thead-DateComing`"
          >
            Планируемая дата прихода
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="135"
            :data-testid="`${props.dataTestid}-Thead-DateOrder`"
          >
            Дата заказа
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="140"
            :data-testid="`${props.dataTestid}-Thead-Sum`"
          >
            Сумма, руб
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="100"
            :data-testid="`${props.dataTestid}-Thead-Check`"
          >
            Счет
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="100"
            :data-testid="`${props.dataTestid}-Thead-Count`"
          >
            Кол-во позиций
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="100"
            :data-testid="`${props.dataTestid}-Thead-Description`"
          >
            Примечание
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="105"
            :data-testid="`${props.dataTestid}-Thead-Status`"
          >
            Статус
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #search>
        <YSearch
          v-model="state.searchString"
          placeholder="Поиск по номеру счета и заказа"
          show-history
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
import { EnumCompanyType, EnumStatusOrder } from '@pksep/zod-shared';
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

/**
 * Проверяет, проходит ли поставка фильтр по статусам.
 */
const isMatchedDeliveryStatus = (
  delivery: IModelDeliveriesExtended
): boolean => {
  if (!state.statuses.length) {
    return true;
  }

  return delivery.status_computed
    ? state.statuses.includes(delivery.status_computed)
    : false;
};

/**
 * Проверяет, подходит ли поставка под строку поиска
 * по частичному номеру счета и номеру заказа.
 */
const isMatchedDelivery = (
  delivery: IModelDeliveriesExtended,
  searchString: string
): boolean => {
  if (!searchString.trim()) {
    return true;
  }

  const normalizedSearchString = searchString.trim().toLowerCase();

  return [delivery.number_check, delivery.number_order].some(value =>
    String(value || '')
      .toLowerCase()
      .includes(normalizedSearchString)
  );
};

const filteredDeliveries = computed(() => {
  const deliveries = [...state.deliveries];

  return deliveries
    .filter(delivery => isMatchedDeliveryStatus(delivery))
    .filter(delivery => isMatchedDelivery(delivery, state.searchString));
});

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

table.table-yui-kit {
  & thead.table-yui-kit__thead {
    & th.table-yui-kit__th {
      font-weight: 700;
      font-size: 14px;
      line-height: 16.94px;
      text-align: center;
      padding: 0;
    }
  }

  & tbody.table-yui-kit__tbody {
    &.table-file-body {
      display: table-row-group;
      height: auto;
    }

    & td.table-yui-kit__td {
      padding: 8px 10px;
      vertical-align: middle;
    }
  }
}

:deep(tr.company_orders__row_selected td.table-yui-kit__td) {
  background: var(--button-neutral-color);
}

.table__td-center {
  justify-items: center;
}
</style>
