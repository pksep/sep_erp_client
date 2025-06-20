<template>
  <BaseTooltip>
    <template #default="{ handleMouseLeave, handleMouseEnter }">
      <slot :handle-mouse-enter :handle-mouse-leave />
    </template>

    <template #hint> hint </template>
  </BaseTooltip>
</template>

<script setup lang="ts">
import BaseTooltip from '@/UI/Tooltip/BaseTooltip.vue';

defineOptions({
  name: 'OrderSuppliersTooltip'
});
</script>

<style scoped></style>
