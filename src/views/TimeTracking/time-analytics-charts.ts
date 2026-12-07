import type { DashboardChartProps, DashboardWidget } from '@pksep/erp-widgets';
import type { ITimeAnalytics } from './interface/time-analytics';
import type { ITimeSelection } from './interface/time-tracking';
import { formatTimeAnalyticsHours } from './time-analytics';

export const TIME_ANALYTICS_WIDGETS: DashboardWidget[] = [
  { id: 'daily', label: 'Время по дням', w: 6, h: 5, minW: 4, minH: 4 },
  {
    id: 'employees',
    label: 'Время по сотрудникам',
    w: 6,
    h: 5,
    minW: 4,
    minH: 4
  },
  {
    id: 'activity',
    label: 'Задачи и отметки по дням',
    w: 6,
    h: 5,
    minW: 4,
    minH: 4
  },
  { id: 'sources', label: 'Источники времени', w: 6, h: 5, minW: 4, minH: 4 }
];

const SOURCES = [
  { key: 'task', label: 'Задачи' },
  { key: 'work', label: 'Результаты работ' },
  { key: 'manual', label: 'Записи времени' }
] as const;

/** Передаёт проверенные показатели в тот же компонент графиков, что панель CRM. */
export function timeAnalyticsChart(
  id: string,
  data: ITimeAnalytics,
  color: string,
  typography: DashboardChartProps['option']['textStyle'] = {}
): DashboardChartProps['option'] {
  const textStyle = { ...typography, color };
  const palette = ['#749dff', '#50b982', '#ad8aee'];
  const tooltip = {
    renderMode: 'richText' as const,
    backgroundColor: '#181818',
    borderWidth: 0,
    textStyle: { ...typography, color: '#ffffff' }
  };

  const base: DashboardChartProps['option'] = {
    color: palette,
    textStyle,
    // Canvas-подсказки показывают имена как текст, без интерпретации HTML.
    tooltip: {
      ...tooltip,
      trigger: 'axis',
      valueFormatter: value => formatTimeAnalyticsHours(Number(value))
    },
    legend: { top: 0, textStyle },
    grid: { left: 12, right: 20, top: 55, bottom: 16, containLabel: true }
  };

  if (id === 'sources') {
    return {
      ...base,
      tooltip: {
        ...tooltip,
        trigger: 'item',
        valueFormatter: value => formatTimeAnalyticsHours(Number(value))
      },
      series: [
        {
          type: 'pie',
          radius: ['35%', '65%'],
          center: ['50%', '58%'],
          label: {
            color,
            formatter: point =>
              `${point.name}: ${formatTimeAnalyticsHours(Number(point.value))}`
          },
          data: SOURCES.map((source, index) => ({
            name: source.label,
            value: data[source.key] / 60,
            timeSelection: { source: source.key },
            itemStyle: { color: palette[index] }
          })).filter(source => source.value > 0)
        }
      ]
    };
  }

  if (id === 'employees') {
    const employees = data.employees.filter(employee => employee.total > 0);

    // Пустой отбор оставляет подписи сотрудников, а не скрывает весь график.
    if (!employees.length) employees.push(...data.employees);
    employees.sort((left, right) => left.total - right.total);

    return {
      ...base,
      grid: { left: 12, right: 20, top: 55, bottom: 45, containLabel: true },
      xAxis: {
        type: 'value',
        name: 'Время, чч:мм',
        nameLocation: 'middle',
        nameGap: 28,
        nameTextStyle: textStyle,
        axisLabel: {
          ...textStyle,
          formatter: value => formatTimeAnalyticsHours(Number(value))
        }
      },
      yAxis: {
        type: 'category',
        data: employees.map(employee => employee.employee),
        axisLabel: { ...textStyle, width: 130, overflow: 'truncate' }
      },
      series: SOURCES.map(source => ({
        name: source.label,
        type: 'bar',
        stack: 'time',
        data: employees.map(employee => ({
          value: employee[source.key] / 60,
          timeSelection: { employeeKey: employee.key, source: source.key }
        }))
      }))
    };
  }

  const axes: DashboardChartProps['option'] = {
    xAxis: {
      type: 'category',
      data: data.days.map(day => day.label),
      axisLabel: textStyle
    },
    yAxis: {
      type: 'value',
      name: id === 'activity' ? 'Количество' : 'Время, чч:мм',
      minInterval: id === 'activity' ? 1 : undefined,
      nameTextStyle: { ...textStyle, align: 'left' },
      axisLabel:
        id === 'activity'
          ? textStyle
          : {
              ...textStyle,
              formatter: value => formatTimeAnalyticsHours(Number(value))
            }
    }
  };

  if (id === 'activity') {
    return {
      ...base,
      ...axes,
      tooltip: { ...tooltip, trigger: 'axis' },
      series: [
        {
          name: 'Задачи с записью времени',
          type: 'line',
          data: data.days.map(day => ({
            value: day.tasks,
            timeSelection: { date: day.key, source: 'task' }
          }))
        },
        {
          name: 'Отметки',
          type: 'line',
          data: data.days.map(day => ({
            value: day.marks,
            timeSelection: { date: day.key, source: 'work' }
          }))
        }
      ]
    };
  }

  return {
    ...base,
    ...axes,
    series: SOURCES.map(source => ({
      name: source.label,
      type: 'bar',
      stack: 'time',
      data: data.days.map(day => ({
        value: day[source.key] / 60,
        timeSelection: { date: day.key, source: source.key }
      }))
    }))
  };
}

/** Читает принадлежность точки из её данных, независимо от сортировки и подписей. */
export function getTimeChartSelection(event: unknown): ITimeSelection | null {
  if (
    !event ||
    typeof event !== 'object' ||
    !('componentType' in event) ||
    event.componentType !== 'series' ||
    !('data' in event) ||
    !event.data ||
    typeof event.data !== 'object' ||
    !('timeSelection' in event.data)
  )
    return null;

  const scope = event.data.timeSelection;
  if (
    !scope ||
    typeof scope !== 'object' ||
    !('source' in scope) ||
    (scope.source !== 'task' &&
      scope.source !== 'work' &&
      scope.source !== 'manual')
  )
    return null;
  if (
    'employeeKey' in scope &&
    (typeof scope.employeeKey !== 'string' || !scope.employeeKey)
  )
    return null;
  if (
    'date' in scope &&
    (typeof scope.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(scope.date))
  )
    return null;

  return {
    source: scope.source,
    ...('employeeKey' in scope && typeof scope.employeeKey === 'string'
      ? { employeeKey: scope.employeeKey }
      : {}),
    ...('date' in scope && typeof scope.date === 'string'
      ? { date: scope.date }
      : {})
  };
}
