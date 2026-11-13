<template>
  <section
    ref="root"
    class="time-analytics"
    data-testid="TimeTracking-Analytics"
    data-tour-id="TimeTracking-Analytics"
    :aria-busy="loading"
  >
    <div
      v-if="loading"
      aria-label="Загрузка аналитики"
      class="time-analytics__loading"
      role="status"
    >
      <YSkeleton
        v-for="item in 4"
        :key="item"
        class="time-analytics__skeleton"
      />
    </div>
    <p v-else-if="error" role="status">{{ error }}</p>
    <p v-else-if="!entries.length" role="status">
      За выбранный период время ещё не записано
    </p>
    <template v-else>
      <dl class="time-analytics__summary">
        <div
          v-for="metric in metrics"
          :key="metric.label"
          class="time-analytics__metric"
        >
          <dt>{{ metric.label }}</dt>
          <dd>
            <BaseTitle>{{ metric.value }}</BaseTitle>
          </dd>
        </div>
      </dl>
      <p class="time-analytics__note">
        Показаны фактические записи времени. Количество задач не означает
        количество завершённых задач.
      </p>
      <WidgetDashboard
        v-model:layout="layout"
        :widgets="TIME_ANALYTICS_WIDGETS"
      >
        <template #title="{ label }"
          ><BaseTitle>{{ label }}</BaseTitle></template
        >
        <template #default="{ id }">
          <div class="time-analytics__chart">
            <DashboardChart
              :option="
                timeAnalyticsChart(id, analytics, chartColor, chartTypography)
              "
              :style="
                id === 'employees'
                  ? { minHeight: `${employeeChartHeight}px` }
                  : undefined
              "
            />
          </div>
        </template>
      </WidgetDashboard>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onActivated, onBeforeUnmount, onMounted, ref } from 'vue';
import { Skeleton as YSkeleton } from '@pksep/yui';
import {
  DashboardChart,
  WidgetDashboard,
  type DashboardChartProps,
  type WidgetLayoutItem
} from '@pksep/erp-widgets';
import '@pksep/erp-widgets/styles';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import type { ITimeAnalyticsProps } from './interface/time-analytics';
import { buildTimeAnalytics } from './time-analytics';
import {
  TIME_ANALYTICS_WIDGETS,
  timeAnalyticsChart
} from './time-analytics-charts';
import { formatTrackedTime } from './time-tracking';

const props = defineProps<ITimeAnalyticsProps>();
const root = ref<HTMLElement | null>(null);
const chartColor = ref('');
const chartTypography = ref<DashboardChartProps['option']['textStyle']>({});
const layout = ref<WidgetLayoutItem[]>(
  TIME_ANALYTICS_WIDGETS.map((widget, index) => ({
    i: widget.id,
    x: (index % 2) * 6,
    y: Math.floor(index / 2) * 5,
    w: widget.w,
    h: widget.h
  }))
);
const analytics = computed(() =>
  buildTimeAnalytics(props.entries, props.days, props.employees)
);

const employeeChartHeight = computed(() =>
  Math.max(
    260,
    analytics.value.employees.filter(employee => employee.total > 0).length *
      26 +
      100
  )
);
const metrics = computed(() => [
  { label: 'Всего времени', value: formatTrackedTime(analytics.value.total) },
  { label: 'Задач с записью времени', value: analytics.value.tasks },
  { label: 'Отметок о выполнении', value: analytics.value.marks },
  { label: 'Дней с записями', value: analytics.value.activeDays },
  {
    label: 'В среднем за активный день сотрудника',
    value: formatTrackedTime(analytics.value.averageMinutes)
  }
]);
let themeObserver: MutationObserver | null = null;

/** Canvas наследует шрифт ERP и обновляет контраст при смене темы без перезагрузки. */
function updateChartTheme(): void {
  if (!root.value) return;
  const text = getComputedStyle(root.value);

  chartColor.value = text.color;
  chartTypography.value = {
    fontFamily: text.fontFamily,
    fontSize: Number.parseFloat(text.fontSize) || 14
  };
}

onMounted(() => {
  updateChartTheme();
  themeObserver = new MutationObserver(updateChartTheme);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'style']
  });
});

onBeforeUnmount(() => themeObserver?.disconnect());

onActivated(updateChartTheme);
</script>

<style scoped>
.time-analytics {
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-width: 0;
}
.time-analytics__summary {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin: 0;
}
.time-analytics__metric {
  flex: 1 1 150px;
  padding: 15px;
  border-radius: 10px;
  background: var(--surface-overlay);
}
.time-analytics__metric dd {
  margin: 10px 0 0;
}
.time-analytics__note {
  margin: 0;
}
.time-analytics__chart {
  height: 100%;
  overflow: auto;
}
.time-analytics__loading {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px;
}
.time-analytics__skeleton {
  height: 280px;
  border-radius: 10px;
}
@media (max-width: 700px) {
  .time-analytics__loading {
    grid-template-columns: 1fr;
  }
}
</style>
