<template>
  <div class="detailsdb__filters">
    <YButton
      class="detailsdb__btn"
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
      class="detailsdb__btn"
      type="secondary"
      size="small"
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
      class="detailsdb__btn"
      type="secondary"
      size="small"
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
      class="detailsdb__btn-clear"
      type="secondar"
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
.detailsdb__filters {
  display: flex;
  flex-direction: row;
  column-gap: 10px;
}

.detailsdb__btn {
  background-color: white !important;
}

.detailsdb__btn-clear {
  color: #757D8A !important;
}
</style>
