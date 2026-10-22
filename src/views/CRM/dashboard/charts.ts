import { CRM_STAGES, type CrmDashboard } from '@pksep/crm-contracts';
import type { DashboardChartProps, DashboardWidget } from '@pksep/erp-widgets';
import { formatCrmAmount } from '../form/record-data';

export const CRM_DASHBOARD_WIDGETS: DashboardWidget[] = [
  { id: 'funnel', label: 'Воронка продаж', w: 6, h: 5, minW: 4, minH: 4 },
  { id: 'stages', label: 'Стадии сделок', w: 6, h: 5, minW: 4, minH: 4 },
  { id: 'process', label: 'Процесс продаж', w: 6, h: 5, minW: 4, minH: 4 },
  { id: 'revenue', label: 'Доход от продаж', w: 6, h: 5, minW: 4, minH: 4 }
];

/** Строит представления над серверными итогами, без повторного финансового расчёта. */
export function dashboardChart(
  id: string,
  data: CrmDashboard,
  color: string,
  typography: DashboardChartProps['option']['textStyle'] = {}
): DashboardChartProps['option'] {
  const textStyle = { ...typography, color };
  const names = CRM_STAGES.map(stage => stage.label);
  const stages = CRM_STAGES.map(stage => ({
    name: stage.label,
    value: data.stages.find(item => item.stage === stage.value)?.count || 0
  }));
  if (id === 'funnel') {
    return {
      textStyle,
      tooltip: { trigger: 'item', textStyle },
      series: [
        {
          type: 'funnel',
          left: '5%',
          right: '5%',
          top: 15,
          bottom: 15,
          sort: 'none',
          minSize: '5%',
          label: { position: 'inside', ...textStyle },
          data: stages
        }
      ]
    };
  }
  if (id === 'stages') {
    return {
      textStyle,
      tooltip: { trigger: 'axis', textStyle },
      grid: { left: 10, right: 20, bottom: 15, top: 10, containLabel: true },
      yAxis: {
        type: 'category',
        data: names,
        axisLabel: { ...textStyle, width: 160, overflow: 'truncate' }
      },
      xAxis: { type: 'value', minInterval: 1, axisLabel: textStyle },
      series: [{ type: 'bar', data: stages.map(stage => stage.value) }]
    };
  }
  const days = data.days.map(day => day.day);
  const base: DashboardChartProps['option'] = {
    textStyle,
    tooltip: { trigger: 'axis', textStyle },
    grid: { left: 20, right: 20, top: 40, bottom: 20, containLabel: true },
    xAxis: { type: 'category', data: days, axisLabel: textStyle },
    yAxis: {
      type: 'value',
      minInterval: id === 'process' ? 1 : undefined,
      axisLabel: textStyle
    }
  };
  if (id === 'process') {
    return {
      ...base,
      legend: { top: 0, textStyle, data: ['Созданы', 'Успешно закрыты'] },
      series: [
        {
          name: 'Созданы',
          type: 'line',
          data: data.days.map(day => day.created)
        },
        {
          name: 'Успешно закрыты',
          type: 'line',
          data: data.days.map(day => day.won)
        }
      ]
    };
  }

  // Number используется только для координат графика; исходные суммы остаются строками.
  return {
    ...base,
    tooltip: {
      trigger: 'axis',
      textStyle,
      formatter: (parameters): string => {
        const point = Array.isArray(parameters) ? parameters[0] : parameters;
        const day = point ? data.days[point.dataIndex] : undefined;

        return day
          ? `${day.day}<br />Доход: ${formatCrmAmount(day.revenue)}`
          : '';
      }
    },
    series: [
      {
        name: 'Доход',
        type: 'bar',
        data: data.days.map(day => Number(day.revenue))
      }
    ]
  };
}
