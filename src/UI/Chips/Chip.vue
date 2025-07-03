<template>
  <label class="chip" data-testId="Chip">
    <input
      :type
      class="chip__input"
      v-model="model"
      :value
      :name
      data-testId="Chip-Input"
    />
    <slot></slot>
  </label>
</template>

<script setup lang="ts" generic="T">
import { IChipProps } from '@/UI/Chips/interface';

defineOptions({
  name: 'Chip'
});

withDefaults(defineProps<IChipProps<T>>(), {
  type: 'checkbox'
});

const model = defineModel<T>({ default: null });
</script>

<style scoped>
.chip {
  padding: 8px 10px;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;

  border-radius: 15px;
  border: 1px solid var(--border-grey);

  background-color: var(--white);
  color: var(--black3);

  transition: all 0.2s ease;

  font-size: 14px;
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
  border: 1px solid var(--blue1);
  color: var(--blue1);
}
</style>
