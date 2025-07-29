<template>
  <div class="filter_type_component" :data-testid>
    <p v-if="props.label" :data-testid="`${props.dataTestid}-Label`">
      {{ props.label }}
    </p>
    <YFilterTag
      :options
      :title
      :selected-values="model"
      :multiply
      :max-show-count
      :show-clear-button
      :data-testid="`${props.dataTestid}-FilterTag`"
      @change="handleChange"
    />
  </div>
</template>

<script setup lang="ts" generic="T">
import { IFilterTypeEmit, IFilterTypeProps } from '@/UI/Filters/interface';

const props = withDefaults(defineProps<IFilterTypeProps<T>>(), {
  title: 'Тип:',
  maxShowCount: 9,
  showClearButton: false,
  dataTestid: 'FilterType'
});

const emit = defineEmits<IFilterTypeEmit<T>>();

const model = defineModel<T[]>();

const handleChange = (newValue: T[]) => {
  model.value = newValue;
  emit('unmount-change', newValue);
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
