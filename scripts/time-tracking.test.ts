import { describe, expect, it, mock } from 'bun:test';
import {
  buildTimeRows,
  formatTrackedTime,
  getTimeDays,
  getTimeMonthRange,
  getTimePeriod,
  getTimeWeeks,
  shiftTimeDate,
  timeDateKey,
  timeWeekStart
} from '../src/views/TimeTracking/time-tracking';
import type { ITimeEntry } from '../src/views/TimeTracking/interface/time-tracking';

const fetchMarks = mock();
const fetchReport = mock();
const fetchStandaloneReport = mock();
mock.module('../src/api/marks', () => ({
  default: () => ({ fetchResultWorkMarks: fetchMarks })
}));
mock.module('../src/api/board', () => ({
  default: () => ({
    fetchTimeReport: fetchReport,
    fetchStandaloneTimeReport: fetchStandaloneReport
  })
}));
const { loadWorkTime, loadTaskTime } = await import(
  '../src/views/TimeTracking/load-time-entries'
);

/** Общая запись без привязки к UI и произвольным ID разных систем. */
const entry = (overrides: Partial<ITimeEntry> = {}): ITimeEntry => ({
  key: 'task:1',
  employeeKey: 'erp:42',
  employee: 'Иванов',
  serviceNumber: '042',
  date: '2026-10-19',
  createdAt: '2026-10-19T10:00:00Z',
  minutes: 75,
  source: 'task',
  title: 'Задача',
  context: '',
  comment: '',
  record: { kind: 'task', projectId: 1, taskId: 1 },
  ...overrides
});

describe('time tracking aggregation', () => {
  it('sums both sources by employee and day without merging the systems local IDs', (): void => {
    const rows = buildTimeRows([
      entry(),
      entry(),
      entry({ key: 'work:1', minutes: 45, source: 'work' }),
      entry({ key: 'task:2', date: '2026-10-20', minutes: 30 }),
      entry({
        key: 'task:3',
        employeeKey: 'board:42',
        employee: 'Петров',
        minutes: 15
      })
    ]);
    expect(rows).toHaveLength(2);
    expect(rows[0].total).toBe(150);
    expect(rows[0].days).toEqual({ '2026-10-19': 120, '2026-10-20': 30 });
    expect(rows[1].total).toBe(15);
  });

  it('starts on Monday across a month/year boundary and includes weekends', (): void => {
    const start = timeWeekStart(new Date(2027, 0, 3, 12));
    expect(timeDateKey(start)).toBe('2026-12-28');
    const days = getTimeDays(start, shiftTimeDate(start, 14));
    expect(days).toHaveLength(14);
    expect(days[13].key).toBe('2027-01-10');
    expect(days.filter(day => day.weekend)).toHaveLength(4);
    expect(timeDateKey(shiftTimeDate(start, 14))).toBe('2027-01-11');
  });

  it('keeps fractional production minutes until after the sum', (): void => {
    expect(
      buildTimeRows([
        entry({ minutes: 0.25 }),
        entry({ key: 'work:2', minutes: 0.75 })
      ])[0].total
    ).toBe(1);
    expect(formatTrackedTime(90)).toBe('1ч 30м');
    expect(formatTrackedTime(60)).toBe('1ч');
    expect(formatTrackedTime(0)).toBe('0');
  });

  it('defaults to the full calendar month, including leap February and December', (): void => {
    for (const [year, month, lastDay] of [
      [2026, 9, 31],
      [2028, 1, 29],
      [2026, 11, 31]
    ]) {
      const range = getTimeMonthRange(new Date(year, month, 23, 15));
      expect(range.start).toEqual(new Date(year, month, 1));
      expect(range.end).toEqual(new Date(year, month, lastDay));
    }
  });

  it('includes the final selected day and rejects incomplete or reversed ranges', (): void => {
    expect(
      getTimePeriod({
        start: new Date(2026, 9, 31, 12),
        end: new Date(2026, 9, 31, 18)
      })
    ).toEqual({
      start: new Date(2026, 9, 31),
      end: new Date(2026, 10, 1)
    });
    expect(
      getTimePeriod({ start: null, end: new Date(2026, 9, 31) })
    ).toBeNull();
    expect(
      getTimePeriod({ start: new Date(2026, 9, 1), end: null })
    ).toBeNull();
    expect(
      getTimePeriod({ start: new Date(2026, 9, 31), end: new Date(2026, 9, 1) })
    ).toBeNull();
    expect(
      getTimePeriod({ start: new Date('invalid'), end: new Date(2026, 9, 31) })
    ).toBeNull();
  });

  it('groups a month into partial weeks without adding days outside the filter', (): void => {
    const days = getTimeDays(new Date(2026, 9, 1), new Date(2026, 10, 1));
    const weeks = getTimeWeeks(days);
    expect(days).toHaveLength(31);
    expect(days[0].key).toBe('2026-10-01');
    expect(days[30].key).toBe('2026-10-31');
    expect(weeks.map(week => week.span)).toEqual([4, 7, 7, 7, 6]);
    expect(weeks[0].label).toBe(`${days[0].label} – ${days[3].label}`);
    expect(weeks[4].label).toBe(`${days[25].label} – ${days[30].label}`);
    expect(getTimeWeeks([])).toEqual([]);
  });
});

describe('time tracking reads', () => {
  const start = new Date('2026-10-18T21:00:00Z');
  const end = new Date('2026-10-25T21:00:00Z');

  it('credits independent entries to the selected employee without inventing a task', async (): Promise<void> => {
    fetchStandaloneReport.mockReset().mockResolvedValue({
      ok: true,
      data: {
        items: [
          {
            id: 5,
            userId: 19,
            createdById: 7,
            taskId: null,
            erpUserId: '39',
            serviceNumber: '0039',
            createdAt: '2026-10-20T10:00:00Z',
            durationMinutes: 75,
            comment: 'Помощь коллеге',
            actor: { login: 'Коллега К.К.' }
          }
        ],
        nextCursor: null
      }
    });
    const result = await loadTaskTime(start, end, () => true, true);
    expect(result).toMatchObject([
      {
        key: 'manual:5',
        employeeKey: 'erp:39',
        employee: 'Коллега К.К.',
        source: 'manual',
        createdAt: '2026-10-20T10:00:00Z',
        minutes: 75,
        comment: 'Помощь коллеге',
        record: { kind: 'manual' }
      }
    ]);
    expect(buildTimeRows(result)[0].total).toBe(75);
  });

  it('does not turn a denied independent report into zero hours', async (): Promise<void> => {
    fetchStandaloneReport
      .mockReset()
      .mockResolvedValue({ ok: false, status: 403 });
    await expect(loadTaskTime(start, end, () => true, true)).rejects.toThrow();
  });
  const mark = {
    id: 1,
    user_id: 42,
    date_build: '2026-10-19T10:00:00Z',
    createdAt: '2026-10-19T11:23:45Z',
    execution_time: 20,
    description: 'Комментарий отметки\nВторая строка',
    operation: {
      full_name: 'Операция',
      description: 'Описание операции не является комментарием'
    },
    user: { id: 42, login: 'Иванов', tabel: '042' },
    kol: 12
  };

  it('reads every results page and uses stored factual time without multiplying quantity', async (): Promise<void> => {
    fetchMarks.mockReset();
    fetchMarks
      .mockResolvedValueOnce({ count: 2, rows: [mark] })
      .mockResolvedValueOnce({ count: 2, rows: [{ ...mark, id: 2 }] });
    const result = await loadWorkTime(start, end, () => true);
    expect(result.map(item => item.minutes)).toEqual([20, 20]);
    expect(result.map(item => item.createdAt)).toEqual([
      mark.createdAt,
      mark.createdAt
    ]);
    expect(result.map(item => item.date)).toEqual([
      timeDateKey(new Date(mark.date_build)),
      timeDateKey(new Date(mark.date_build))
    ]);
    expect(result.map(item => item.record)).toEqual([
      { kind: 'work', markId: 1 },
      { kind: 'work', markId: 2 }
    ]);
    expect(result.map(item => item.comment)).toEqual([
      mark.description,
      mark.description
    ]);
    expect(fetchMarks.mock.calls.map(call => call[0].page)).toEqual([0, 1]);
    expect(fetchMarks.mock.calls[0][0].dateRange).toEqual({
      start: start.toISOString(),
      end: '2026-10-25T20:59:59.999Z'
    });
  });

  it('fails an incomplete results read rather than showing it as a complete sum', async (): Promise<void> => {
    fetchMarks.mockReset();
    fetchMarks.mockResolvedValue({ count: 1, rows: [] });
    await expect(loadWorkTime(start, end, () => true)).rejects.toThrow(
      'Incomplete'
    );
  });

  it('uses the execution timestamp for legacy marks without a creation timestamp', async (): Promise<void> => {
    // Ответ старой версии сохраняет дату исполнения, но не содержит createdAt.
    fetchMarks.mockReset().mockResolvedValue({
      count: 1,
      rows: [{ ...mark, createdAt: undefined }]
    });
    const result = await loadWorkTime(start, end, () => true);

    expect(result[0].createdAt).toBe(mark.date_build);
    expect(result[0].minutes).toBe(mark.execution_time);
  });

  it('keeps legacy marks without an employee in a separate row', async (): Promise<void> => {
    fetchMarks.mockReset();
    fetchMarks.mockResolvedValue({
      count: 2,
      rows: [mark, { ...mark, id: 2, user_id: null, user: null }]
    });
    const result = await loadWorkTime(start, end, () => true);
    const rows = buildTimeRows(result);

    expect(rows).toHaveLength(2);
    expect(rows.reduce((sum, row) => sum + row.total, 0)).toBe(40);
    expect(result[1]).toMatchObject({
      employeeKey: 'work:unassigned',
      employee: 'Сотрудник не указан',
      minutes: 20
    });
    expect(result[1].record).toEqual({ kind: 'work', markId: 2 });
  });

  it('ignores a response from a previous period', async (): Promise<void> => {
    fetchMarks.mockReset();
    let current = true;
    fetchMarks.mockImplementation(async () => {
      current = false;
      return { count: 1, rows: [mark] };
    });
    expect(await loadWorkTime(start, end, () => current)).toEqual([]);
    expect(fetchMarks).toHaveBeenCalledTimes(1);
  });

  it('reads task cursors and preserves the ERP identity, author, task and date', async (): Promise<void> => {
    fetchReport.mockReset();
    const task = {
      id: 3,
      userId: 7,
      erpUserId: '42',
      serviceNumber: '042',
      createdAt: '2026-10-19T10:00:00Z',
      durationMinutes: 40,
      comment: 'Тест',
      actor: { login: 'Иванов' },
      taskId: 12,
      taskTitle: 'Проверка',
      taskNumber: 5,
      projectId: 2,
      projectTitle: 'Проект',
      projectPrefix: 'TEST',
      timeNormMinutes: 480,
      taskTotalMinutes: 600,
      columnStatus: 'in_review'
    };
    fetchReport
      .mockResolvedValueOnce({
        ok: true,
        data: { items: [task], nextCursor: 3 }
      })
      .mockResolvedValueOnce({
        ok: true,
        data: { items: [{ ...task, id: 2 }], nextCursor: null }
      });
    const result = await loadTaskTime(start, end, () => true);
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({
      employeeKey: 'erp:42',
      createdAt: task.createdAt,
      minutes: 40,
      comment: 'Тест',
      taskNorm: { minutes: 480, totalMinutes: 600, status: 'completed' },
      record: { kind: 'task', projectId: 2, taskId: 12 }
    });
    expect(fetchReport.mock.calls.map(call => call[2])).toEqual([null, 3]);
  });

  it('does not turn a denied task response into zero hours', async (): Promise<void> => {
    fetchReport.mockReset();
    fetchReport.mockResolvedValue({ ok: false, status: 403 });
    await expect(loadTaskTime(start, end, () => true)).rejects.toThrow(
      'unavailable'
    );
  });

  it('reads a multi-month calendar range without gaps and restarts cursors for each segment', async (): Promise<void> => {
    fetchReport.mockReset();
    const rangeStart = new Date(2026, 9, 1);
    const boundary = new Date(2026, 10, 1);
    const rangeEnd = new Date(2026, 11, 1);
    const task = {
      id: 3,
      userId: 7,
      erpUserId: '42',
      serviceNumber: '042',
      createdAt: new Date(2026, 9, 31, 23, 59).toISOString(),
      durationMinutes: 40,
      comment: null,
      actor: { login: 'Иванов' },
      taskId: 12,
      taskTitle: 'Проверка',
      taskNumber: 5,
      projectId: 2,
      projectTitle: 'Проект',
      projectPrefix: 'TEST'
    };
    fetchReport
      .mockResolvedValueOnce({
        ok: true,
        data: { items: [task], nextCursor: 3 }
      })
      .mockResolvedValueOnce({
        ok: true,
        data: { items: [{ ...task, id: 2 }], nextCursor: null }
      })
      .mockResolvedValueOnce({
        ok: true,
        data: {
          items: [{ ...task, id: 4, createdAt: boundary.toISOString() }],
          nextCursor: null
        }
      });

    const entries = await loadTaskTime(rangeStart, rangeEnd, () => true);

    expect(fetchReport.mock.calls.map(call => call.slice(0, 3))).toEqual([
      [rangeStart.toISOString(), boundary.toISOString(), null],
      [rangeStart.toISOString(), boundary.toISOString(), 3],
      [boundary.toISOString(), rangeEnd.toISOString(), null]
    ]);
    expect(entries.map(item => item.date)).toEqual([
      '2026-10-31',
      '2026-10-31',
      '2026-11-01'
    ]);
    expect(entries.reduce((sum, item) => sum + item.minutes, 0)).toBe(120);
  });

  it('stops reading further task segments after the period changes', async (): Promise<void> => {
    fetchReport.mockReset();
    let current = true;
    fetchReport.mockImplementation(async () => {
      current = false;
      return { ok: true, data: { items: [], nextCursor: null } };
    });

    expect(
      await loadTaskTime(
        new Date(2026, 9, 1),
        new Date(2026, 11, 1),
        () => current
      )
    ).toEqual([]);
    expect(fetchReport).toHaveBeenCalledTimes(1);
  });
});
