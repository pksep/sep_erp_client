import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { WidgetDashboard } from '@pksep/erp-widgets';
import TimeTrackingAnalytics from '@/views/TimeTracking/TimeTrackingAnalytics.vue';
import {
  buildTimeAnalytics,
  formatTimeAnalyticsHours
} from '@/views/TimeTracking/time-analytics';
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
    createdAt: '2026-11-01T10:00:00Z',
    minutes: 30,
    source: 'task',
    title: 'Задача',
    context: 'Проект',
    comment: '',
    taskNorm: { minutes: 96, totalMinutes: 120, status: 'completed' },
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
  it('shows the dimensionless norm coefficient and excludes unrelated work and manual time', (): void => {
    const sample = [
      entry('task:sample', {
        minutes: 600,
        taskNorm: { minutes: 480, totalMinutes: 600, status: 'completed' }
      }),
      entry('manual:sample', {
        minutes: 60,
        source: 'manual',
        record: { kind: 'manual' }
      }),
      entry('work:sample', {
        minutes: 300,
        source: 'work',
        record: { kind: 'work', markId: 1 }
      })
    ];
    const data = buildTimeAnalytics(sample, days, employees);
    expect(data.total).toBe(960);
    expect(data.normMinutes).toBe(480);
    expect(data.normActualMinutes).toBe(600);
    expect(data.normCoefficient).toBe(0.8);
    const wrapper = mount(TimeTrackingAnalytics, {
      props: { entries: sample, days, employees, loading: false, error: '' },
      global: { stubs: { DashboardChart: true } }
    });
    expect(wrapper.findAll('dd')).toHaveLength(6);
    expect(
      wrapper.get('[data-testid="TimeTracking-NormCoefficient"] dd').text()
    ).toBe('0,8');
  });

  it.each([
    [480, 1],
    [600, 0.8],
    [360, 480 / 360]
  ])(
    'compares the same task norm with actual time %s',
    (actual, expected): void => {
      const data = buildTimeAnalytics(
        [
          entry('task:sample', {
            minutes: actual,
            taskNorm: {
              minutes: 480,
              totalMinutes: actual,
              status: 'completed'
            }
          })
        ],
        days,
        employees
      );
      expect(data.normCoefficient).toBeCloseTo(expected);
    }
  );

  it('allocates a single norm proportionally between employees without duplication', (): void => {
    const taskNorm = {
      minutes: 480,
      totalMinutes: 600,
      status: 'completed'
    } as const;
    const first = entry('task:first', {
      minutes: 360,
      taskNorm
    });
    const second = entry('task:second', {
      employeeKey: 'erp:19',
      minutes: 240,
      taskNorm
    });
    const data = buildTimeAnalytics([first, second, first], days, employees);
    expect(data.normTasks).toBe(1);
    expect(data.normMinutes).toBe(480);
    expect(data.normCoefficient).toBe(0.8);
    const selected = buildTimeAnalytics([first, second], days, [employees[0]]);
    const colleague = buildTimeAnalytics([first, second], days, [employees[1]]);
    expect(selected.normMinutes).toBe(288);
    expect(selected.normActualMinutes).toBe(360);
    expect(selected.normCoefficient).toBe(0.8);
    expect(colleague.normMinutes).toBe(192);
    expect(colleague.normCoefficient).toBe(0.8);
  });

  it('allocates the norm between months using all task time, including time outside the selection', (): void => {
    const taskNorm = {
      minutes: 480,
      totalMinutes: 600,
      status: 'archived'
    } as const;
    const data = buildTimeAnalytics(
      [
        entry('previous-month', { date: '2026-10-31', minutes: 360, taskNorm }),
        entry('selected-month', { minutes: 240, taskNorm })
      ],
      days,
      employees
    );
    expect(data.total).toBe(240);
    expect(data.normMinutes).toBe(192);
    expect(data.normActualMinutes).toBe(240);
    expect(data.normCoefficient).toBe(0.8);
  });

  it.each([null, 0, -1, Infinity, NaN])(
    'retains factual time but excludes a completed task with invalid norm %s',
    (minutes): void => {
      const data = buildTimeAnalytics(
        [
          entry('unknown-norm', {
            taskNorm: { minutes, totalMinutes: 30, status: 'completed' }
          })
        ],
        days,
        employees
      );
      expect(data.total).toBe(30);
      expect(data.completedTasks).toBe(1);
      expect(data.normTasks).toBe(0);
      expect(data.normActualMinutes).toBe(0);
      expect(data.normCoefficient).toBeNull();
    }
  );

  it.each(['queued', 'in_progress', null] as const)(
    'excludes an unfinished task in status %s from both sides of the coefficient',
    (status): void => {
      const data = buildTimeAnalytics(
        [
          entry('unfinished', {
            taskNorm: { minutes: 60, totalMinutes: 30, status }
          })
        ],
        days,
        employees
      );
      expect(data.total).toBe(30);
      expect(data.completedTasks).toBe(0);
      expect(data.normCoefficient).toBeNull();
    }
  );

  it.each([null, 0, 20, Infinity])(
    'does not divide by unavailable or contradictory task total %s',
    (totalMinutes): void => {
      const data = buildTimeAnalytics(
        [
          entry('invalid-total', {
            taskNorm: { minutes: 60, totalMinutes, status: 'completed' }
          })
        ],
        days,
        employees
      );
      expect(data.normCoefficient).toBeNull();
      expect(data.total).toBe(30);
    }
  );

  it('discloses partial norm coverage and excludes missing norms from both sides', (): void => {
    const sample = [
      entry('known-norm'),
      entry('missing-norm', {
        record: { kind: 'task', projectId: 1, taskId: 10 },
        taskNorm: { minutes: null, totalMinutes: 60, status: 'archived' }
      })
    ];
    const data = buildTimeAnalytics(sample, days, employees);
    expect(data.total).toBe(60);
    expect(data.normTasks).toBe(1);
    expect(data.completedTasks).toBe(2);
    expect(data.normMinutes).toBe(24);
    expect(data.normActualMinutes).toBe(30);
    expect(data.normCoefficient).toBe(0.8);
    const wrapper = mount(TimeTrackingAnalytics, {
      props: { entries: sample, days, employees, loading: false, error: '' },
      global: { stubs: { DashboardChart: true } }
    });
    expect(
      wrapper
        .get('[data-testid="TimeTracking-NormCoefficient-Tooltip"]')
        .attributes('aria-label')
    ).toContain('Учтено 1 из 2');
  });

  it('does not mix metadata changed during pagination or merge identical IDs from different projects', (): void => {
    const first = entry('first', {
      taskNorm: { minutes: 30, totalMinutes: 60, status: 'completed' }
    });
    const inconsistent = buildTimeAnalytics(
      [
        first,
        entry('changed', {
          taskNorm: { minutes: 60, totalMinutes: 60, status: 'completed' }
        })
      ],
      days,
      employees
    );
    expect(inconsistent.normCoefficient).toBeNull();
    expect(inconsistent.total).toBe(60);
    const separate = buildTimeAnalytics(
      [
        first,
        entry('other-project', {
          record: { kind: 'task', projectId: 2, taskId: 9 },
          taskNorm: { minutes: 60, totalMinutes: 60, status: 'completed' }
        })
      ],
      days,
      employees
    );
    expect(separate.normTasks).toBe(2);
    expect(separate.normCoefficient).toBe(0.75);
  });

  it('does not invent a coefficient for legacy task metadata, zero time, marks or standalone time', (): void => {
    for (const sample of [
      [entry('legacy', { taskNorm: null })],
      [entry('zero', { minutes: 0 })],
      entries.filter(item => item.source === 'work'),
      entries.filter(item => item.source === 'manual')
    ]) {
      expect(
        buildTimeAnalytics(sample, days, employees).normCoefficient
      ).toBeNull();
    }
  });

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
      '03:15',
      '2',
      '1',
      '2',
      '01:05',
      '0,8'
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
      '01:00',
      '0',
      '1',
      '1',
      '01:00',
      'Нет данных'
    ]);
    await wrapper.setProps({ loading: true });
    expect(wrapper.findComponent(WidgetDashboard).exists()).toBe(true);
    expect(
      wrapper.findAll('[data-testid="TimeTracking-MetricSkeleton"]')
    ).toHaveLength(6);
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
    expect(wrapper.text()).not.toContain(
      'За выбранный период время ещё не записано'
    );
    expect(wrapper.findAll('dd').map(item => item.text())).toEqual([
      '00:00',
      '0',
      '0',
      '0',
      '00:00',
      'Нет данных'
    ]);
    expect(wrapper.findAllComponents({ name: 'DashboardChart' })).toHaveLength(
      3
    );
  });

  it('keeps charts mounted for an employee without entries and restores all totals when clearing the selection', async (): Promise<void> => {
    const wrapper = mount(TimeTrackingAnalytics, {
      props: { entries, days, employees, loading: false, error: '' },
      global: { stubs: { DashboardChart: true } }
    });
    const dashboard = wrapper.getComponent(WidgetDashboard).vm;

    await wrapper.setProps({ entries: [], employees: [employees[2]] });
    expect(wrapper.getComponent(WidgetDashboard).vm).toBe(dashboard);
    expect(wrapper.findAll('dd').map(item => item.text())).toEqual([
      '00:00',
      '0',
      '0',
      '0',
      '00:00',
      'Нет данных'
    ]);
    const charts = wrapper.findAllComponents({ name: 'DashboardChart' });
    expect(charts).toHaveLength(4);
    expect(charts[1].props('option').yAxis).toMatchObject({
      data: ['Без записей']
    });
    expect(charts[1].props('option').series).toMatchObject([
      { data: [{ value: 0 }] },
      { data: [{ value: 0 }] },
      { data: [{ value: 0 }] }
    ]);
    charts[1].vm.$emit('click', {
      componentType: 'series',
      data: { timeSelection: { employeeKey: 'erp:22', source: 'task' } }
    });
    expect(wrapper.emitted('select')).toBeUndefined();

    await wrapper.setProps({ entries, employees });
    expect(wrapper.getComponent(WidgetDashboard).vm).toBe(dashboard);
    expect(wrapper.findAll('dd').map(item => item.text())).toEqual([
      '03:15',
      '2',
      '1',
      '2',
      '01:05',
      '0,8'
    ]);
    expect(wrapper.findAllComponents({ name: 'DashboardChart' })).toHaveLength(
      4
    );
  });

  it('renders all four empty charts on the first opening without inventing records', (): void => {
    const wrapper = mount(TimeTrackingAnalytics, {
      props: { entries: [], days, employees, loading: false, error: '' },
      global: { stubs: { DashboardChart: true } }
    });
    expect(wrapper.findAll('dd').map(item => item.text())).toEqual([
      '00:00',
      '0',
      '0',
      '0',
      '00:00',
      'Нет данных'
    ]);
    const charts = wrapper.findAllComponents({ name: 'DashboardChart' });
    expect(charts).toHaveLength(4);
    expect(charts[0].props('option').series).toMatchObject([
      { data: [{ value: 0 }, { value: 0 }, { value: 0 }] },
      { data: [{ value: 0 }, { value: 0 }, { value: 0 }] },
      { data: [{ value: 0 }, { value: 0 }, { value: 0 }] }
    ]);
    expect(charts[3].props('option').series).toMatchObject([{ data: [] }]);
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
  });

  it('uses hours for time charts and keeps explicit source labels and text-only tooltips', (): void => {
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
    expect(timeAnalyticsChart('employees', data, '#fff').xAxis).toMatchObject({
      name: 'Время, чч:мм'
    });
    expect(timeAnalyticsChart('daily', data, '#fff').yAxis).toMatchObject({
      name: 'Время, чч:мм'
    });
    expect(timeAnalyticsChart('daily', data, '#fff').series).toMatchObject([
      { name: 'Задачи', data: [{ value: 1.5 }, { value: 0.5 }, { value: 0 }] },
      {
        name: 'Результаты работ',
        data: [{ value: 1 }, { value: 0 }, { value: 0 }]
      },
      {
        name: 'Записи времени',
        data: [{ value: 0.25 }, { value: 0 }, { value: 0 }]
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

  it.each([
    [0, '00:00'],
    [0.25, '00:15'],
    [1.5, '01:30'],
    [0.25 / 60, '00:00']
  ] as const)('formats %s hours as %s', (hours, expected): void => {
    expect(formatTimeAnalyticsHours(hours)).toBe(expected);
  });

  it('converts employee bars and source shares to hours while retaining activity counts', (): void => {
    const data = buildTimeAnalytics(entries, days, employees);
    expect(timeAnalyticsChart('employees', data, '#fff').series).toMatchObject([
      { data: [{ value: 0.5 }, { value: 1.5 }] },
      { data: [{ value: 0 }, { value: 1 }] },
      { data: [{ value: 0 }, { value: 0.25 }] }
    ]);
    expect(timeAnalyticsChart('sources', data, '#fff').series).toMatchObject([
      {
        label: { formatter: expect.any(Function) },
        data: [{ value: 2 }, { value: 1 }, { value: 0.25 }]
      }
    ]);
    const activity = timeAnalyticsChart('activity', data, '#fff');
    expect(activity.yAxis).toMatchObject({
      name: 'Количество',
      minInterval: 1
    });
    expect(activity.tooltip).not.toHaveProperty('valueFormatter');
    expect(activity.series).toMatchObject([
      { data: [{ value: 1 }, { value: 1 }, { value: 0 }] },
      { data: [{ value: 1 }, { value: 0 }, { value: 0 }] }
    ]);
    expect(data.total).toBe(195);
  });

  it('preserves fractional production time instead of rounding graph data to zero', (): void => {
    const data = buildTimeAnalytics(
      [
        entry('fraction', {
          minutes: 0.25,
          source: 'work',
          record: { kind: 'work', markId: 1 }
        })
      ],
      days,
      employees
    );
    expect(data.total).toBe(0.25);
    expect(timeAnalyticsChart('daily', data, '#fff').series).toMatchObject([
      { data: [{ value: 0 }, { value: 0 }, { value: 0 }] },
      { data: [{ value: 0.25 / 60 }, { value: 0 }, { value: 0 }] },
      { data: [{ value: 0 }, { value: 0 }, { value: 0 }] }
    ]);
    expect(timeAnalyticsChart('sources', data, '#fff').series).toMatchObject([
      { data: [{ value: 0.25 / 60 }] }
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
