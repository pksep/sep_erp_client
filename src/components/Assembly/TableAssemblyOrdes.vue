<template>
  <YTable data-testid="ModalAddWaybill-ShipmentDetailsTable-Table">
    <template #colspan>
      <col style="width: 100px" />
      <col style="width: 100px" />
      <col style="width: 100px" />
      <col style="width: 170px" />
      <col style="width: 80px" />
    </template>
    <template #head>
      <YHeadTableRow
        style="height: 66px"
        data-testid="ModalAddWaybill-ShipmentDetailsTable-TableHeaderRow"
      >
        <YTableTh
          data-testid="ModalAddWaybill-ShipmentDetailsTable-OrderNumberColumn"
        >
          № заказа
        </YTableTh>

        <YTableTh
          data-testid="ModalAddWaybill-ShipmentDetailsTable-UrgencyDateColumn"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          data-testid="ModalAddWaybill-ShipmentDetailsTable-PlannedShipmentDateColumn"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          data-testid="ModalAddWaybill-ShipmentDetailsTable-CustomerColumn"
        >
          Заказчик
        </YTableTh>

        <YTableTh
          data-testid="ModalAddWaybill-ShipmentDetailsTable-QuantityColumn"
        >
          Кол-во
        </YTableTh>
      </YHeadTableRow>
    </template>
    <template #body>
      <YTableRow
        v-for="item of shipemntOrders"
        :key="item.id"
        data-testid="ModalAddWaybill-ShipmentDetailsTable-TableRow"
      >
        <YTableTd
          :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-OrderNumberCell`"
        >
          {{ item.numberOrder }}
        </YTableTd>

        <YTableTd
          :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-UrgencyDateCell`"
        >
          {{ dateToFormat(item.dateUrgency) }}
        </YTableTd>

        <YTableTd
          :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-PlannedShipmentDateCell`"
        >
          {{ dateToFormat(item.dateShipments) }}
        </YTableTd>

        <YTableTd
          :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-CustomerCell`"
        >
          {{ item.companyName }}
        </YTableTd>

        <YTableTd
          class="center"
          :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-QuantityCell`"
        >
          {{ item.quantity }}
        </YTableTd>
      </YTableRow>

      <YTableRow data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetRow">
        <YTableTd
          class="center"
          colspan="5"
          data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetLabel"
        >
          Заказы покупателей
        </YTableTd>
      </YTableRow>

      <YTableRow data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalRow">
        <YTableTh
          data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalQuantityLabel"
          colspan="5"
          class="th-blue"
        >
          Всего: {{ 0 }}
        </YTableTh>
      </YTableRow>

      <YTableRow
        data-testid="ModalAddWaybill-ShipmentDetailsTable-StockOrdersHeadingRow"
      >
        <YTableTh
          colspan="5"
          data-testid="ModalAddWaybill-ShipmentDetailsTable-StockOrdersLabel"
          class="th-blue"
        >
          Заказы склада
        </YTableTh>
      </YTableRow>

      <YTableRow
        v-for="item of storageOrders"
        :key="item.id"
        :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow-${item.id}`"
      >
        <YTableTd
          colspan="1"
          :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-OrderNumberCell`"
        >
          №{{ item.numberOrder }}
        </YTableTd>

        <YTableTd class="center">-</YTableTd>

        <YTableTd class="center">-</YTableTd>

        <YTableTd
          class="center"
          :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-TypeCell`"
        >
          {{ 'Склад' }}
        </YTableTd>

        <YTableTd
          class="center"
          :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-RemainingQuantityCell`"
        >
          {{ item.remainingQuantity }}
        </YTableTd>
      </YTableRow>

      <YTableRow
        data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalLeftToDoRow"
      >
        <YTableTh
          data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalLeftToDoLabel"
          colspan="5"
          class="th-blue"
        >
          Всего: {{ 0 }}
        </YTableTh>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ITableAssemblyOrdersProps } from '@/components/Assembly/interfaces/interfaces';
import { dateToFormat } from '@sep-erp-server/zod-shared';

defineOptions({
  name: 'TableAssemblyOrdes'
});

withDefaults(defineProps<ITableAssemblyOrdersProps>(), {
  dataTestid: 'TableAssemblyOrders'
});
</script>

<style scoped></style>
