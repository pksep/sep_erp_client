<template>
  <YTable
    class="deliveries-by-company-table"
    :class="{ 'deliveries-by-company-table_empty': !props.deliveries.length }"
    :data-testid="props.dataTestid"
  >
    <template #head>
      <YHeadTableRow class="deliveries-by-company-table__head-row">
        <YTableTh
          class="table-yui-kit__th colored deliveries-by-company-table__th deliveries-by-company-table__th_checkbox"
          data-tour-id="DeliveriesByCompanyTable-Column-Stolbec1-1"
        />
        <YTableTh
          class="table-yui-kit__th colored center deliveries-by-company-table__th deliveries-by-company-table__th_number-order"
          data-tour-id="DeliveriesByCompanyTable-Column-Zakaza-2"
        >
          № Заказа
        </YTableTh>
        <YTableTh
          class="table-yui-kit__th colored center deliveries-by-company-table__th deliveries-by-company-table__th_date-create"
          data-tour-id="DeliveriesByCompanyTable-Column-DataSozdaniya-3"
        >
          Дата создания заказа
        </YTableTh>
        <YTableTh
          class="table-yui-kit__th colored center deliveries-by-company-table__th deliveries-by-company-table__th_number-check"
          data-tour-id="DeliveriesByCompanyTable-Column-SchetaIData-4"
        >
          № счёта и дата
        </YTableTh>
        <YTableTh
          class="table-yui-kit__th colored center deliveries-by-company-table__th deliveries-by-company-table__th_sum"
          data-tour-id="DeliveriesByCompanyTable-Column-SummaRub-5"
        >
          Сумма, руб
        </YTableTh>
        <YTableTh
          class="table-yui-kit__th colored center deliveries-by-company-table__th deliveries-by-company-table__th_date-shipments"
          data-tour-id="DeliveriesByCompanyTable-Column-PlaniruemayaDataPrihoda-6"
        >
          Планируемая дата прихода
        </YTableTh>
        <YTableTh
          class="table-yui-kit__th colored center deliveries-by-company-table__th deliveries-by-company-table__th_status"
          data-tour-id="DeliveriesByCompanyTable-Column-Status-7"
        >
          Статус
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="deliveries-by-company-table__search"
        data-tour-id="DeliveriesByCompanyTable-Filter-PoiskPoNomeruZakazaIMaterialu-1"
        height="40px"
        placeholder="Поиск по обозначению, наименованию и номеру заказа"
        show-history
      />
    </template>

    <template #body>
      <YTableRow
        v-for="delivery in props.deliveries"
        :key="delivery.id"
        class="table-yui-kit__tr"
        @click="toggleSelectedDelivery(delivery)"
      >
        <YTableTd class="table-yui-kit__td">
          <div
            class="deliveries-by-company-table__checkbox-wrapper"
            @click.stop
          >
            <YCheckbox
              size="small"
              :modelValue="state.selectedDeliveryId === delivery.id"
              @update:modelValue="toggleSelectedDelivery(delivery)"
            />
          </div>
        </YTableTd>
        <YTableTd class="table-yui-kit__td">
          {{ delivery.number_order || '-' }}
        </YTableTd>
        <YTableTd class="table-yui-kit__td center">
          {{ getLocalDate(delivery.createdAt, '-') }}
        </YTableTd>
        <YTableTd class="table-yui-kit__td center">
          {{ getNumberCheckWithDate(delivery) }}
        </YTableTd>
        <YTableTd class="table-yui-kit__td center">
          {{ delivery.count ?? '-' }}
        </YTableTd>
        <YTableTd class="table-yui-kit__td center">
          {{ getLocalDate(delivery.date_shipments, '-') }}
        </YTableTd>
        <YTableTd class="table-yui-kit__td center table__td-center">
          <YBadges
            v-if="getStatusLabel(delivery)"
            disabled
            :text="getStatusLabel(delivery)"
            :type="getStatusBadgeType(delivery)"
          />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import type { IModelDeliveriesExtended } from '@/api/interface/delivery.interface';
import { getDeliveryStatusBadge } from '@/utils/deliveries/get-delivery-status-badge.utils';
import type { IDataTestidProp } from '@/utils/types/types';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { reactive, watch } from 'vue';

const props = withDefaults(
  defineProps<
    {
      deliveries: IModelDeliveriesExtended[];
      searchString?: string;
    } & IDataTestidProp
  >(),
  {
    dataTestid: 'DeliveriesByCompanyTable',
    searchString: ''
  }
);

const emit = defineEmits<{
  (e: 'unmount-select', delivery: IModelDeliveriesExtended | null): void;
  (e: 'unmount-search', searchString: string): void;
}>();

const state = reactive<{
  selectedDeliveryId: number | null;
  searchString: string;
}>({
  selectedDeliveryId: null,
  searchString: ''
});

const getStatusBadge = (delivery: IModelDeliveriesExtended) =>
  getDeliveryStatusBadge(delivery.status_computed);

const getStatusLabel = (delivery: IModelDeliveriesExtended): string | null =>
  getStatusBadge(delivery).statusValue || null;

const getStatusBadgeType = (delivery: IModelDeliveriesExtended) =>
  getStatusBadge(delivery).badgeType;

const getNumberCheckWithDate = (delivery: IModelDeliveriesExtended): string => {
  const numberCheck = delivery.number_check || '-';
  const createdAt = getLocalDate(delivery.createdAt, '-');

  return `${numberCheck} / ${createdAt}`;
};

const toggleSelectedDelivery = (delivery: IModelDeliveriesExtended): void => {
  if (state.selectedDeliveryId === delivery.id) {
    state.selectedDeliveryId = null;
    emit('unmount-select', null);
    return;
  }

  state.selectedDeliveryId = delivery.id;
  emit('unmount-select', delivery);
};

watch(
  () => state.searchString,
  searchString => {
    emit('unmount-search', searchString.trim());
  }
);

watch(
  () => props.searchString,
  searchString => {
    if (state.searchString !== searchString) {
      state.searchString = searchString;
    }
  }
);

watch(
  () => props.deliveries,
  deliveries => {
    if (
      state.selectedDeliveryId &&
      !deliveries.some(delivery => delivery.id === state.selectedDeliveryId)
    ) {
      state.selectedDeliveryId = null;
      emit('unmount-select', null);
    }
  },
  {
    deep: true
  }
);
</script>

<style scoped>
.deliveries-by-company-table {
  max-height: 345px;
  overflow-y: auto;
}

.deliveries-by-company-table__search {
  max-width: 471px;
}

.deliveries-by-company-table_empty:not(:focus-within) {
  /* YTable резервирует высоту для истории поиска при монтировании. */
  --scroll-wrapper-min-height: 0px !important;
  min-height: 0 !important;
}

th.deliveries-by-company-table__th {
  height: 66px;
}

.deliveries-by-company-table__th_checkbox {
  width: 26px;
}

.deliveries-by-company-table__th_number-order {
  width: clamp(150px, 330px, 100%);
}

.deliveries-by-company-table__th_date-create {
  width: 90px;
}

.deliveries-by-company-table__th_number-check {
  width: 100px;
}

.deliveries-by-company-table__th_sum {
  width: 80px;
}

.deliveries-by-company-table__th_date-shipments {
  width: 130px;
}

.deliveries-by-company-table__th_status {
  width: 100px;
}

.deliveries-by-company-table__th_number
  .deliveries-by-company-table__checkbox-wrapper {
  display: flex;
  justify-content: center;
}

.table__td-center {
  justify-items: center;
}
</style>
