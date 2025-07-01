<template>
  <div class="filter_type_component">
    <p v-if="props.label">{{ props.label }}</p>
    <YFilterTag
      :options="props.options"
      :title="props.title"
      @change="handleChange"
      :selected-values="props.selectedValues"
      :max-show-count="props.maxShowCount"
      :show-clear-button
    />
  </div>
</template>

<script setup lang="ts" generic="T">
import { IFilterTypeProps } from '@/UI/Filters/interface';

const props = withDefaults(defineProps<IFilterTypeProps<T>>(), {
  title: 'Тип:',
  is: '',
  selectedValues: () => [],
  maxShowCount: 9,
  showClearButton: false
});

const emits = defineEmits<{
  (e: 'change', value: T[]): void;
}>();

const handleChange = (newValue: T[]) => {
  emits('change', newValue);
};
</script>

<style scoped>
.filter_type_component {
  display: flex;
  gap: 10px;
  align-items: center;

  & > p {
    font-weight: 400;
    font-size: 16px;
    line-height: 19.36px;
    margin: 0;
  }
}
</style>
