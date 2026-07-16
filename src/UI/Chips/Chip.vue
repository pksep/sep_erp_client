<template>
  <label class="chip" :class="chipClass" :data-testid>
    <input
      v-model="model"
      class="chip__input"
      :data-testid="`${dataTestid}-Input`"
      :name
      :type
      :value
    />
    <slot></slot>
  </label>
</template>

<script setup lang="ts" generic="T">
import { IChipProps } from '@/UI/Chips/interface';
import { computed } from 'vue';

defineOptions({
  name: 'Chip'
});

const props = withDefaults(defineProps<IChipProps<T>>(), {
  type: 'checkbox',
  variant: 'default',
  dataTestid: 'Chip'
});

const chipClass = computed(() => [
  {
    chip_default: props.variant === 'default',
    chip_danger: props.variant === 'danger',
    chip_disabled: props.disabled
  }
]);

const model = defineModel();
</script>

<style scoped>
.chip {
  padding: 8px 10px;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;

  border-radius: 15px;
  border: 1px solid var(--border-table);

  background-color: var(--surface-overlay);
  color: var(--text-primary);

  transition: all 0.2s ease;

  font-size: 14px;
}

.chip:hover {
  border: 1px solid var(--border-hover);
}

.chip_danger {
  border: 1px solid var(--status-error);
}
.chip_danger:hover {
  color: var(--status-errorDark);
  border: 1px solid var(--status-error);
}

.chip__input {
  position: absolute;
  appearance: none;
  opacity: 0;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;

  cursor: pointer;
}

.chip:has(.chip__input:checked) {
  border: 1px solid var(--text-brand);
  color: var(--text-brand);
}

.chip_danger:has(.chip__input:checked) {
  border: 1px solid var(--status-error);
  background-color: var(--table-surface-ban);
  color: var(--status-errorDark);
}

.chip_disabled {
  pointer-events: none;
  background-color: var(--action-disabled-bg);
  color: var(--text-disabled);
}
</style>
