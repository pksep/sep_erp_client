<template>
  <YTooltip
    class="table-time-attention-icon"
    hint-class="table-time-attention-icon__hint_late"
    position="bottom-left"
    :hint="tooltipLateIcon"
  >
    <YIcon
      class="table-time-attention-icon__icon"
      height="16"
      name="time-attention"
      width="16"
    />
  </YTooltip>
</template>

<script setup lang="ts">
import { computed } from 'vue';

defineOptions({
  name: 'TableTimeAttentionIcon'
});

const tooltipLateIcon = computed(
  () =>
    'Дата планируемой готовности на операцию позднее даты начала на след. операции'
);
</script>

<style scoped>
.table-time-attention-icon {
  color: var(--text-color);
  display: flex;
}

:global(.table-time-attention-icon__hint_late) {
  width: 339px !important;
  text-align: center;
}
</style>
