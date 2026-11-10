<template>
  <YTableRow
    v-for="row in count"
    :key="row"
    aria-hidden="true"
    class="operation-path-orders-skeleton"
    data-testid="OperationPathOrders-SkeletonRow"
  >
    <YTableTd v-for="column in 8" :key="column">
      <YSkeleton class="operation-path-orders-skeleton__cell" />
    </YTableTd>
  </YTableRow>
</template>

<script setup lang="ts">
import type { IOperationPathOrdersSkeletonProps } from './interface/operation-path-orders';

defineProps<IOperationPathOrdersSkeletonProps>();
</script>

<style scoped>
.operation-path-orders-skeleton {
  --cursor: default;
  pointer-events: none;
}

.operation-path-orders-skeleton__cell {
  width: 80%;
  height: 16px;
  margin: auto;
}
</style>
