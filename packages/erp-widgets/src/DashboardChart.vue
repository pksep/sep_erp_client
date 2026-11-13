<template>
  <VChart
    class="dashboard-chart"
    autoresize
    :option="option"
    @click="event => emit('click', event)"
  />
</template>
<script setup lang="ts">
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import type { ECElementEvent } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import {
  GaugeChart,
  LineChart,
  FunnelChart,
  BarChart,
  PieChart
} from 'echarts/charts';
import {
  GridComponent,
  TooltipComponent,
  LegendComponent
} from 'echarts/components';
import type { DashboardChartProps } from './interface/widgets';

use([
  CanvasRenderer,
  GaugeChart,
  LineChart,
  FunnelChart,
  BarChart,
  PieChart,
  GridComponent,
  TooltipComponent,
  LegendComponent
]);
defineProps<DashboardChartProps>();

const emit = defineEmits<{ click: [event: ECElementEvent] }>();
</script>
<style scoped>
.dashboard-chart {
  width: 100%;
  height: 100%;
  min-height: 0;
}
</style>
