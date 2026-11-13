import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { WidgetDashboard } from '@pksep/erp-widgets';
import TimeTrackingAnalytics from '@/views/TimeTracking/TimeTrackingAnalytics.vue';
import { buildTimeAnalytics } from '@/views/TimeTracking/time-analytics';
import { getTimeDays } from '@/views/TimeTracking/time-tracking';
import { timeAnalyticsChart } from '@/views/TimeTracking/time-analytics-charts';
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
    expect(wrapper.findComponent(WidgetDashboard).exists()).toBe(false);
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
      { name: 'Задачи', data: [90, 30, 0] },
      { name: 'Результаты работ', data: [60, 0, 0] },
      { name: 'Записи времени', data: [15, 0, 0] }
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
});
