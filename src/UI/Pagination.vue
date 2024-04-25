<template>
  <div class="pagination-main">
    <div class="item menu_span td-row slider" @click="paginateIncrement">
      <unicon name="angle-left-b" fill="blue" width="20" height="15" />
    </div>

    <div class="container_item">
      <div
        v-for="item of Array.from({ length: state.getLength }, (_, inx) => inx)"
        :key="item"
        :class="
          'item menu_span td-row ' + (state.current == item && 'td-row-all')
        "
        @click="changePaginate(item)"
      >
        {{ item + 1 }}
      </div>
    </div>

    <div class="item menu_span td-row slider" @click="paginateDecrement">
      <unicon name="angle-right-b" fill="blue" width="20" height="15" />
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, watch } from 'vue';
const props = defineProps({
  len: {
    type: Number,
    default: 0
  }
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
  justify-content: center;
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
