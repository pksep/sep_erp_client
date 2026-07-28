<template>
  <div class="contrast-block">
    <slot />
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'ContrastBlock'
});
</script>

<style scoped>
.contrast-block {
  padding: 15px;
  border-radius: 10px;
  background-color: var(--surface-input-secondary);
  border: 0.5px solid transparent;
}

:is([data-theme='dark'], .theme-dark) .contrast-block {
  background-color: var(--surface-input-secondary);
  border: 0.5px solid var(--border-table);
}
</style>
