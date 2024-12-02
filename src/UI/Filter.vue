<template>
  <div class="filters">
    <button
      :class="[`filters__btn`, { active: state.isSortedByAttention }]"
      @click="
        () => {
          state.isSortedByAttention = !state.isSortedByAttention;
          state.isClear = state.isSortedByAttention;
        }
      "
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
  isSortedByOwn: false
});

const props = withDefaults(defineProps<IFilterProps>(), {
  disableSortByOwn: false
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
}

button.filters__btn {
  --color-text: #181818;
  --base-border: #dedede;
  --active: var(--blue1);
  background-color: var(--white);
  color: var(--color-text);
  border: 1px solid var(--base-border);
  border-radius: 15px;
  height: inherit;
  font-size: 14px;
  padding: 8px 10px;
  &:disabled {
    --disabled-background: var(--grey1);
    --disabled-color: #a6a3ad;
    background-color: var(--disabled-background);
    color: var(--disabled-color);
    cursor: default;
  }
  &:not(:disabled) {
    &:hover {
      border-color: var(--active);
    }
    &.active {
      color: var(--active);
      border-color: var(--active);
    }
  }
}
</style>
