<template>
  <YTooltip
    class="not-exist-warehouse-date"
    hint-class="not-exist-warehouse-date__hint"
    :hint="tooltip"
    :position="positionTooltip"
  >
    <YIcon
      class="not-exist-warehouse-date__icon"
      height="14"
      name="error-alert"
      width="14"
    />
  </YTooltip>
</template>

<script setup lang="ts">
import { computed } from 'vue';

defineOptions({
  name: 'NotExistWarehouseDateIcon'
});

withDefaults(
  defineProps<{
    positionTooltip?: string;
  }>(),
  {
    positionTooltip: 'bottom-left'
  }
);

const tooltip = computed(
  () => 'Дата планируемой готовности склада не установлена'
);
</script>

<style scoped>
:global(.not-exist-warehouse-date__hint) {
  text-align: center;
}
</style>
