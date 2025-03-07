<template>
  <tr class="head-table-row">
    <slot />
  </tr>
</template>

<script setup lang="ts">
defineOptions({
  name: 'HeadTableRow'
});
</script>

<style scoped>
.head-table-row:not(:has(+ *)) > * {
  border-bottom: none;
}
</style>
