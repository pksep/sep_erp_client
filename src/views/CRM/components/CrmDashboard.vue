<template>
  <section
    ref="dashboardElement"
    class="crm-dashboard"
    data-testid="CrmDashboard"
  >
    <WidgetDashboard
      v-model:layout="layout"
      data-tour-id="CrmDashboard-Widgets"
      :widgets="CRM_DASHBOARD_WIDGETS"
    >
      <template #toolbar="{ addWidget }">
        <header class="crm-dashboard__header">
          <YCalendar
            class="crm-dashboard__date"
            data-tour-id="CrmDashboard-Date"
            is-range
            is-small
            :range="range"
            @change="setRange"
          />
          <YButton :disabled="busy" :size="SizesEnum.small" @click="load"
            >Обновить</YButton
          >
          <WidgetAddDropdown
            class="crm-dashboard__chart-picker"
            :layout="layout"
            :widgets="CRM_DASHBOARD_WIDGETS"
            @add="addWidget"
          />
        </header>
        <p v-if="busy" role="status">Загрузка показателей…</p>
      </template>
      <template #title="{ label }">
        <BaseTitle>{{ label }}</BaseTitle>
      </template>
      <template #default="{ id }">
        <template v-if="data">
          <BaseTitle
            v-if="id === 'revenue'"
            class="crm-dashboard__revenue"
            data-testid="CrmDashboard-Revenue"
          >
            {{ formatCrmAmount(data.revenue) }}
          </BaseTitle>
          <DashboardChart
            :class="{ 'crm-dashboard__revenue-chart': id === 'revenue' }"
            :option="dashboardChart(id, data, chartColor, chartTypography)"
          />
        </template>
        <p v-else-if="!error">
          {{ busy ? 'Загрузка…' : 'Нет данных за выбранный период' }}
        </p>
      </template>
    </WidgetDashboard>
  </section>
</template>

<script setup lang="ts">
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import { inject, onMounted, onUnmounted, ref, watch } from 'vue';
import {
  SizesEnum,
  Button as YButton,
  Calendar as YCalendar,
  type IRangeForDatePicker
} from '@pksep/yui';
import {
  DashboardChart,
  WidgetAddDropdown,
  WidgetDashboard,
  type DashboardChartProps,
  type WidgetLayoutItem
} from '@pksep/erp-widgets';
import '@pksep/erp-widgets/styles';
import {
  crmDashboardQuerySchema,
  type CrmDashboard
} from '@pksep/crm-contracts';
import { CRM_WORKSPACE_HOST } from '../interface/crm-workspace';
import { crmApi } from '../api/crm-api';
import { CRM_DASHBOARD_WIDGETS, dashboardChart } from '../dashboard/charts';
import {
  loadDashboardLayout,
  saveDashboardLayout
} from '../dashboard/layout-storage';
import { formatCrmAmount } from '../form/record-data';

const host = inject(CRM_WORKSPACE_HOST);
const dashboardElement = ref<HTMLElement | null>(null);
const today = new Date();
const range = ref<IRangeForDatePicker>({
  start: new Date(today.getFullYear(), today.getMonth(), 1),
  end: today
});
const layout = ref<WidgetLayoutItem[]>([]);
const data = ref<CrmDashboard | null>(null);
const busy = ref(false);
const error = ref('');
const chartColor = ref('#666');
const chartTypography = ref<DashboardChartProps['option']['textStyle']>({});
let generation = 0;
let active = true;

/** Сохраняет выбранный календарный день без сдвига из-за часового пояса. */
function calendarDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** Общий фильтр применяется ко всем четырём показателям Dashboard. */
async function load(): Promise<void> {
  const requestGeneration = ++generation;
  error.value = '';
  busy.value = false;
  data.value = null;
  if (!range.value.start || !range.value.end) {
    error.value = 'Выберите начало и конец периода';
    return;
  }
  const query = crmDashboardQuerySchema.safeParse({
    from: calendarDay(range.value.start),
    to: calendarDay(range.value.end)
  });
  if (!query.success) {
    error.value = query.error.issues[0]?.message || 'Проверьте период';
    return;
  }
  busy.value = true;
  try {
    const result = await crmApi.dashboard(query.data);
    if (active && requestGeneration === generation) data.value = result;
  } catch (cause) {
    if (active && requestGeneration === generation)
      error.value =
        cause instanceof Error
          ? cause.message
          : 'Не удалось загрузить показатели';
  } finally {
    if (active && requestGeneration === generation) busy.value = false;
  }
}

/** Календарь YUI используется также другими разделами ERP. */
async function setRange(
  value: Date | IRangeForDatePicker | null
): Promise<void> {
  if (!value || value instanceof Date) return;
  range.value = value;
  await load();
}

watch(
  layout,
  value => {
    if (host) saveDashboardLayout(localStorage, host.currentUserId(), value);
  },
  { deep: true }
);
onMounted(async (): Promise<void> => {
  if (dashboardElement.value) {
    // Canvas получает ту же типографику, что обычный текст внутри ERP.
    const text = getComputedStyle(dashboardElement.value);
    const fontSize = Number.parseFloat(text.fontSize);
    const fontWeight = Number.parseInt(text.fontWeight, 10);

    chartTypography.value = {
      fontFamily: text.fontFamily,
      ...(Number.isFinite(fontSize) ? { fontSize } : {}),
      fontWeight: Number.isFinite(fontWeight)
        ? fontWeight
        : text.fontWeight === 'bold'
          ? 'bold'
          : 'normal'
    };
  }

  chartColor.value =
    getComputedStyle(document.documentElement)
      .getPropertyValue('--text-primary')
      .trim() || '#666';
  if (host)
    layout.value = loadDashboardLayout(localStorage, host.currentUserId());
  await load();
});
onUnmounted(() => {
  active = false;
  generation += 1;
});
</script>

<style scoped>
.crm-dashboard__chart-picker {
  --width: max-content;
  max-width: 100%;
  flex: 0 0 auto;
}
.crm-dashboard__chart-picker :deep(.select-list-yui-kit__current) {
  min-height: 40px;
  box-sizing: border-box;
  gap: 10px;
}
.crm-dashboard__chart-picker :deep(.select-list-yui-kit__list) {
  width: max-content;
  max-width: calc(100vw - 32px);
}
.crm-dashboard :deep(.widget-dashboard__grid) {
  margin: -10px;
}
.crm-dashboard {
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-height: 450px;
}
.crm-dashboard__header {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: flex-start;
  flex-wrap: wrap;
}
.crm-dashboard__date {
  height: 40px;
  box-sizing: border-box;
}
.crm-dashboard__date :deep(.date-picker-yui-kit__header-btn) {
  height: 40px;
  box-sizing: border-box;
  padding: 0 10px;
}
.crm-dashboard__date :deep(.date-picker-close-yui-kit) {
  height: 24px;
  min-height: 24px;
  padding: 0;
}
.crm-dashboard__revenue {
  margin: 0;
  height: 36px;
}
.crm-dashboard__revenue-chart {
  height: calc(100% - 36px);
}
</style>
