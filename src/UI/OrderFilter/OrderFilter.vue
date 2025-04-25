<template>
  <div class="order-filter" :class="filterClass">
    <div class="order-filter__header" @click="handleClick">
      <YIcon
        name="filter"
        :width="24"
        :height="24"
        class="order-filter__icon"
      />

      <div class="order-filter__label">фильтр по заказу</div>

      <YIcon
        name="chevronDown"
        :width="24"
        :height="24"
        class="order-filter__icon order-filter__arrow"
      />
    </div>

    <div v-show="state.isOpen" class="order-filter__delimitr"></div>

    <OrderFilterSettings
      v-show="state.isOpen"
      :is-show-vertical-scroll
      class="order-filter__settings"
      @unmount-select="unmountSelect"
    />
  </div>
</template>

<script setup lang="ts">
import {
  IOrderFilterEmit,
  IOrderFilterProps
} from '@/UI/OrderFilter/interface';
import OrderFilterSettings from '@/UI/OrderFilter/OrderFilterSettings.vue';
import { computed, reactive } from 'vue';

defineOptions({
  name: 'OrderFilter'
});

defineProps<IOrderFilterProps>();
const emit = defineEmits<IOrderFilterEmit>();

const filterClass = computed(() => [
  {
    'order-filter_open': state.isOpen
  }
]);

const state = reactive<{
  isOpen: boolean;
}>({
  isOpen: false
});

const unmountSelect = (ids: number[]): void => {
  emit('unmount-select', ids);
};

const handleClick = (): void => {
  state.isOpen = !state.isOpen;
};
</script>

<style scoped>
.order-filter {
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-self: flex-start;

  background-color: var(--white);

  border-radius: 10px;
  border: 1px solid var(--border-grey);

  transition: all 0.2s ease;
}

.order-filter:hover,
.order-filter_open {
  border: 1px solid var(--border-blue);
}

.order-filter__header {
  width: 100%;
  display: flex;
  gap: 5px;
  align-items: center;

  color: var(--grey6);

  cursor: pointer;

  transition: all 0.2s ease;
}
.order-filter_open .order-filter__header {
  color: var(--blue1);
}

.order-filter__label {
  flex-grow: 1;
  height: 100%;
  display: flex;
  align-items: center;
}

.order-filter__arrow {
  color: var(--grey5);
  stroke-width: 1.5px;
}

.order-filter_open .order-filter__arrow {
  transform: rotateX(180deg);
}

.order-filter__delimitr {
  height: 1px;
  background-color: var(--grey13);
}

:deep(.order-filter__arrow g) {
  width: 8px;
  height: 4px;
}
</style>
