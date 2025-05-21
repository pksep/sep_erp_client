<template>
  <YTableNew class="order-complit-table">
    <template #head>
      <YHeadTableRowNew class="order-complit-table__head-row">
        <YTableTh
          class="order-complit-table__th order-complit-table__cell_popover"
        />

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_shipment-date"
        >
          {{ $t('orderComplit.table.headers.dateShipment') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_number-shipment"
        >
          {{ $t('orderComplit.table.headers.numberShipment') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_popover"
        />

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_buyer"
        >
          {{ $t('orderComplit.table.headers.buyer') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_number-order"
        >
          {{ $t('orderComplit.table.headers.numberOrder') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_article"
        >
          {{ $t('orderComplit.table.headers.article') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_name"
        >
          {{ $t('orderComplit.table.headers.name') }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        class="order-complit-table__search"
        :placeholder="$t('orderComplit.table.search.placeholder')"
      />
    </template>

    <template #body>
      <YTableRowNew
        v-for="(shComplit, idx) in shComplits"
        :key="shComplit.id"
        class="order-complit-table__row-table"
      >
        <td class="order-complit-table__table-td" colspan="4">
          <table class="order-complit-table__table">
            <tbody>
              <YTableRowNew class="order-complit-table__row">
                <YTableTd
                  class="order-complit-table__td order-complit-table__cell_popover"
                >
                  <div class="order-complit-table__wrapper">
                    <YPopover class="order-complit-table__popover" />
                  </div>
                </YTableTd>

                <YTableTd
                  class="order-complit-table__td order-complit-table__cell_number"
                >
                  {{ idx + 1 }}
                </YTableTd>

                <YTableTd
                  class="order-complit-table__td order-complit-table__cell_shipment-date"
                >
                  {{ shComplit.date_shipments_fakt }}
                </YTableTd>

                <YTableTd
                  class="order-complit-table__td order-complit-table__cell_number-shipment"
                >
                  {{ shComplit.number_complit }}
                </YTableTd>
              </YTableRowNew>
            </tbody>
          </table>
        </td>

        <td class="order-complit-table__table-td" colspan="5">
          <table class="order-complit-table__table">
            <YTableRowNew
              v-for="shipment in shComplit.shipments"
              :key="shipment.id"
              class="order-complit-table__row"
            >
              <YTableTd
                class="order-complit-table__td order-complit-table__cell_popover"
              >
                <div class="order-complit-table__wrapper">
                  <YPopover class="order-complit-table__popover" />
                </div>
              </YTableTd>

              <YTableTd
                class="order-complit-table__td order-complit-table__cell_buyer"
              />

              <YTableTd
                class="order-complit-table__td order-complit-table__cell_number-order"
              />

              <YTableTd
                class="order-complit-table__td order-complit-table__cell_article"
              />

              <YTableTd
                class="order-complit-table__td order-complit-table__cell_name"
              />
            </YTableRowNew>
          </table>
        </td>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import { IOrderComplitTableProps } from '@/components/Sclad/OrderCompit/interface';

defineOptions({
  name: 'OrderComplitTable'
});

defineProps<IOrderComplitTableProps>();
</script>

<style scoped>
.order-complit-table {
}

.order-complit-table__head-row {
}

.order-complit-table__wrapper {
  display: flex;
  justify-content: center;
}

.order-complit-table__th {
}

.order-complit-table__cell_popover {
  padding-left: 0;
  padding-right: 0;
  width: 28px;
}

.order-complit-table__cell_number {
  width: 65px;
}
.order-complit-table__cell_shipment-date,
.order-complit-table__cell_number-shipment {
  width: 160px;
}
.order-complit-table__cell_buyer,
.order-complit-table__cell_name {
  width: 350px;
}
.order-complit-table__cell_number-order {
  width: 145px;
}
.order-complit-table__cell_article {
  width: 120px;
}

.order-complit-table__search {
}

.order-complit-table__row {
  height: 100%;
  transition: all 0.2s ease;
}

.order-complit-table__row:hover {
  background-color: #d1e3ff;
}

.order-complit-table__table-td {
  padding: 0;
  border: none;
}

.order-complit-table__table-td:last-child .order-complit-table__table {
  border-left: 0.5px solid var(--border-grey);
}

.order-complit-table__table {
  width: 100%;
  border: none;
  height: 100%;
  border-bottom: 0;

  border-collapse: separate;
  border-spacing: 0;
}

.order-complit-table__td {
  height: 100%;
  --td-vertical-padding: 11.25px;
}

:deep(.table__body .table-row .order-complit-table__table-td) {
  border-bottom: none;
}

.order-complit-table__popover {
}
</style>
