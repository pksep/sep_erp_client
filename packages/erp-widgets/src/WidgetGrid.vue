<template>
  <GridLayout
    v-if="localLayout.length"
    v-model:layout="localLayout"
    class="sensor-dashboard__grid"
    :col-num="12"
    :is-draggable="true"
    :is-resizable="true"
    :row-height="65"
    :use-css-transforms="true"
    :vertical-compact="true"
  >
    <GridItem
      v-for="item in localLayout"
      :key="item.i"
      drag-allow-from=".sensor-dashboard__header"
      drag-ignore-from=".sensor-dashboard__interactive"
      :x="item.x"
      :y="item.y"
      :w="item.w"
      :h="item.h"
      :i="item.i"
      :min-w="minimumSize?.(item.i).w || 1"
      :min-h="minimumSize?.(item.i).h || 1"
    >
      <slot :item="item" />
    </GridItem>
  </GridLayout>
</template>
<script setup lang="ts">
import { ref, watch } from 'vue';
import { GridLayout, GridItem } from 'grid-layout-plus';
import { sameWidgetLayout } from './layout';
import type { WidgetGridProps, WidgetLayoutItem } from './interface/widgets';

const props = defineProps<WidgetGridProps>();
const emit = defineEmits<{
  (event: 'update:layout', layout: WidgetLayoutItem[]): void;
}>();
const localLayout = ref<WidgetLayoutItem[]>([]);

watch(
  () => props.layout,
  next => {
    // Не пересоздаём массив при обновлении показателей графика.
    if (!sameWidgetLayout(next, localLayout.value))
      localLayout.value = next.map(item => ({ ...item }));
  },
  { deep: true, immediate: true }
);

watch(
  localLayout,
  next => {
    if (!sameWidgetLayout(next, props.layout))
      emit(
        'update:layout',
        next.map(item => ({ ...item }))
      );
  },
  { deep: true }
);
</script>
