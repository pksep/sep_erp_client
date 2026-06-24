<template>
  <YTooltip
    class="parent-icon__tooltip"
    position="top-center"
    :hint="tooltipStorage"
  >
    <YIcon class="parent-icon__icon" height="16" name="parent" width="16" />
  </YTooltip>
</template>

<script setup lang="ts">
import { computed } from 'vue';

defineOptions({
  name: 'ParentIcon'
});
const tooltipStorage = computed(() => `Сущность является родителем`);
</script>

<style scoped>
.parent-icon__tooltip {
  display: flex;
  justify-content: center;
  color: var(--primary-color);
}
</style>
