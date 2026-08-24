<template>
  <div class="filters">
    <p v-if="props.label">{{ props.label }}</p>

    <Chip
      data-tour-id="BaseCompany-Filter-Features-Date"
      name="by-date-create"
      :class="[`filters__btn`, { active: state.isSortedByDate }]"
      :value="true"
      @click="
        () => {
          state.isSortedByDate = !state.isSortedByDate;
          state.isClear = state.isSortedByDate;
        }
      "
    >
      Сортировать по дате создания
    </Chip>
    <Chip
      data-tour-id="BaseCompany-Filter-Features-Attention"
      name="attention"
      :class="[`filters__btn`, { active: state.isSortedByAttention }]"
      :value="true"
      @click="
        () => {
          state.isSortedByAttention = !state.isSortedByAttention;
          state.isClear = state.isSortedByAttention;
        }
      "
    >
      Фильтр по отметке
    </Chip>

    <Chip
      data-tour-id="BaseCompany-Filter-Features-Own"
      name="personal"
      :class="[`filters__btn`, { active: state.isSortedByOwn }]"
      :disabled="props.disableSortByOwn"
      :value="true"
      @click="
        () => {
          state.isSortedByOwn = !state.isSortedByOwn;
          state.isClear = state.isSortedByOwn;
        }
      "
    >
      Показать мои
    </Chip>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import { IFilterProps } from '@/UI/interfaces/interfaces';
import Chip from '@/UI/Chips/Chip.vue';

const emits = defineEmits(['unmount']);

const props = withDefaults(defineProps<IFilterProps>(), {
  disableSortByOwn: false,
  isVisibleInboundSupplier: false,
  initialFilterParams: () => ({})
});

const state = reactive({
  isSortedByAttention: props.initialFilterParams.isSortedByAttention || false,
  isSortedByDate: props.initialFilterParams.isSortedByDate || false,
  isSortedByOwn: props.initialFilterParams.isSortedByOwn || false,
  isClear: false
});

watch(
  state,
  () => {
    state.isClear =
      state.isSortedByAttention || state.isSortedByDate || state.isSortedByOwn;
    emits('unmount', {
      isSortedByAttention: state.isSortedByAttention,
      isSortedByDate: state.isSortedByDate,
      isSortedByOwn: state.isSortedByOwn
    });
  },
  { deep: true }
);
</script>

<style scoped>
div.filters {
  display: flex;
  flex-direction: row;
  column-gap: 5px;
  flex-wrap: wrap;
  align-items: center;

  p {
    margin: 0 10px 0 0;
  }

  & > p {
    font-weight: 400;
    font-size: 16px;
    line-height: 19.36px;
  }
}

button.filters__btn {
  cursor: pointer;
  background-color: var(--surface-overlay);
  color: var(--color-text, var(--text-primary));
  border: 1px solid;
  border-color: var(--base-border, #dedede);
  border-radius: 15px;
  outline: 0;
  height: inherit;
  font-size: 14px;
  padding: 8px 10px;
  &:disabled {
    background-color: var(--disabled-background, var(--button-neutral-color));
    color: var(--disabled-color, var(--text-light-color));
    cursor: default;
  }
  &:not(:disabled) {
    &:hover {
      border-color: var(--active, var(--text-brand));
    }
    &.active {
      color: var(--active, var(--text-brand));
      border-color: var(--active, var(--text-brand));
    }
  }
}
</style>
