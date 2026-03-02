<template>
  <YTooltip
    class="table-is-not-exist-time-icon__tooltip"
    position="bottom-left"
    :hint="tooltipNotExistTime"
  >
    <YIcon
      class="table-is-not-exist-time-icon__icon"
      height="18"
      name="time-error"
      width="18"
    />
  </YTooltip>
</template>

<script setup lang="ts">
import { computed } from 'vue';

defineOptions({
  name: 'TableIsNotExistTimeIcon'
});

const tooltipNotExistTime = computed(
  () => `В операции отсутствует основное время`
);
</script>

<style scoped>
.table-is-not-exist-time-icon__tooltip {
  color: var(--text-color);
  position: absolute;
  right: 8px;
  bottom: 8px;
  display: flex;
}
</style>
