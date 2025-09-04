<template>
  <YTable class="table-assembly-orders" :data-testid>
    <template #head>
      <YHeadTableRow
        class="table-assembly-orders__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_number-order"
          :data-testid="`${dataTestid}-HeadRow-NumberOrder`"
        >
          № заказа
        </YTableTh>

        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_urgency-date"
          :data-testid="`${dataTestid}-HeadRow-UrgencyDate`"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_planned-shipment-date"
          :data-testid="`${dataTestid}-HeadRow-PlannedShipmentDate`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_customer"
          :data-testid="`${dataTestid}-HeadRow-Customer`"
        >
          Заказчик
        </YTableTh>

        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_quantity"
          :data-testid="`${dataTestid}-HeadRow-Quantity`"
        >
          Кол-во
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        class="table-assembly-orders__row table-assembly-orders__row_title"
        :data-testid="`${dataTestid}-ShipmentTitle`"
      >
        <YTableTd
          class="table-assembly-orders__td table-assembly-orders__td_title center"
          colspan="5"
          :data-testid="`${dataTestid}-ShipmentTitle-Title`"
        >
          Заказы покупателя
        </YTableTd>
      </YTableRow>

      <YTableRow
        v-for="item of shipemntOrders"
        class="table-assembly-orders__row"
        :key="item.id"
        :data-testid="`${dataTestid}-ShipmentRow${item.id}`"
      >
        <!-- № заказа -->
        <YTableTd
          class="table-assembly-orders__td"
          :data-testid="`${dataTestid}-ShipmentRow${item.id}-NumberOrder`"
        >
          {{ item.numberOrder }}
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd
          class="table-assembly-orders__td"
          :data-testid="`${dataTestid}-ShipmentRow${item.id}-UrgencyDate`"
        >
          {{ item.dateUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd
          class="table-assembly-orders__td"
          :data-testid="`${dataTestid}-ShipmentRow${item.id}-PlannedShipmentDate`"
        >
          {{ item.dateShipments }}
        </YTableTd>

        <!-- Заказчик -->
        <YTableTd
          class="table-assembly-orders__td"
          :data-testid="`${dataTestid}-ShipmentRow${item.id}-Customer`"
        >
          {{ item.companyName }}
        </YTableTd>

        <!-- Кол-во -->
        <YTableTd
          class="table-assembly-orders__td center"
          :data-testid="`${dataTestid}-ShipmentRow${item.id}-Quantity`"
        >
          {{ item.quantity }}
        </YTableTd>
      </YTableRow>

      <YTableRow
        class="table-assembly-orders__row table-assembly-orders__row_total"
        :data-testid="`${dataTestid}-RowTotal`"
      >
        <YTableTd
          colspan="5"
          class="table-assembly-orders__td table-assembly-orders__td_total center"
          :data-testid="`${dataTestid}-ShipmentTotal-Total`"
        >
          Всего: {{ totalShipmentCount }}
        </YTableTd>
      </YTableRow>

      <YTableRow
        class="table-assembly-orders__row table-assembly-orders__row_title"
        :data-testid="`${dataTestid}-StorageTitle`"
      >
        <YTableTd
          colspan="5"
          class="table-assembly-orders__td table-assembly-orders__td_title center"
          :data-testid="`${dataTestid}-StorageTitle-Title`"
        >
          Заказы склада
        </YTableTd>
      </YTableRow>

      <YTableRow
        v-for="item of storageOrders"
        class="table-assembly-orders__row"
        :key="item.id"
        :data-testid="`${dataTestid}-StorageRow${item.id}`"
      >
        <!-- № заказа -->
        <YTableTd
          colspan="1"
          class="table-assembly-orders__td"
          :data-testid="`${dataTestid}-StorageRow${item.id}-NumberOrder`"
        >
          № {{ item.numberOrder }}
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd
          class="table-assembly-orders__td center"
          :data-testid="`${dataTestid}-StorageRow${item.id}-UrgencyDate`"
          >-</YTableTd
        >

        <!-- Дата плановой отгрузки -->
        <YTableTd
          class="table-assembly-orders__td center"
          :data-testid="`${dataTestid}-StorageRow${item.id}-PlannedShipmentDate`"
          >-</YTableTd
        >

        <!-- Заказчик -->
        <YTableTd
          class="table-assembly-orders__td center"
          :data-testid="`${dataTestid}-StorageRow${item.id}-Customer`"
        >
          {{ 'Склад' }}
        </YTableTd>

        <!-- Кол-во -->
        <YTableTd
          class="table-assembly-orders__td center"
          :data-testid="`${dataTestid}-StorageRow${item.id}-Quantity`"
        >
          {{ item.remainingQuantity }}
        </YTableTd>
      </YTableRow>

      <YTableRow
        class="table-assembly-orders__row table-assembly-orders__row_total"
        :data-testid="`${dataTestid}-StorageTotal`"
      >
        <YTableTd
          colspan="5"
          class="table-assembly-orders__td table-assembly-orders__td_total center"
          :data-testid="`${dataTestid}-StorageTotal-Total`"
        >
          Всего: {{ totalStorageCount }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ITableAssemblyOrdersProps } from '@/components/Assembly/interfaces/interfaces';

defineOptions({
  name: 'TableAssemblyOrdes'
});

withDefaults(defineProps<ITableAssemblyOrdersProps>(), {
  dataTestid: 'TableAssemblyOrders'
});
</script>

<style scoped>
.table-assembly-orders {
  color: var(--black3);
}

th.table-assembly-orders__th {
  height: 66px;
  line-height: 100%;
}
.table-assembly-orders__th_number-order {
  width: 100px;
}

.table-assembly-orders__th_urgency-date,
.table-assembly-orders__th_planned-shipment-date {
  width: 90px;
}

.table-assembly-orders__th_customer {
  width: var(--table-assembly-orders-th-customer-width, 200px);
}

.table-assembly-orders__th_quantity {
  width: 70px;
}

.table-assembly-orders__td {
  --td-vertical-padding: 10.5px;
}
.table-assembly-orders__td_title,
.table-assembly-orders__td_total {
  color: var(--blue1);
  font-weight: 700;
}
</style>
