<template>
  <YTooltip
    size="small"
    type="black"
    :position="props.position"
    :hint="props.full"
  >
    {{ props.short }}
  </YTooltip>
</template>

<script setup lang="ts">
import type { IAbbrevitedTextProps } from './interfaces/interfaces';

const props = withDefaults(defineProps<IAbbrevitedTextProps>(), {
  position: 'bottom-left'
});
</script>
