<template>
  <YTooltip
    class="abbreviated-text"
    size="small"
    type="black"
    :hint="props.full"
    :position="props.position"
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

<style>
div.abbreviated-text.tooltip-yui-kit {
  width: 100%;
}
</style>
