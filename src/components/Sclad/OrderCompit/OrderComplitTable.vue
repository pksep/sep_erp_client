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
      <YSearch class="order-complit-table__search" />
    </template>

    <template #body>
      <YTableRowNew class="order-complit-table__row-table">
        <td class="order-complit-table__table-td" colspan="4">
          <table class="order-complit-table__table">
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
              ></YTableTd>

              <YTableTd
                class="order-complit-table__td order-complit-table__cell_shipment-date"
              ></YTableTd>

              <YTableTd
                class="order-complit-table__td order-complit-table__cell_number-shipment"
              ></YTableTd>
            </YTableRowNew>
          </table>
        </td>

        <td class="order-complit-table__table-td" colspan="5">
          <table class="order-complit-table__table">
            <YTableRowNew class="order-complit-table__row">
              <YTableTd
                class="order-complit-table__td order-complit-table__cell_popover"
              >
                <div class="order-complit-table__wrapper">
                  <YPopover class="order-complit-table__popover" />
                </div>
              </YTableTd>

              <YTableTd
                class="order-complit-table__td order-complit-table__cell_buyer"
              ></YTableTd>

              <YTableTd
                class="order-complit-table__td order-complit-table__cell_number-order"
              ></YTableTd>

              <YTableTd
                class="order-complit-table__td order-complit-table__cell_article"
              ></YTableTd>

              <YTableTd
                class="order-complit-table__td order-complit-table__cell_name"
              ></YTableTd>
            </YTableRowNew>
          </table>
        </td>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
defineOptions({
  name: 'OrderComplitTable'
});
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
}

.order-complit-table__td {
}

:deep(.order-complit-table__table-td .table-td.order-complit-table__td) {
  border-bottom: none;
}

.order-complit-table__popover {
}
</style>
