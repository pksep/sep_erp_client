<template>
  <YTableNew class="table-stock-order-items">
    <template #colspan>
      <colgroup class="table-stock-order-items__clogroup">
        <col
          v-if="isEdit"
          class="table-stock-order-items__col table-stock-order-items__col_edit"
        />
        <col class="table-stock-order-items__col" />
        <col class="table-stock-order-items__col" />
        <col class="table-stock-order-items__col" />
        <col class="table-stock-order-items__col" />
        <col class="table-stock-order-items__col" />
        <col class="table-stock-order-items__col" />
      </colgroup>
    </template>

    <template #head>
      <YHeadTableRowNew class="table-stock-order-items__head-row">
        <YTableTh v-if="isEdit" class="table-stock-order-items__th">
          <div class="table-stock-order-items__wrapper">
            <YCheckbox size="small" class="table-stock-order-items__checkbox" />
          </div>
        </YTableTh>

        <YTableTh class="table-stock-order-items__th">
          {{ $t('stockOrder.modal.complectTable.headers.number') }}
        </YTableTh>

        <YTableTh class="table-stock-order-items__th">
          {{ $t('stockOrder.modal.complectTable.headers.designation') }}
        </YTableTh>

        <YTableTh class="table-stock-order-items__th">
          {{ $t('stockOrder.modal.complectTable.headers.name') }}
        </YTableTh>

        <YTableTh class="table-stock-order-items__th">
          {{ $t('stockOrder.modal.complectTable.headers.status') }}
        </YTableTh>

        <YTableTh class="table-stock-order-items__th">
          {{ $t('stockOrder.modal.complectTable.headers.numberInOrder') }}
        </YTableTh>

        <YTableTh class="table-stock-order-items__th">
          {{ $t('stockOrder.modal.complectTable.headers.numberDone') }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #body>
      <YTableRowNew
        v-for="item in items"
        :key="item.id"
        class="table-stock-order-items__row"
      >
        <YTableTd v-if="isEdit" class="table-stock-order-items__td">
          <div class="table-stock-order-items__wrapper">
            <YCheckbox size="small" class="table-stock-order-items__checkbox" />
          </div>
        </YTableTd>

        <YTableTd class="table-stock-order-items__td">
          {{ numberOrder + '_' + item.id }}
        </YTableTd>

        <YTableTd class="table-stock-order-items__td">
          <template v-if="item.detal">
            {{ item.detal?.designation }}
          </template>

          <template v-else-if="item.product">
            {{ item.detal?.designation }}
          </template>

          <template v-else-if="item.cbed">
            {{ item.detal?.designation }}
          </template>
        </YTableTd>

        <YTableTd class="table-stock-order-items__td">
          <template v-if="item.detal">
            {{ item.detal?.name }}
          </template>

          <template v-else-if="item.product">
            {{ item.detal?.name }}
          </template>

          <template v-else-if="item.cbed">
            {{ item.detal?.name }}
          </template>
        </YTableTd>

        <YTableTd class="table-stock-order-items__td"></YTableTd>

        <YTableTd
          class="table-stock-order-items__td table-stock-order-items__td_center"
        >
          {{ item.count_shipments }}
        </YTableTd>

        <YTableTd
          class="table-stock-order-items__td table-stock-order-items__td_center"
        >
          {{ item.count_create }}
        </YTableTd>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import { ITableStockOrderItemsPros } from '@/components/Sclad/interfaces/interfaces';

defineOptions({
  name: 'TableStockOrderItems'
});

withDefaults(defineProps<ITableStockOrderItemsPros>(), {
  isEdit: false
});
</script>

<style scoped>
.table-stock-order-items {
  width: 100%;
}
.table-stock-order-items__head-row {
}

.table-stock-order-items .table-stock-order-items__th {
  line-height: 100%;
  --th-vertical-padding: 7.5px;
  --th-horizontal-padding: 8px;
  word-break: break-all;
}

.table-stock-order-items__wrapper {
  display: flex;
  justify-content: center;
}

.table-stock-order-items__checkbox {
}

.table-stock-order-items__row {
}

.table-stock-order-items__td:nth-child(1),
.table-stock-order-items__td:nth-child(2) {
  word-break: break-all;
}
.table-stock-order-items__td_center {
  text-align: center;
}

.table-stock-order-items {
}
.table-stock-order-items__clogroup {
}

.table-stock-order-items__col:nth-child(1) {
  width: 115px;
}

.table-stock-order-items__col:nth-child(2) {
  width: 100px;
}

.table-stock-order-items__col:nth-child(3) {
  width: 225px;
}

.table-stock-order-items__col:nth-child(4) {
  width: 100px;
}

.table-stock-order-items__col:nth-child(5) {
  width: 80px;
}

.table-stock-order-items__col:nth-child(6) {
  width: 80px;
}

.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(1) {
  width: 50px;
}
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(2) {
  width: 73px;
}
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(3) {
  width: 100px;
}
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(4) {
  width: 215px;
}
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(5) {
  width: 100px;
}
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(6) {
  width: 80px;
}
.table-stock-order-items__clogroup:has(.table-stock-order-items__col_edit)
  .table-stock-order-items__col:nth-child(7) {
  width: 80px;
}
</style>
