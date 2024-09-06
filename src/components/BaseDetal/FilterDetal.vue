<template>
  <div class="detailsdb__filters">
    <YButton
      class="detailsdb__btn"
      type="secondary"
      size="small"
      backgroundColor="#fff"
      @click="emits('attention')"
    >
      Сортировать по отметке
    </YButton>
    <YButton
      class="detailsdb__btn"
      type="secondary"
      size="small"
      backgroundColor="#fff"
      @click="emits('date_first')"
    >
      Сортировать по дате создания
    </YButton>
    <YButton
      class="detailsdb__btn"
      type="secondary"
      size="small"
      backgroundColor="#fff"
      @click="emits('my_object')"
    >
      Показать мои
    </YButton>
    <YButton
      class="detailsdb__btn"
      type="secondar"
      size="small"
      :disabled="!props.isClear"
      @click="emits('clear_filters')"
    >
      Сбросить
    </YButton>
  </div>
</template>

<script setup lang="ts">
/*
import { reactive } from 'vue';

const state = reactive({
  isSortedByAttention: false,
  isSortedByDate: false,
  isSortedByOwn: false
});
*/

const props = defineProps<{
  isClear: boolean;
}>();

const emits = defineEmits([
  'attention',
  'date_first',
  'my_object',
  'clear_filters'
]);

/*
const keySearch = async string => {
  state.loader = true;
  emit('clearAllItemsMutation');
  state.searchData = string.trim();
  state.currentPage = 1;
  await updateData();
  state.loader = false;
};

const clearFilters = () => {
  emit('clearAllItemsMutation');
  state.isSortedByAttention = false;
  state.isSortedByDate = false;
  state.isSortedByOperations = false;
  state.isSortedByOwn = false;
  state.searchData = '';
  state.currentPage = 1;
};

const updateData = async () => {
  state.loader = true;
  await emit('paginationFetch', {
    page: state.currentPage,
    searchString: state.searchData,
    isSortedByAttention: state.isSortedByAttention,
    isSortedByDate: state.isSortedByDate,
    isSortedByOwn: state.isSortedByOwn,
    isSortedByOperations: state.isSortedByOperations,
    listCbed: JSON.stringify(state.oneProductListCbed),
    listDetal: JSON.stringify(state.oneProductListDetal)
  });
  state.loader = false;
};

watch(
  [
    () => state.isSortedByAttention,
    () => state.isSortedByDate,
    () => state.isSortedByOwn,
    () => state.isSortedByOperations
  ],
  () => {
    keySearch('');
  }
);
*/
</script>

<style scoped>
.detailsdb__filters {
  display: flex;
  flex-direction: row;
  column-gap: 10px;
}
</style>
