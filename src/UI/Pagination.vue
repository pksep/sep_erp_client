<template>
  <div
    class="pagination-main"
    data-testid="Pagination-PaginationMain-Container"
  >
    <div
      class="item menu_span td-row slider"
      @click="paginateIncrement"
      data-testid="Pagination-LeftArrow-Container"
    >
      <unicon
        name="angle-left-b"
        fill="blue"
        width="20"
        height="15"
        data-testid="Pagination-LeftArrow-Unicon"
      />
    </div>

    <div
      class="container_item"
      data-testid="Pagination-ContainerItem-Container"
    >
      <div
        v-for="item of Array.from({ length: state.getLength }, (_, inx) => inx)"
        :key="item"
        :class="
          'item menu_span td-row ' + (state.current == item && 'td-row-all')
        "
        @click="changePaginate(item)"
        data-testid="Pagination-PageItem-Container"
      >
        {{ item + 1 }}
      </div>
    </div>

    <div
      class="item menu_span td-row slider"
      @click="paginateDecrement"
      data-testid="Pagination-RightArrow-Container"
    >
      <unicon
        name="angle-right-b"
        fill="blue"
        width="20"
        height="15"
        data-testid="Pagination-RightArrow-Unicon"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { IPaginationProps } from '@/UI/interfaces/interfaces';
const props = withDefaults(defineProps<IPaginationProps>(), {
  len: 0
});
const emits = defineEmits(['unmount']);

const state = reactive({
  current: 0,
  getLength: computed(() => Math.ceil(props.len / 25))
});

const changePaginate = item => {
  state.current = item;
};

const paginateIncrement = () => {
  if (state.current > 0) state.current--;
};

const paginateDecrement = () => {
  if (state.current < state.getLength - 1) state.current++;
};

watch(
  () => state.current,
  newVal => emits('unmount', newVal)
);
</script>

<style scoped>
.pagination-main {
  display: flex;
  user-select: none;
  max-width: 100%;
  justify-content: center;
  align-items: center;
}
.container_item {
  max-width: 80%;
  display: flex;
  align-items: center;
  overflow: auto;
}

.item {
  padding: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.pagination-main .slider:first-child {
  margin-right: 5px;
}

.pagination-main .slider:last-child {
  margin-left: 5px;
}
</style>
