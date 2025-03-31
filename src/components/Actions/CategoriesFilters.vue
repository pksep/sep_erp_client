<template>
  <div class="categories-filters">
    <div
      v-for="(option, idx) in options"
      :key="idx"
      class="categories-filters__category"
      :class="getActiveClass(idx)"
      @click="handleChoose(option.key, idx)"
    >
      {{ option.value }}
    </div>
  </div>
</template>

<script setup lang="ts" generic="T">
import {
  ICategoriesFiltersEmit,
  ICategoriesFiltersProps
} from '@/components/Actions/interfaces/interfaces';
import { ref } from 'vue';

defineOptions({
  name: 'CategoriesFilters'
});

defineProps<ICategoriesFiltersProps<T>>();

const emit = defineEmits<ICategoriesFiltersEmit<T>>();

const activeId = ref<number | null>(null);

const handleChoose = (value: T, idx: number): void => {
  activeId.value = idx;
  emit('unmount-choose', value);
};

const getActiveClass = (idx: number): Record<string, boolean> => {
  return {
    'categories-filters__category_active': idx === activeId.value
  };
};
</script>

<style scoped>
.categories-filters {
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;

  border-radius: 5px;

  background-color: var(--white);
}
.categories-filters__category {
  padding: 8px 10px;

  width: 100%;
  border-radius: 5px;

  transition: all 0.2s ease;
  cursor: pointer;
}

.categories-filters__category:hover {
  background-color: var(--blue9);
}

.categories-filters__category:active,
.categories-filters__category.categories-filters__category_active {
  background-color: var(--blue10);
}
</style>
