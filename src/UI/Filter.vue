<template>
  <div class="filters" :data-testid="props.dataTestid">
    <p v-if="props.label" :data-testid="`${props.dataTestid}-Label`">
      {{ props.label }}
    </p>
    <button
      :class="[`filters__btn`, { active: state.isSortedByAttention }]"
      @click="
        () => {
          state.isSortedByAttention = !state.isSortedByAttention;
          state.isClear = state.isSortedByAttention;
        }
      "
      :data-testid="`${props.dataTestid}-SortByAttention`"
    >
      Сортировать по отметке
    </button>
    <button
      :class="[`filters__btn`, { active: state.isSortedByDate }]"
      @click="
        () => {
          state.isSortedByDate = !state.isSortedByDate;
          state.isClear = state.isSortedByDate;
        }
      "
      :data-testid="`${props.dataTestid}-SortByDate`"
    >
      Сортировать по дате создания
    </button>
    <button
      :class="[`filters__btn`, { active: state.isSortedByOwn }]"
      @click="
        () => {
          state.isSortedByOwn = !state.isSortedByOwn;
          state.isClear = state.isSortedByOwn;
        }
      "
      :disabled="props.disableSortByOwn"
      :data-testid="`${props.dataTestid}-SortByOwn`"
    >
      Показать мои
    </button>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import { IFilterProps } from '@/UI/interfaces/interfaces';

const emits = defineEmits(['unmount']);

const state = reactive({
  isSortedByAttention: false,
  isSortedByDate: false,
  isSortedByOwn: false,
  isClear: false
});

const props = withDefaults(defineProps<IFilterProps>(), {
  disableSortByOwn: false,
  dataTestid: 'Filter'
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
  column-gap: 10px;
  flex-wrap: wrap;
  align-items: center;

  p {
    margin: 0;
  }

  & > p {
    margin-right: 15px;
    font-weight: 400;
    font-size: 16px;
    line-height: 19.36px;
  }
}

button.filters__btn {
  cursor: pointer;
  background-color: var(--white);
  color: var(--color-text, #181818);
  border: 1px solid;
  border-color: var(--base-border, #dedede);
  border-radius: 15px;
  outline: 0;
  height: inherit;
  font-size: 14px;
  padding: 8px 10px;
  &:disabled {
    background-color: var(--disabled-background, var(--grey1));
    color: var(--disabled-color, #a6a3ad);
    cursor: default;
  }
  &:not(:disabled) {
    &:hover {
      border-color: var(--active, var(--blue1));
    }
    &.active {
      color: var(--active, var(--blue1));
      border-color: var(--active, var(--blue1));
    }
  }
}
</style>
