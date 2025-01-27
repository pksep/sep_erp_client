<template>
  <div data-testid="MiniNavigation-MiniNavigation-root" ref="miniNavRefs">
    <div
      data-testid="MiniNavigation-POS-Menu"
      :class="props.pos == 'x' ? 'pos_x menu_span' : 'pos_y menu_span'"
    >
      <span
        class="td-row"
        @click="e => clcikSpan(1, e.target)"
        v-if="props.default_item"
        ref="oneRefs"
        data-testid="MiniNavigation-POS-All"
        >Все</span
      >
      <span
        class="td-row"
        v-for="(dat, inx) of props.arrData"
        :key="dat"
        data-testid="MiniNavigation-POS-Data"
        :class="
          !props.default_item && inx === (props?.defaultIndex || 0)
            ? 'td-row td-row-all'
            : ''
        "
        @click="e => clcikSpan(inx + 2, e.target)"
        >{{ dat }}</span
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { onMounted, reactive, ref } from 'vue';
import { IMiniNavigationProps } from '@/UI/interfaces/interfaces';

const props = withDefaults(defineProps<IMiniNavigationProps>(), {
  pos: 'x',
  arrData: () => [],
  default_item: true
});
const emits = defineEmits(['unmount']);

const state = reactive({
  span: null
});

const miniNavRefs = ref(null);
const oneRefs = ref(null);

const clcikSpan = (inx, e, init = false) => {
  const selectInx = props.default_item ? inx : --inx;

  if (!init) {
    const all_tr = miniNavRefs.value.getElementsByClassName('td-row-all');
    for (const item of all_tr) {
      item.classList.remove('td-row-all');
    }
  }

  state.span = eSelectSpan(state.span, e);
  emits('unmount', selectInx);
};

onMounted(() => {
  if (oneRefs.value) clcikSpan(1, oneRefs.value, true);
});
</script>

<style>
.pos_y {
  display: flex;
  flex-direction: column;
}
.pos_y > span:not(:last-child) {
  border-bottom: 1px solid #d3d3d3;
}

.pos_y > span {
  font-size: 14px;
  padding: 10px 5px 10px 5px;
}
</style>
