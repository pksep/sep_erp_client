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
    >
      Показать мои
    </button>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';

const emits = defineEmits(['unmount']);

const state = reactive({
  isSortedByAttention: false,
  isSortedByDate: false,
  isSortedByOwn: false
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
  --text-black: #181818;
  --grey7: #DEDEDE;
  cursor: pointer;
  background-color: var(--white);
  color: var(--text-black);
  border: 1px solid var(--grey7);
  border-radius: 15px;
  height: inherit;
  padding: 8px 10px;
  &:hover,
  &.active {
      color: var(--blue1);
      border-color: var(--blue1);
  }
}
</style>
