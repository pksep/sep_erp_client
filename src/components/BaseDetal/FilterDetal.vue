<template>
  <div class="filters">
    <YButton
      class="filters__btn"
      :class="{ active: state.isSortedByAttention }"
      type="secondary"
      size="small"
      @click="
        () => {
          state.isSortedByAttention = !state.isSortedByAttention;
          state.isClear = state.isSortedByAttention;
        }
      "
    >
      Сортировать по отметке
    </YButton>
    <YButton
      class="filters__btn"
      type="secondary"
      size="small"
      :class="{ active: state.isSortedByDate }"
      @click="
        () => {
          state.isSortedByDate = !state.isSortedByDate;
          state.isClear = state.isSortedByDate;
        }
      "
    >
      Сортировать по дате создания
    </YButton>
    <YButton
      class="filters__btn"
      type="secondary"
      size="small"
      :class="{ active: state.isSortedByOwn }"
      @click="
        () => {
          state.isSortedByOwn = !state.isSortedByOwn;
          state.isClear = state.isSortedByOwn;
        }
      "
    >
      Показать мои
    </YButton>
    <YButton
      class="filters__btn"
      type="ghost"
      size="small"
      :disabled="!state.isClear"
      @click="clearFilters"
    >
      Сбросить
    </YButton>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';

const emits = defineEmits(['unmount']);

const state = reactive({
  isSortedByAttention: false,
  isSortedByDate: false,
  isSortedByOwn: false,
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

const clearFilters = () => {
  state.isSortedByAttention = false;
  state.isSortedByDate = false;
  state.isSortedByOwn = false;
  state.isClear = false;
};
</script>

<style scoped>
div.filters {
  display: flex;
  flex-direction: row;
  column-gap: 10px;
}

button.filters__btn:not(:last-child) {
  background-color: white;
  &.active {
    background-color: #ecf3ff;
  }
}

button.filters__btn:last-child {
  &:disabled {
    background-color: #f5f5f5;
    color: #757d8a;
  }
}

button.ghost-yui-kit {
  background-color: white;
}
</style>
