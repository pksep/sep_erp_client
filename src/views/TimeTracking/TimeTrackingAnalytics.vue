<template>
  <section
    ref="root"
    class="time-analytics"
    data-testid="TimeTracking-Analytics"
    data-tour-id="TimeTracking-Analytics"
    :aria-busy="loading"
  >
    <p v-if="!loading && error" role="status">{{ error }}</p>
    <template v-else>
      <div
        v-if="loading"
        aria-label="Загрузка аналитики"
        class="time-analytics__status"
        role="status"
      >
        Загрузка аналитики
      </div>
      <dl class="time-analytics__summary" :aria-hidden="loading || undefined">
        <div
          v-for="metric in metrics"
          :key="metric.label"
          class="time-analytics__metric"
          :data-testid="loading ? 'TimeTracking-MetricSkeleton' : metric.testId"
        >
          <dt>
            <YSkeleton v-if="loading" class="time-analytics__label-skeleton" />
            <YTooltip
              v-else-if="metric.hint"
              data-testid="TimeTracking-NormCoefficient-Tooltip"
              type="black"
              :hint="metric.hint"
              ><span>{{ metric.label }}</span></YTooltip
            >
            <template v-else>{{ metric.label }}</template>
          </dt>
          <dd
            :class="{ 'time-analytics__metric-empty': metric.value === null }"
          >
            <YSkeleton
              v-if="loading"
              class="time-analytics__value-skeleton"
            /><template v-else>{{ metric.value ?? 'Нет данных' }}</template>
          </dd>
        </div>
      </dl>
      <WidgetDashboard
        v-model:layout="layout"
        :widgets="TIME_ANALYTICS_WIDGETS"
      >
        <template #title="{ label }"
          ><BaseTitle>{{ label }}</BaseTitle></template
        >
        <template #default="{ id }">
          <div class="time-analytics__chart">
            <div
              v-if="loading"
              aria-hidden="true"
              class="time-analytics__chart-skeleton"
              data-testid="TimeTracking-ChartSkeleton"
            >
              <YSkeleton class="time-analytics__legend-skeleton" />
              <YSkeleton
                v-if="id === 'sources'"
                class="time-analytics__pie-skeleton"
              />
              <div
                v-else
                class="time-analytics__plot-skeleton"
                :class="{
                  'time-analytics__plot-skeleton_horizontal': id === 'employees'
                }"
              >
                <YSkeleton
                  v-for="(size, index) in skeletonBars"
                  :key="index"
                  class="time-analytics__bar-skeleton"
                  :style="
                    id === 'employees'
                      ? { width: `${size}%` }
                      : { height: `${size}%` }
                  "
                />
              </div>
            </div>
            <DashboardChart
              v-else
              :option="
                timeAnalyticsChart(id, analytics, chartColor, chartTypography)
              "
              :style="
                id === 'employees'
                  ? { minHeight: `${employeeChartHeight}px` }
                  : undefined
              "
              @click="openChartSelection"
            />
          </div>
        </template>
      </WidgetDashboard>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onActivated, onBeforeUnmount, onMounted, ref } from 'vue';
import { Skeleton as YSkeleton, Tooltip as YTooltip } from '@pksep/yui';
import {
  DashboardChart,
  WidgetDashboard,
  type DashboardChartProps,
  type WidgetLayoutItem
} from '@pksep/erp-widgets';
import '@pksep/erp-widgets/styles';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import type { ITimeAnalyticsProps } from './interface/time-analytics';
import type { ITimeSelection } from './interface/time-tracking';
import { buildTimeAnalytics, formatTimeAnalyticsHours } from './time-analytics';
import {
  TIME_ANALYTICS_WIDGETS,
  timeAnalyticsChart,
  getTimeChartSelection
} from './time-analytics-charts';
import { filterTimeSelection } from './time-tracking';

const props = defineProps<ITimeAnalyticsProps>();
const emit = defineEmits<{ select: [selection: ITimeSelection] }>();
const skeletonBars = [35, 60, 45, 80, 65, 90, 50];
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

const employeeChartHeight = computed(() => {
  const activeCount = analytics.value.employees.filter(
    employee => employee.total > 0
  ).length;

  // При отсутствии времени график сохраняет выбранных сотрудников с нулями.
  return Math.max(
    260,
    (activeCount || analytics.value.employees.length) * 26 + 100
  );
});
const metrics = computed(() => [
  {
    label: 'Всего времени',
    value: formatTimeAnalyticsHours(analytics.value.total / 60)
  },
  { label: 'Задач с записями', value: analytics.value.tasks },
  { label: 'Отметок', value: analytics.value.marks },
  { label: 'Дней с записями', value: analytics.value.activeDays },
  {
    label: 'Среднее за день',
    value: formatTimeAnalyticsHours(analytics.value.averageMinutes / 60)
  },
  {
    label: 'Выполнение нормы',
    testId: 'TimeTracking-NormCoefficient',
    value:
      analytics.value.normCoefficient === null
        ? null
        : analytics.value.normCoefficient.toLocaleString('ru-RU', {
            maximumSignificantDigits: 3
          }),
    hint:
      analytics.value.normCoefficient === null
        ? 'Для расчёта нужны задачи с нормой и записанным временем в статусе «Завершено / На проверку» или «Архив». Выберите «Все записи» или «Задачи». Отметки и самостоятельное время в коэффициент не входят.'
        : `Норма ${formatTimeAnalyticsHours(analytics.value.normMinutes / 60)} / факт ${formatTimeAnalyticsHours(analytics.value.normActualMinutes / 60)}. 1 означает выполнение по норме, меньше 1: дольше нормы, больше 1: быстрее. Учтено ${analytics.value.normTasks} из ${analytics.value.completedTasks} завершённых задач с записями в отборе. Норма распределяется по времени между сотрудниками и периодами. Задачи без нормы, отметки и самостоятельное время не участвуют.`
  }
]);
let themeObserver: MutationObserver | null = null;

/** Открывает только существующие записи выбранного сегмента, без фоновых запросов. */
function openChartSelection(event: unknown): void {
  if (props.loading || props.error) return;
  const selection = getTimeChartSelection(event);
  if (!selection || !filterTimeSelection(props.entries, selection).length)
    return;

  emit('select', selection);
}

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
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 15px;
  margin: 0;
}
.time-analytics__metric {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 160px;
  box-sizing: border-box;
  text-align: center;
  padding: 15px;
  border-radius: 10px;
  background: var(--surface-overlay);
}
.time-analytics__metric dt {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  min-height: 2.6em;
  line-height: 1.3;
}
.time-analytics__metric dd {
  display: flex;
  flex: 1;
  order: -1;
  align-items: center;
  justify-content: center;
  margin: 0;
  font-size: clamp(26px, 2.6vw, 36px);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
  white-space: nowrap;
}
.time-analytics__metric dd.time-analytics__metric-empty {
  white-space: normal;
}
:global(
    .tooltip-yui-kit__hint.tooltip-yui-kit__hint_black[data-testid^='TimeTracking-NormCoefficient-Tooltip']
  ) {
  --tooltip-background-color: var(--text-black);
  --tooltip-color: var(--text-white);
}
.time-analytics__chart {
  height: 100%;
  overflow: auto;
}
.time-analytics :deep(.sensor-dashboard__grid) {
  margin: -10px;
}
.time-analytics__status {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.time-analytics__metric dt,
.time-analytics__metric dd {
  width: 100%;
}
.time-analytics__value-skeleton {
  width: 65%;
  height: 32px;
}
.time-analytics__label-skeleton {
  width: 85%;
  height: 16px;
}
.time-analytics__chart-skeleton {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
  box-sizing: border-box;
  padding: 15px;
}
.time-analytics__legend-skeleton {
  width: 70%;
  height: 16px;
  flex-shrink: 0;
}
.time-analytics__plot-skeleton {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  flex: 1;
  min-height: 0;
  gap: 12px;
  border-left: 1px solid var(--border-secondary);
  border-bottom: 1px solid var(--border-secondary);
  padding: 10px;
}
.time-analytics__bar-skeleton {
  flex: 1;
  border-radius: 4px 4px 0 0;
}
.time-analytics__plot-skeleton_horizontal {
  flex-direction: column;
  align-items: flex-start;
}
.time-analytics .time-analytics__pie-skeleton {
  width: min(70%, 220px);
  aspect-ratio: 1;
  border-radius: 50%;
  overflow: hidden;
  mask-image: radial-gradient(circle, transparent 38%, #000 39%);
  align-self: center;
  margin: auto;
}
@media (max-width: 1400px) {
  .time-analytics__summary {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 700px) {
  .time-analytics__summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
