<template>
  <tr class="base-table-row">
    <slot />
  </tr>
</template>

<script setup lang="ts">
defineOptions({
  name: 'BaseTableRow'
});
</script>

<style scoped>
.base-table-row:not(:has(+ *)) > * {
  border-bottom: 1px solid var(--border-grey);
}

.base-table-row:not(:has(+ *)) > *:first-child {
  border-bottom-left-radius: var(--border-radius);
}

.base-table-row:not(:has(+ *)) > *:last-child {
  border-bottom-right-radius: var(--border-radius);
}
</style>
