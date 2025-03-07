<template>
  <td class="base-table-td">
    <slot />
  </td>
</template>

<script setup lang="ts">
defineOptions({
  name: 'BaseTableTd'
});
</script>

<style>
.base-table-td {
  padding: 11.5px 8px;
  border: none;
  border-left: 1px solid var(--border-grey);
  border-top: 1px solid var(--border-grey);
  font-size: var(--td-font-size, 14px);
}

.base-table-td:last-child {
  border-right: 1px solid var(--border-grey);
}
</style>
