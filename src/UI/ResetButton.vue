<template>
  <YTooltip
    position="top-right"
    class="reset-button-component"
    hint="Сбросить всё"
  >
    <YButton
      size="small"
      type="ghost"
      class="reset-button-component__button"
      @click="emits('click')"
    >
      <YIcon name="reset" width="16px" height="16px" />
    </YButton>
  </YTooltip>
</template>

<script setup lang="ts">
defineOptions({
  name: 'ResetButton'
});

const emits = defineEmits(['click']);
</script>

<style scoped>
.reset-button-component {
  & .reset-button-component__button {
    min-height: 32px;
    padding: 7px;
    background-color: var(--white);
  }
}
</style>
