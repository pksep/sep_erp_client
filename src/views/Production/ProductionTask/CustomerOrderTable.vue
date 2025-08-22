<template>
  <YTable class="customer-order-table">
    <template #head>
      <YHeadTableRow class="customer-order-table__head-row">
        <YTableTh
          class="customer-order-table__th customer-order-table__th_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="customer-order-table__th customer-order-table__th_choosed"
        >
          Выбранные заказы покупателя
        </YTableTh>

        <YTableTh
          class="customer-order-table__th customer-order-table__th_data-urgency"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="customer-order-table__th customer-order-table__th_data-shipment"
        >
          Дата плановой отгрузки
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(order, idx) in orders"
        :key="idx"
        class="customer-order-table__row"
      >
        <!-- № -->
        <YTableTd class="customer-order-table__td center">
          {{ idx + 1 }}
        </YTableTd>

        <!-- Выбранные заказы покупателя -->
        <YTableTd class="customer-order-table__td">
          {{ order.name }}
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd class="customer-order-table__td center">
          {{ order.dateUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd class="customer-order-table__td center">
          {{ order.dateShipment }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { IProductionTaskConsumerOrder } from '@/views/Production/ProductionTask/interfaces/production-task';

defineOptions({
  name: 'CustomerOrderTable'
});

defineProps<{
  orders: IProductionTaskConsumerOrder[];
}>();
</script>

<style scoped>
.customer-order-table {
  color: var(--black3);
}
.customer-order-table__head-row {
}

th.customer-order-table__th {
  line-height: 100%;
  height: 66px;
}
.customer-order-table__th_number {
  width: 70px;
}

.customer-order-table__th_choosed {
  width: 272px;
}

.customer-order-table__th_data-urgency {
  width: 100px;
}

.customer-order-table__th_data-shipment {
  width: 120px;
}

.customer-order-table__row {
}

.customer-order-table__td {
}
</style>
