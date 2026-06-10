<template>
  <YTooltip
    class="storage-icon__tooltip"
    position="top-center"
    :hint="tooltipStorage"
  >
    <YIcon class="storage-icon__icon" height="12" name="storage" width="12" />
  </YTooltip>
</template>

<script setup lang="ts">
import { computed } from 'vue';

defineOptions({
  name: 'StorageIcon'
});

const tooltipStorage = computed(() => `Заказано на склад`);
</script>

<style scoped>
.storage-icon__tooltip {
  color: var(--primary-color);
}
</style>
