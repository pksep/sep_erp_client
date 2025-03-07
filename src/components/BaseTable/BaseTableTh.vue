<template>
  <th class="base-table-th">
    <slot />
  </th>
</template>

<script setup lang="ts">
defineOptions({
  name: 'BaseTableTh'
});
</script>

<style scoped>
.base-table-th {
  padding: 19px 16px;
  font-weight: 700;
  font-size: var(--th-font-size, 14px);
  text-align: center;

  border: none;
  border-left: 1px solid var(--border-grey);
  border-top: 1px solid var(--border-grey);
}

.base-table-th:first-child {
  border-top-left-radius: var(--border-radius);
}

.base-table-th:last-child {
  border-right: 1px solid var(--border-grey);
  border-top-right-radius: var(--border-radius);
}
</style>
