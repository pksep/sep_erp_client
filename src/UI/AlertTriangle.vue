<template>
  <YTooltip
    :hint="props.text ? props.text : 'Нет описания...'"
    position="top-right"
    class="discontinued-block"
  >
    <span class="warning-block">
      <YIcon name="alert-triangle" width="20" height="20" />
    </span>
  </YTooltip>
</template>
<script setup lang="ts">
const props = withDefaults(defineProps<{ text?: string }>(), {
  text: ''
});
</script>
