import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { WidgetDashboard } from '@pksep/erp-widgets';
import TimeTrackingAnalytics from '@/views/TimeTracking/TimeTrackingAnalytics.vue';
import { buildTimeAnalytics } from '@/views/TimeTracking/time-analytics';
import { getTimeDays } from '@/views/TimeTracking/time-tracking';
import {
  getTimeChartSelection,
  timeAnalyticsChart
} from '@/views/TimeTracking/time-analytics-charts';
import { filterTimeSelection } from '@/views/TimeTracking/time-tracking';
import type { ITimeEntry } from '@/views/TimeTracking/interface/time-tracking';

enableAutoUnmount(afterEach);

const days = getTimeDays(new Date(2026, 10, 1), new Date(2026, 10, 4));
const employees = [
  { key: 'erp:7', employee: 'Абрамов И.В.', serviceNumber: '007' },
  { key: 'erp:19', employee: 'Перов Д.А.', serviceNumber: '019' },
  { key: 'erp:22', employee: 'Без записей', serviceNumber: '022' }
];

/** Проверяет разные исходные сущности и повторные записи времени одной задачи. */
function entry(key: string, overrides: Partial<ITimeEntry> = {}): ITimeEntry {
  return {
    key,
    employeeKey: 'erp:7',
    employee: 'Абрамов И.В.',
    serviceNumber: '007',
    date: '2026-11-01',
    minutes: 30,
    source: 'task',
    title: 'Задача',
    context: 'Проект',
    comment: '',
    record: { kind: 'task', projectId: 1, taskId: 9 },
    ...overrides
  };
}

const entries = [
  entry('task:1'),
  entry('task:2'),
  entry('task:3', {
    date: '2026-11-02',
    record: { kind: 'task', projectId: 2, taskId: 9 }
  }),
  entry('task:4', { employeeKey: 'erp:19' }),
  entry('work:1', {
    source: 'work',
    minutes: 60,
    record: { kind: 'work', markId: 9 }
  }),
  entry('manual:1', {
    source: 'manual',
    minutes: 15,
    record: { kind: 'manual' }
  })
];

describe('Time analytics over the existing filtered report', () => {
  it('counts unique tasks across projects and employees without counting repeated entries as tasks', (): void => {
    const data = buildTimeAnalytics([...entries, entries[0]], days, employees);
    expect(data.total).toBe(195);
    expect([data.task, data.work, data.manual]).toEqual([120, 60, 15]);
    expect([data.tasks, data.marks, data.activeDays]).toEqual([2, 1, 2]);
    expect(data.days.map(day => day.tasks)).toEqual([1, 1, 0]);
    expect(data.days.map(day => day.marks)).toEqual([1, 0, 0]);
    expect(data.employees.map(employee => employee.total)).toEqual([
      165, 30, 0
    ]);
    expect(data.averageMinutes).toBe(65);
  });

  it('respects period, employee and source selection, retains zero days and fractional work minutes', (): void => {
    const data = buildTimeAnalytics(
      [
        entry('out-of-range', { date: '2026-10-31' }),
        entry('other-employee', { employeeKey: 'erp:19' }),
        entry('fraction1', {
          source: 'work',
          minutes: 0.25,
          record: { kind: 'work', markId: 1 }
        }),
        entry('fraction2', {
          source: 'work',
          minutes: 0.5,
          record: { kind: 'work', markId: 2 }
        })
      ],
      days,
      [employees[0]]
    );
    expect(data.total).toBe(0.75);
    expect(data.tasks).toBe(0);
    expect(data.marks).toBe(2);
    expect(data.days.map(day => day.work)).toEqual([0.75, 0, 0]);
    expect(buildTimeAnalytics([], days, employees).averageMinutes).toBe(0);
  });

  it('uses the CRM dashboard, updates metrics with filtered props and supports removing charts', async (): Promise<void> => {
    const wrapper = mount(TimeTrackingAnalytics, {
      props: { entries, days, employees, loading: false, error: '' },
      global: { stubs: { DashboardChart: true } }
    });
    expect(wrapper.getComponent(WidgetDashboard).props('layout')).toHaveLength(
      4
    );
    expect(wrapper.findAll('dd').map(item => item.text())).toEqual([
      '3ч 15м',
      '2',
      '1',
      '2',
      '1ч 5м'
    ]);
    await wrapper
      .get('button[aria-label="Убрать Время по дням"]')
      .trigger('click');
    expect(wrapper.getComponent(WidgetDashboard).props('layout')).toHaveLength(
      3
    );
    await wrapper.setProps({
      entries: entries.filter(item => item.source === 'work')
    });
    expect(wrapper.findAll('dd').map(item => item.text())).toEqual([
      '1ч',
      '0',
      '1',
      '1',
      '1ч'
    ]);
    await wrapper.setProps({ loading: true });
    expect(wrapper.findComponent(WidgetDashboard).exists()).toBe(true);
    expect(
      wrapper.findAll('[data-testid="TimeTracking-MetricSkeleton"]')
    ).toHaveLength(5);
    expect(
      wrapper.findAll('[data-testid="TimeTracking-ChartSkeleton"]')
    ).toHaveLength(3);
    expect(wrapper.findAll('dd').every(item => !item.text())).toBe(true);
    expect(wrapper.get('[role="status"]').attributes('aria-label')).toBe(
      'Загрузка аналитики'
    );
    await wrapper.setProps({
      loading: false,
      entries: [],
      error: 'Источник недоступен'
    });
    expect(wrapper.text()).toContain('Источник недоступен');
    expect(wrapper.findAll('dd')).toHaveLength(0);
    await wrapper.setProps({ error: '' });
    expect(wrapper.text()).toContain(
      'За выбранный период время ещё не записано'
    );
  });

  it('keeps minute values, explicit source labels and text-only tooltips in all chart options', (): void => {
    const data = buildTimeAnalytics(entries, days, employees);
    for (const id of ['daily', 'employees', 'activity', 'sources']) {
      const chart = timeAnalyticsChart(id, data, '#ffffff');
      expect(chart.textStyle?.color).toBe('#ffffff');
      expect(chart.tooltip).toMatchObject({
        renderMode: 'richText',
        backgroundColor: '#181818',
        textStyle: { color: '#ffffff' }
      });
      expect(chart.series).toBeDefined();
    }
    expect(timeAnalyticsChart('employees', data, '#fff').yAxis).toMatchObject({
      data: ['Перов Д.А.', 'Абрамов И.В.']
    });
    expect(timeAnalyticsChart('daily', data, '#fff').series).toMatchObject([
      { name: 'Задачи', data: [{ value: 90 }, { value: 30 }, { value: 0 }] },
      {
        name: 'Результаты работ',
        data: [{ value: 60 }, { value: 0 }, { value: 0 }]
      },
      {
        name: 'Записи времени',
        data: [{ value: 15 }, { value: 0 }, { value: 0 }]
      }
    ]);
    const withoutWork = buildTimeAnalytics(
      entries.filter(item => item.source !== 'work'),
      days,
      employees
    );
    expect(
      timeAnalyticsChart('sources', withoutWork, '#fff').series
    ).toMatchObject([
      {
        data: [
          { name: 'Задачи', itemStyle: { color: '#749dff' } },
          { name: 'Записи времени', itemStyle: { color: '#ad8aee' } }
        ]
      }
    ]);
  });

  it('opens only records of the clicked employee and source despite sorted bars, ignoring zero and legend clicks', async (): Promise<void> => {
    const wrapper = mount(TimeTrackingAnalytics, {
      props: { entries, days, employees, loading: false, error: '' },
      global: { stubs: { DashboardChart: true } }
    });
    const data = buildTimeAnalytics(entries, days, employees);
    const chart = timeAnalyticsChart('employees', data, '#fff');
    if (!Array.isArray(chart.series) || !Array.isArray(chart.series[1].data))
      throw new Error('Expected source series');
    const point = chart.series[1].data[1];
    const scope = getTimeChartSelection({
      componentType: 'series',
      data: point
    });
    expect(scope).toEqual({ employeeKey: 'erp:7', source: 'work' });
    expect(filterTimeSelection(entries, scope).map(item => item.key)).toEqual([
      'work:1'
    ]);
    const graph = wrapper.findAllComponents({ name: 'DashboardChart' })[1];
    graph.vm.$emit('click', { componentType: 'series', data: point });
    expect(wrapper.emitted('select')).toEqual([[scope]]);
    graph.vm.$emit('click', { componentType: 'legend', data: point });
    graph.vm.$emit('click', {
      componentType: 'series',
      data: chart.series[1].data[0]
    });
    expect(wrapper.emitted('select')).toHaveLength(1);
  });

  it('keeps day and source scopes consistent with the visible records across all four charts', (): void => {
    const data = buildTimeAnalytics(entries, days, employees);
    const cases = [
      {
        id: 'daily',
        series: 0,
        point: 0,
        expected: ['task:1', 'task:2', 'task:4']
      },
      { id: 'daily', series: 1, point: 0, expected: ['work:1'] },
      { id: 'activity', series: 0, point: 1, expected: ['task:3'] },
      { id: 'activity', series: 1, point: 0, expected: ['work:1'] },
      { id: 'sources', series: 0, point: 2, expected: ['manual:1'] }
    ];
    for (const testCase of cases) {
      const option = timeAnalyticsChart(testCase.id, data, '#fff');
      if (
        !Array.isArray(option.series) ||
        !Array.isArray(option.series[testCase.series].data)
      )
        throw new Error('Expected chart data');
      const point = option.series[testCase.series].data[testCase.point];
      const scope = getTimeChartSelection({
        componentType: 'series',
        data: point
      });
      expect(filterTimeSelection(entries, scope).map(item => item.key)).toEqual(
        testCase.expected
      );
    }
    const scoped = entries.filter(item => item.employeeKey === 'erp:19');
    expect(filterTimeSelection(scoped, { source: 'work' })).toEqual([]);
    expect(
      getTimeChartSelection({
        componentType: 'series',
        data: { timeSelection: { source: 'unknown' } }
      })
    ).toBeNull();
    expect(
      getTimeChartSelection({
        componentType: 'series',
        data: { timeSelection: { source: 'task', employeeKey: 7 } }
      })
    ).toBeNull();
    expect(getTimeChartSelection(new MouseEvent('click'))).toBeNull();
  });
});
