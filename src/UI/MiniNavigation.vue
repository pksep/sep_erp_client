<template>
  <div :data-testid="props.dataTestid" ref="miniNavRefs">
    <div
      data-testid="MiniNavigation-POS-Menu"
      :class="props.pos == 'x' ? 'pos_x menu_span' : 'pos_y menu_span'"
    >
      <span
        :class="{ 'td-row': true, 'td-row-all': 1 === state.selectIndex }"
        @click="e => clcikSpan(1)"
        v-if="props.default_item"
        data-testid="MiniNavigation-POS-All"
        >Все</span
      >
      <span
        class="td-row"
        v-for="(dat, inx) of props.arrData"
        :key="dat"
        :data-testid="`MiniNavigation-POS-Data${inx}`"
        :class="{
          'td-row': true,
          'td-row-all':
            inx + 2 === state.selectIndex ||
            (!props.default_item && inx === (props?.defaultIndex || 0))
        }"
        @click="() => clcikSpan(inx + 2)"
      >
        {{ dat }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { IMiniNavigationProps } from '@/UI/interfaces/interfaces';

const props = withDefaults(defineProps<IMiniNavigationProps>(), {
  pos: 'x',
  arrData: () => [],
  default_item: true
});
const emits = defineEmits(['unmount']);

const state = reactive({
  span: null,
  selectIndex: props?.defaultIndex || 1
});

const miniNavRefs = ref(null);

const clcikSpan = (inx, init = false) => {
  const selectInx = props.default_item ? inx : --inx;

  if (!init) {
    const all_tr = miniNavRefs.value.getElementsByClassName('td-row-all');
    for (const item of all_tr) {
      item.classList.remove('td-row-all');
    }
  }

  state.selectIndex = inx;
  emits('unmount', selectInx);
};

onMounted(() => {
  clcikSpan(props?.defaultIndex || 1, true);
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
