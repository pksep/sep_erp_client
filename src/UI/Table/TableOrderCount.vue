<template>
  <YTable class="table-order-count">
    <template #body>
      <!-- source document -> remainingQuantity |  -->
      <YTableRow
        v-if="props.type === IzdType.product"
        class="table-order-count__row"
      >
        <YTableTh class="table-order-count__th"> ЗП </YTableTh>

        <YTableTd class="table-order-count__td center">
          {{ counter.shipmentOrderCount || 0 }}
        </YTableTd>
      </YTableRow>

      <!-- source | cover document -> remainingQuantity -->
      <YTableRow class="table-order-count__row">
        <YTableTh class="table-order-count__th"> ЗС </YTableTh>

        <YTableTd class="table-order-count__td center">
          {{ counter.stockOrderCount || 0 }}
        </YTableTd>
      </YTableRow>

      <!-- couver document (stock order) -> production task document -> remainingQuantity -->
      <YTableRow class="table-order-count__row">
        <YTableTh class="table-order-count__th"> ПЗ </YTableTh>

        <YTableTd class="table-order-count__td center">
          {{ counter.productionTaskOrderCount || 0 }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ITableOrderCountObject } from '@/UI/Table/interface';
import { IzdType } from '@pksep/zod-shared';

const props = withDefaults(
  defineProps<{
    counter: ITableOrderCountObject;
    type: IzdType;
  }>(),
  {
    counter: () => ({
      shipmentOrderCount: 0,
      stockOrderCount: 0,
      productionTaskOrderCount: 0
    })
  }
);
defineOptions({
  name: 'TableOrderCount'
});
</script>

<style scoped>
.table-order-count {
}
.table-order-count__row {
}

.table-order-count__th {
  width: 36px;
}

.table-order-count__td {
  background-color: var(--table-surface);
}
</style>
