<template>
  <div class="task-modal__attr-row">
    <div class="task-modal__attr-label">
      <slot name="label">{{ label }}<span v-if="required"> *</span></slot>
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
import type { ITaskAttributeRowProps } from './interface/task-detail-layout';

defineProps<ITaskAttributeRowProps>();
</script>

<style scoped>
.task-modal__attr-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 32px;
}

.task-modal__attr-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: bold;
  color: var(--text-secondary);
}
</style>
