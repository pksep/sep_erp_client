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
  cursor: pointer;
  background-color: var(--white);
  color: var(--color-text);
  border: 1px solid;
  border-color: var(--base-border);
  font-family: 'Inter Variable', Avenir, Helvetica, Arial, sans-serif;
  border-radius: 15px;
  outline: 0;
  height: inherit;
  font-size: 14px;
  padding: 8px 10px;
  &:hover {
    border-color: var(--active);
  }
  &.active {
    color: var(--active);
    border-color: var(--active);
  }
}
</style>
