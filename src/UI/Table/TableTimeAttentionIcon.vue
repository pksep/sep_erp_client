<template>
  <YTooltip
    class="table-time-attention-icon"
    hint-class="table-time-attention-icon__hint_late"
    :hint="tooltip"
    :position="positionTooltip"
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
import { DateAlertMessage } from '@/utils/enums';

defineOptions({
  name: 'TableTimeAttentionIcon'
});

withDefaults(
  defineProps<{
    tooltip?: string;
    positionTooltip?: string;
  }>(),
  {
    tooltip: DateAlertMessage.lateNextOperation,
    positionTooltip: 'bottom-left'
  }
);
</script>

<style scoped>
.table-time-attention-icon {
  color: var(--text-primary);
  display: flex;
}

:global(.table-time-attention-icon__hint_late) {
  width: 339px !important;
  text-align: center;
}
</style>
