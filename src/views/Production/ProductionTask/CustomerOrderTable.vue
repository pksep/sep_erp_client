<template>
  <YTable class="customer-order-table">
    <template #head>
      <YHeadTableRow class="customer-order-table__head-row">
        <YTableTh
          class="customer-order-table__th customer-order-table__th_number"
          data-tour-id="CustomerOrderTable-Column-Element-1"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('orders.number')
          }"
        >
          №
        </YTableTh>

        <YTableTh
          class="customer-order-table__th customer-order-table__th_choosed"
          data-tour-id="CustomerOrderTable-Column-VybrannyeZakazyPokupatelya-2"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('orders.name')
          }"
        >
          Выбранные заказы покупателя
        </YTableTh>

        <YTableTh
          class="customer-order-table__th customer-order-table__th_data-shipment"
          data-tour-id="CustomerOrderTable-Column-DataPlanovoiOtgruzki-3"
          :class="{
            'selected-th': props.selectedExcelColumns?.has(
              'orders.shipmentDate'
            )
          }"
        >
          Дата плановой отгрузки
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(order, idx) in orders"
        :key="`${order.id}-${idx}`"
        class="customer-order-table__row"
        @click="handleClickRow(order.id)"
      >
        <!-- № -->
        <YTableTd class="customer-order-table__td center">
          {{ idx + 1 }}
        </YTableTd>

        <!-- Выбранные заказы покупателя -->
        <YTableTd class="customer-order-table__td">
          <button
            class="customer-order-table__order-link"
            type="button"
            @click.stop="handleClickRow(order.id)"
          >
            {{ order.name }}
          </button>
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd class="customer-order-table__td center">
          {{ order.dateShipment }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalShipments
          :id-shipments="state.selectedId"
          :open="state.isShowShipmentModal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { IProductionTaskCustomerOrderTableProps } from '@/views/Production/ProductionTask/interfaces/production-task';
import { defineAsyncComponent, reactive } from 'vue';

defineOptions({
  name: 'CustomerOrderTable'
});

const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);

const props = defineProps<IProductionTaskCustomerOrderTableProps>();

const state = reactive<{
  isShowShipmentModal: boolean;
  selectedId: number | null;
}>({
  isShowShipmentModal: false,
  selectedId: null
});

const unmountCloseModal = (): void => {
  state.isShowShipmentModal = false;
  state.selectedId = null;
};

const handleClickRow = (id: number): void => {
  state.isShowShipmentModal = true;
  state.selectedId = id;
};
</script>

<style scoped>
:deep(th.selected-th) {
  background-color: var(--table-surface-accent);
}

.customer-order-table {
  color: var(--text-primary);
  max-height: 236px;
}

th.customer-order-table__th {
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

.customer-order-table__td {
  height: 40px;
}

.customer-order-table__order-link {
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
</style>
