<template>
  <YTable
    class="table-assembly-orders"
    :data-testid
    :is-error="props.isFetchError"
    @error-handler="emit('unmount-refresh')"
  >
    <template #head>
      <YHeadTableRow
        class="table-assembly-orders__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_number-order"
          data-excel-column="orders.numberOrder"
          :class="{
            'selected-th': props.selectedColumns?.has('orders.numberOrder')
          }"
          :data-testid="`${dataTestid}-HeadRow-NumberOrder`"
          :data-tour-id="`${props.dataTourPrefix}-OrdersNumberOrderColumn`"
        >
          № заказа
        </YTableTh>

        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_planned-shipment-date"
          data-excel-column="orders.shipmentDate"
          :class="{
            'selected-th': props.selectedColumns?.has('orders.shipmentDate')
          }"
          :data-testid="`${dataTestid}-HeadRow-PlannedShipmentDate`"
          :data-tour-id="`${props.dataTourPrefix}-OrdersPlannedShipmentDateColumn`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_customer"
          data-excel-column="orders.buyer"
          :class="{ 'selected-th': props.selectedColumns?.has('orders.buyer') }"
          :data-testid="`${dataTestid}-HeadRow-Customer`"
          :data-tour-id="`${props.dataTourPrefix}-OrdersCustomerColumn`"
        >
          Заказчик
        </YTableTh>

        <YTableTh
          class="table-assembly-orders__th table-assembly-orders__th_quantity"
          data-excel-column="orders.quantity"
          :class="{
            'selected-th': props.selectedColumns?.has('orders.quantity')
          }"
          :data-testid="`${dataTestid}-HeadRow-Quantity`"
          :data-tour-id="`${props.dataTourPrefix}-OrdersQuantityColumn`"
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
          v-permission-disabled="SHIPMENT_ORDERS_VIEW_POLICY"
          class="table-assembly-orders__td table-assembly-orders__td_title center"
          colspan="4"
          :data-testid="`${dataTestid}-ShipmentTitle-Title`"
        >
          Заказы покупателя
        </YTableTd>
      </YTableRow>

      <template v-if="shipemntOrders.length">
        <YTableRow
          v-for="item of shipemntOrders"
          :key="item.id"
          v-permission-disabled="SHIPMENT_ORDERS_VIEW_POLICY"
          class="table-assembly-orders__row"
          :data-testid="`${dataTestid}-ShipmentRow${item.id}`"
          @click="handleClickShipment(item.id)"
        >
          <!-- № заказа -->
          <YTableTd
            class="table-assembly-orders__td"
            :data-testid="`${dataTestid}-ShipmentRow${item.id}-NumberOrder`"
          >
            {{ item.numberOrder }}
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
      </template>

      <YTableRow
        class="table-assembly-orders__row table-assembly-orders__row_total"
        :data-testid="`${dataTestid}-RowTotal`"
      >
        <YTableTd
          class="table-assembly-orders__td table-assembly-orders__td_total center"
          colspan="4"
          :data-testid="`${dataTestid}-ShipmentTotal-Total`"
          :data-tour-id="`${props.dataTourPrefix}-OrdersShipmentTotalLabel`"
        >
          Всего: {{ totalShipmentCount }}
        </YTableTd>
      </YTableRow>

      <YTableRow
        class="table-assembly-orders__row table-assembly-orders__row_title"
        :data-testid="`${dataTestid}-StorageTitle`"
      >
        <YTableTd
          v-permission-disabled="WAREHOUSE_STOCK_ORDERS_VIEW_POLICY"
          class="table-assembly-orders__td table-assembly-orders__td_title center"
          colspan="4"
          :data-testid="`${dataTestid}-StorageTitle-Title`"
          :data-tour-id="`${props.dataTourPrefix}-StockOrdersLabel`"
        >
          Заказы склада
        </YTableTd>
      </YTableRow>

      <template v-if="storageOrders.length">
        <YTableRow
          v-for="item of storageOrders"
          :key="item.id"
          v-permission-disabled="WAREHOUSE_STOCK_ORDERS_VIEW_POLICY"
          class="table-assembly-orders__row"
          :data-testid="`${dataTestid}-StorageRow${item.id}`"
          @click="handleClickWorker(item.id)"
        >
          <!-- № заказа -->
          <YTableTd
            class="table-assembly-orders__td"
            colspan="1"
            :data-testid="`${dataTestid}-StorageRow${item.id}-NumberOrder`"
          >
            № {{ item.numberOrder }}
          </YTableTd>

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
      </template>

      <YTableRow
        class="table-assembly-orders__row table-assembly-orders__row_total"
        :data-testid="`${dataTestid}-StorageTotal`"
      >
        <YTableTd
          class="table-assembly-orders__td table-assembly-orders__td_total center"
          colspan="4"
          :data-testid="`${dataTestid}-StorageTotal-Total`"
          :data-tour-id="`${props.dataTourPrefix}-OrdersStorageTotalLabel`"
        >
          Всего: {{ totalStorageCount }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalShipments
          :id-shipments="state.selectedId"
          :open="state.isShowShipmentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalWorker
          :open="state.isShowWorkerModal"
          :stock-order-id="state.selectedId"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  ITableAssemblyOrdersEmit,
  ITableAssemblyOrdersProps
} from '@/components/Assembly/interfaces/interfaces';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import { reactive } from 'vue';
import { usePermissionsStore } from '@/stores/permissions';
import {
  SHIPMENT_ORDERS_VIEW_POLICY,
  WAREHOUSE_STOCK_ORDERS_VIEW_POLICY
} from '@/utils/permissions/permission-policies';

defineOptions({
  name: 'TableAssemblyOrdes'
});

const props = withDefaults(defineProps<ITableAssemblyOrdersProps>(), {
  dataTestid: 'TableAssemblyOrders',
  dataTourPrefix: 'TableAssemblyOrders',
  isFetchError: false
});
const emit = defineEmits<ITableAssemblyOrdersEmit>();
const permissionsStore = usePermissionsStore();

const state = reactive<{
  isShowShipmentModal: boolean;
  isShowWorkerModal: boolean;
  selectedId: number | null;
}>({
  isShowShipmentModal: false,
  isShowWorkerModal: false,
  selectedId: null
});

const unmountCloseModal = (): void => {
  state.isShowShipmentModal = false;
  state.isShowWorkerModal = false;
  state.selectedId = null;
};

/**
 * Обрабатывает клик по строке заказа покупателя
 *
 * Открывает модальное окно заказа покупателя
 * @param id
 */
const handleClickShipment = (id: number): void => {
  if (!permissionsStore.canRequirement(SHIPMENT_ORDERS_VIEW_POLICY)) return;
  state.isShowShipmentModal = true;
  state.selectedId = id;
};

/**
 * Обрабатывает клик по строке заказа склада
 *
 * Открывает модальное окно заказа склада
 * @param id
 */
const handleClickWorker = (id: number): void => {
  if (!permissionsStore.canRequirement(WAREHOUSE_STOCK_ORDERS_VIEW_POLICY))
    return;
  state.isShowWorkerModal = true;
  state.selectedId = id;
};
</script>

<style scoped>
.table-assembly-orders {
  color: var(--text-primary);
}

th.table-assembly-orders__th {
  height: 66px;
}
.table-assembly-orders__th_number-order {
  width: 100px;
}

.table-assembly-orders__th_planned-shipment-date {
  width: 90px;
}

.table-assembly-orders__th_customer {
  width: var(--table-assembly-orders-th-customer-width, 230px);
}

.table-assembly-orders__th_quantity {
  width: 70px;
}

:is(
    tr.table-assembly-orders__row_title,
    tr.table-assembly-orders__row_total
  ):hover {
  background-color: var(--surface-overlay);
  cursor: auto;
}

.table-assembly-orders__td {
  height: 40px;
}
.table-assembly-orders__td_title,
.table-assembly-orders__td_total {
  color: var(--text-brand);
  font-weight: 700;
  height: 30px;
}
</style>
