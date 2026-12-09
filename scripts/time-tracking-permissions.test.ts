import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from '@vue/compiler-sfc';
import { computed, effectScope, nextTick, reactive, ref, watch } from 'vue';
import ts from 'typescript';
import { parseQuery, stringifyQuery } from 'vue-router';
import * as queryFilters from '../src/extensions/filters/query-filter-utils';
import * as time from '../src/views/TimeTracking/time-tracking';
import {
  EMPLOYEES_VIEW_PERMISSION,
  PROJECTS_PERMISSIONS,
  TIME_TRACKING_VIEW_PERMISSION,
  TIME_TRACKING_CREATE_PERMISSION,
  WORK_RESULTS_VIEW_PERMISSION
} from '../src/utils/permissions/permission-policies';
import type { IPermissionRequirement } from '../src/stores/interfaces/permissions/interface';
import type { ITimeEntry } from '../src/views/TimeTracking/interface/time-tracking';
import type {
  ITimePermissionFixture,
  ITimePermissionHarness,
  ITimeHarnessAuth,
  ITimeHarnessPermissions,
  ITimeHarnessCalendar,
  ITimeHarnessCalendarOptions,
  ITimeHarnessStorageOptions,
  ITimeHarnessRoute,
  ITimeHarnessRouter
} from './interface/time-permission-harness';

/** Исполняет загрузку настоящей страницы с реактивной матрицей ролей и запросами в памяти. */
function fixture(
  keys: string[],
  workResult?: Promise<ITimeEntry[]>,
  directory = [
    { id: 11, login: 'Алексеев А.А.', tabel: '011' },
    { id: 12, login: 'Борисов Б.Б.', tabel: '012' }
  ],
  options: ITimeHarnessStorageOptions = {}
): ITimePermissionFixture {
  const source = readFileSync(
    new URL('../src/views/TimeTracking/TimeTrackingPage.vue', import.meta.url),
    'utf8'
  );
  const script = parse(source).descriptor.scriptSetup?.content;
  if (!script) throw new Error('Time tracking setup missing');
  const preferences = readFileSync(
    new URL(
      '../src/views/TimeTracking/use-time-tracking-preferences.ts',
      import.meta.url
    ),
    'utf8'
  )
    .replace(/^import[\s\S]*?;\r?\n/gm, '')
    .replace(/^export /gm, '');
  const auth = reactive<ITimeHarnessAuth>({
    getAuth: { id: 17 },
    _sessionRevision: 1
  });
  const memory = options.storage ?? new Map<string, string>();
  const queryWriter = readFileSync(
    new URL('../src/extensions/filters/use-filter.ts', import.meta.url),
    'utf8'
  )
    .replace(/^import[\s\S]*?;\r?\n/gm, '')
    .replace(/^export default useFilters;\r?\n?/m, '');
  const requestedPeriods: ITimePermissionFixture['requestedPeriods'] = [];
  const granted = reactive(new Set(keys));
  const calls = { work: 0, task: 0 };
  const route = reactive<ITimeHarnessRoute>({
    name: 'time-tracking',
    params: {},
    path: '/time-tracking',
    query: options.query ?? {}
  });
  const scope = effectScope();
  let navigation = 0;
  const code = ts.transpileModule(
    `${queryWriter}\n${preferences}\n${script.slice(script.indexOf('const auth ='))}\n({ entries, loading, error, load, rows, selectedEmployeeKeys, selection, selectedEntries, selectedTotal, range, sourceMode, viewMode, openCell, changeSource, changeView, openRecord, sourceRecord, goToday });`,
    {
      compilerOptions: { target: ts.ScriptTarget.ES2022 }
    }
  ).outputText;
  const page = scope.run(() =>
    runInNewContext(code, {
      ...time,
      ...queryFilters,
      computed,
      ref,
      watch,
      nextTick,
      PROJECTS_PERMISSIONS,
      EMPLOYEES_VIEW_PERMISSION,
      TIME_TRACKING_VIEW_PERMISSION,
      TIME_TRACKING_CREATE_PERMISSION,
      useBoardApi: () => ({}),
      useBoardNotifications: () => ({ showError: (): void => {} }),
      WORK_RESULTS_VIEW_PERMISSION,
      useRoute: (): ITimeHarnessRoute => route,
      useRouter: (): ITimeHarnessRouter => ({
        replace: async ({ query }): Promise<void> => {
          const current = ++navigation;
          await Promise.resolve();
          if (current !== navigation) return;
          route.query = parseQuery(stringifyQuery(query));
        }
      }),
      useAuthStore: (): ITimeHarnessAuth => auth,
      localStorage: {
        getItem: (key: string): string | null => {
          if (options.storageBlocked) throw new Error('Storage blocked');

          return memory.get(key) ?? null;
        },
        setItem: (key: string, value: string): void => {
          if (options.storageBlocked) throw new Error('Storage blocked');
          memory.set(key, value);
        }
      },
      useUsersStore: () => ({
        getAllUsersList: async (): Promise<typeof directory> => directory
      }),
      usePermissionsStore: (): ITimeHarnessPermissions => ({
        canRequirement: (permission: IPermissionRequirement): boolean =>
          granted.has(`${permission.resource}:${permission.action}`)
      }),
      useOnboardingStore: (): Record<string, never> => ({}),
      useCalendar: ({
        defaultRange
      }: ITimeHarnessCalendarOptions): ITimeHarnessCalendar => {
        const range = ref(defaultRange);

        return {
          range,
          handleChange: value => {
            range.value = value;
          }
        };
      },
      onMounted: (): void => {},
      scrollTimeDayIntoView: (): void => {},
      onBeforeUnmount: (): void => {},
      loadWorkTime: (start: Date, end: Date): Promise<ITimeEntry[]> => {
        calls.work += 1;
        requestedPeriods.push({ start, end });
        return workResult ?? Promise.resolve([]);
      },
      loadTaskTime: (
        _start: Date,
        _end: Date,
        _current: () => boolean,
        standalone = false
      ): Promise<ITimeEntry[]> => {
        if (!standalone) calls.task += 1;
        return Promise.resolve([]);
      }
    })
  ) as ITimePermissionHarness;

  return { auth, page, granted, calls, scope, route, requestedPeriods };
}

describe('time tracking shared filter links', () => {
  it('keeps a shared period and selection when the same account refreshes its profile or session', (): void => {
    const storage = new Map([
      [
        'time-tracking-preferences:17',
        JSON.stringify({
          range: { start: '2026-11-01', end: '2026-11-30' },
          sourceMode: 'Все записи',
          viewMode: 'Аналитика'
        })
      ]
    ]);
    const state = fixture([], undefined, undefined, {
      storage,
      query: {
        startDate: '2026-10-01',
        endDate: '2026-10-31',
        source: 'task',
        view: 'table',
        employeeKeys: 'erp:11'
      }
    });
    state.auth.getAuth = { id: 17 };
    state.auth._sessionRevision += 1;
    expect(time.timeDateKey(state.page.range.value.start!)).toBe('2026-10-01');
    expect(time.timeDateKey(state.page.range.value.end!)).toBe('2026-10-31');
    expect(state.page.sourceMode.value).toBe('Задачи');
    expect(state.page.viewMode.value).toBe('Таблица');
    expect(state.page.selectedEmployeeKeys.value).toEqual(['erp:11']);
    state.scope.stop();
  });

  it('restores dates, employees and both switches before the first request despite other local preferences', async (): Promise<void> => {
    const storage = new Map([
      [
        'time-tracking-preferences:17',
        JSON.stringify({
          range: { start: '2025-01-01', end: '2025-01-31' },
          sourceMode: 'Задачи',
          viewMode: 'Аналитика'
        })
      ]
    ]);
    const state = fixture(
      [
        'general.time-tracking:view',
        'general.work-results:view',
        `${EMPLOYEES_VIEW_PERMISSION.resource}:view`
      ],
      undefined,
      undefined,
      {
        storage,
        query: {
          startDate: '2026-10-05',
          endDate: '2026-10-22',
          employeeKeys: ['erp:11', 'erp:12'],
          source: 'work',
          view: 'table'
        }
      }
    );
    expect(state.page.sourceMode.value).toBe('Результаты работ');
    expect(state.page.viewMode.value).toBe('Таблица');
    expect(state.page.selectedEmployeeKeys.value).toEqual(['erp:11', 'erp:12']);
    expect(time.timeDateKey(state.requestedPeriods[0].start!)).toBe(
      '2026-10-05'
    );
    expect(time.timeDateKey(state.requestedPeriods[0].end!)).toBe('2026-10-23');
    await nextTick();
    await Bun.sleep(0);
    expect(state.page.selectedEmployeeKeys.value).toEqual(['erp:11', 'erp:12']);
    state.scope.stop();
  });

  it('shares the last combined selection and restores it in another browser storage', async (): Promise<void> => {
    const first = fixture([]);
    first.page.range.value = {
      start: new Date(2026, 8, 3),
      end: new Date(2026, 8, 15)
    };
    first.page.selectedEmployeeKeys.value = ['erp:11', 'board:7'];
    first.page.changeSource({ value: 'Задачи', index: 1 });
    first.page.changeView({ value: 'Таблица', index: 0 });
    await nextTick();
    await Bun.sleep(0);
    const copied = parseQuery(stringifyQuery(first.route.query));
    first.scope.stop();

    const second = fixture([], undefined, undefined, {
      storage: new Map(),
      query: copied
    });
    expect(second.page.selectedEmployeeKeys.value).toEqual([
      'erp:11',
      'board:7'
    ]);
    expect(second.page.sourceMode.value).toBe('Задачи');
    expect(second.page.viewMode.value).toBe('Таблица');
    expect(time.timeDateKey(second.page.range.value.start!)).toBe('2026-09-03');
    expect(time.timeDateKey(second.page.range.value.end!)).toBe('2026-09-15');
    second.scope.stop();
  });

  it('shares cleared dates and all employees explicitly, without restoring the recipients old period', async (): Promise<void> => {
    const first = fixture([]);
    first.page.selectedEmployeeKeys.value = ['erp:11'];
    await nextTick();
    first.page.selectedEmployeeKeys.value = [];
    first.page.range.value = { start: null, end: null };
    await nextTick();
    await Bun.sleep(0);
    expect(first.route.query).toMatchObject({
      startDate: '',
      endDate: '',
      source: 'all',
      view: 'analytics'
    });
    expect(first.route.query.employeeKeys).toBeUndefined();
    const copied = parseQuery(stringifyQuery(first.route.query));
    first.scope.stop();

    const second = fixture(
      ['general.time-tracking:view', 'general.work-results:view'],
      undefined,
      undefined,
      { query: copied }
    );
    expect(second.page.range.value).toEqual({ start: null, end: null });
    expect(second.page.selectedEmployeeKeys.value).toEqual([]);
    expect(second.calls.work).toBe(0);
    second.scope.stop();
  });

  it('updates from external navigation and preserves unrelated query fields during rapid changes', async (): Promise<void> => {
    const state = fixture([], undefined, undefined, {
      query: { task: '52', taskProject: '1', unrelated: 'keep' }
    });
    await nextTick();
    await Bun.sleep(0);
    state.page.changeSource({ value: 'Задачи', index: 1 });
    state.page.changeSource({ value: 'Результаты работ', index: 2 });
    state.page.selectedEmployeeKeys.value = ['erp:12'];
    state.page.changeView({ value: 'Таблица', index: 0 });
    await nextTick();
    await Bun.sleep(0);
    expect(state.route.query).toMatchObject({
      source: 'work',
      view: 'table',
      employeeKeys: 'erp:12',
      task: '52',
      taskProject: '1',
      unrelated: 'keep'
    });

    state.route.query = {
      startDate: '2026-09-01',
      endDate: '2026-09-30',
      source: 'all',
      view: 'analytics'
    };
    expect(state.page.sourceMode.value).toBe('Все записи');
    expect(state.page.viewMode.value).toBe('Аналитика');
    expect(state.page.selectedEmployeeKeys.value).toEqual([]);
    expect(time.timeDateKey(state.page.range.value.start!)).toBe('2026-09-01');
    state.scope.stop();
  });

  it('normalizes legacy date links, duplicate employees and invalid choices without expanding access', async (): Promise<void> => {
    const state = fixture([], undefined, undefined, {
      query: {
        startDate: new Date(2026, 9, 1).toString(),
        endDate: new Date(2026, 9, 31).toString(),
        employeeKeys: ['erp:999999', 'erp:999999', 'bad', 'erp:0'],
        source: 'invalid',
        view: 'invalid'
      }
    });
    expect(time.timeDateKey(state.page.range.value.start!)).toBe('2026-10-01');
    expect(state.page.selectedEmployeeKeys.value).toEqual(['erp:999999']);
    expect(state.page.sourceMode.value).toBe('Все записи');
    expect(state.page.viewMode.value).toBe('Аналитика');
    await nextTick();
    await Bun.sleep(0);
    expect(state.calls).toEqual({ work: 0, task: 0 });
    expect(state.route.query.startDate).toBe('2026-10-01');
    state.scope.stop();
  });
});

describe('time tracking preferences', () => {
  it('restores the last period and both switches before the first request', async (): Promise<void> => {
    const storage = new Map<string, string>();
    const keys = ['general.time-tracking:view', 'general.work-results:view'];
    const first = fixture(keys, undefined, [], { storage });
    first.page.range.value = {
      start: new Date(2026, 9, 5),
      end: new Date(2026, 9, 22)
    };
    first.page.changeSource({ value: 'Результаты работ', index: 2 });
    first.page.changeView({ value: 'Таблица', index: 0 });
    await nextTick();
    first.scope.stop();

    const reopened = fixture(keys, undefined, [], { storage });
    expect(reopened.page.sourceMode.value).toBe('Результаты работ');
    expect(reopened.page.viewMode.value).toBe('Таблица');
    expect(time.timeDateKey(reopened.requestedPeriods[0].start!)).toBe(
      '2026-10-05'
    );
    expect(time.timeDateKey(reopened.requestedPeriods[0].end!)).toBe(
      '2026-10-23'
    );
    expect(reopened.calls.work).toBe(1);
    reopened.scope.stop();
  });

  it('remembers returning to all records and analytics without reloading data', async (): Promise<void> => {
    const storage = new Map<string, string>();
    const state = fixture(
      ['general.time-tracking:view', 'general.work-results:view'],
      undefined,
      [],
      { storage }
    );
    state.page.changeSource({ value: 'Задачи', index: 1 });
    state.page.changeView({ value: 'Таблица', index: 0 });
    state.page.changeSource({ value: 'Все записи', index: 0 });
    state.page.changeView({ value: 'Аналитика', index: 1 });
    await nextTick();
    expect(state.calls.work).toBe(1);
    state.scope.stop();

    const reopened = fixture([], undefined, [], { storage });
    expect(reopened.page.sourceMode.value).toBe('Все записи');
    expect(reopened.page.viewMode.value).toBe('Аналитика');
    expect(reopened.calls).toEqual({ work: 0, task: 0 });
    reopened.scope.stop();
  });

  it('keeps each account choice separate and restores it when switching back', (): void => {
    const storage = new Map<string, string>();
    const state = fixture([], undefined, [], { storage });
    state.page.range.value = {
      start: new Date(2026, 9, 1),
      end: new Date(2026, 9, 31)
    };
    state.page.changeSource({ value: 'Задачи', index: 1 });
    state.page.changeView({ value: 'Таблица', index: 0 });
    state.auth.getAuth = { id: 28 };
    state.auth._sessionRevision += 1;
    expect(state.page.sourceMode.value).toBe('Все записи');
    expect(state.page.viewMode.value).toBe('Аналитика');
    expect(state.page.range.value).toEqual(time.getTimeMonthRange());
    state.page.changeSource({ value: 'Результаты работ', index: 2 });
    state.auth.getAuth = { id: 17 };
    state.auth._sessionRevision += 1;
    expect(state.page.sourceMode.value).toBe('Задачи');
    expect(state.page.viewMode.value).toBe('Таблица');
    expect(time.timeDateKey(state.page.range.value.start!)).toBe('2026-10-01');
    state.auth.getAuth = { id: 28 };
    expect(state.page.sourceMode.value).toBe('Результаты работ');
    state.auth.getAuth = null;
    state.page.changeSource({ value: 'Задачи', index: 1 });
    expect(storage.has('time-tracking-preferences:undefined')).toBe(false);
    state.scope.stop();
  });

  it.each([
    '{broken',
    'null',
    '{"range":{"start":"2026-02-30","end":"2026-03-01"},"sourceMode":"unknown","viewMode":"unknown"}',
    '{"range":{"start":"2026-11-20","end":"2026-11-01"}}'
  ])(
    'falls back to the standard defaults for invalid settings: %s',
    (saved): void => {
      const storage = new Map([['time-tracking-preferences:17', saved]]);
      const state = fixture([], undefined, [], { storage });
      expect(state.page.range.value).toEqual(time.getTimeMonthRange());
      expect(state.page.sourceMode.value).toBe('Все записи');
      expect(state.page.viewMode.value).toBe('Аналитика');
      state.scope.stop();
    }
  );

  it('restores cleared date boundaries without requesting a different period', (): void => {
    const storage = new Map<string, string>();
    const state = fixture([], undefined, [], { storage });
    state.page.range.value = { start: new Date(2026, 9, 1), end: null };
    state.scope.stop();

    const reopened = fixture(
      ['general.time-tracking:view', 'general.work-results:view'],
      undefined,
      [],
      { storage }
    );
    expect(time.timeDateKey(reopened.page.range.value.start!)).toBe(
      '2026-10-01'
    );
    expect(reopened.page.range.value.end).toBeNull();
    expect(reopened.calls.work).toBe(0);
    reopened.page.range.value = { start: null, end: null };
    reopened.scope.stop();
    const cleared = fixture([], undefined, [], { storage });
    expect(cleared.page.range.value).toEqual({ start: null, end: null });
    cleared.scope.stop();
  });

  it('keeps filters usable when browser storage is unavailable', (): void => {
    const state = fixture([], undefined, [], { storageBlocked: true });
    expect(() => {
      state.page.changeSource({ value: 'Задачи', index: 1 });
      state.page.changeView({ value: 'Таблица', index: 0 });
      state.page.range.value = {
        start: new Date(2026, 9, 1),
        end: new Date(2026, 9, 31)
      };
    }).not.toThrow();
    expect(state.page.sourceMode.value).toBe('Задачи');
    expect(state.page.viewMode.value).toBe('Таблица');
    state.scope.stop();
  });
});

describe('time tracking role access', () => {
  it('orders the employee period by day and creation time across all sources without changing totals or filters', async (): Promise<void> => {
    const state = fixture(
      [
        'general.time-tracking:view',
        'general.work-results:view',
        'general.projects:view'
      ],
      undefined,
      undefined,
      {
        query: {
          startDate: '2026-12-07',
          endDate: '2026-12-08',
          view: 'table',
          source: 'all'
        }
      }
    );
    await state.page.load();
    const task: ITimeEntry = {
      key: 'task:1077',
      employeeKey: 'erp:1',
      employee: 'Грибовский О.М.',
      serviceNumber: '001',
      date: '2026-12-08',
      createdAt: '2026-12-08T16:18:31+03:00',
      minutes: 30,
      source: 'task',
      title: 'ERP-1077',
      context: '',
      comment: '',
      record: { kind: 'task', projectId: 1, taskId: 1077 }
    };
    // Воспроизводим объединение источников и обратный порядок страниц Board.
    const original: ITimeEntry[] = [
      {
        ...task,
        key: 'work:1',
        date: '2026-12-07',
        createdAt: '2026-12-07T12:00:00+03:00',
        source: 'work',
        record: { kind: 'work', markId: 1 }
      },
      task,
      { ...task, key: 'task:1085', createdAt: '2026-12-08T15:58:33+03:00' },
      { ...task, key: 'task:1065', createdAt: '2026-12-08T15:27:41+03:00' },
      {
        ...task,
        key: 'task:late',
        date: '2026-12-07',
        createdAt: '2026-12-07T14:00:00+03:00'
      },
      {
        ...task,
        key: 'task:768',
        date: '2026-12-07',
        createdAt: '2026-12-07T08:13:03+03:00'
      },
      {
        ...task,
        key: 'manual:1',
        date: '2026-12-07',
        createdAt: '2026-12-07T10:53:31Z',
        source: 'manual',
        record: { kind: 'manual' }
      }
    ];
    state.page.entries.value = original;
    const employee = state.page.rows.value[0];
    const callsBefore = { ...state.calls };

    state.page.openCell(employee);
    expect(state.page.selectedEntries.value.map(entry => entry.key)).toEqual([
      'task:768',
      'work:1',
      'manual:1',
      'task:late',
      'task:1065',
      'task:1085',
      'task:1077'
    ]);
    expect(state.page.selectedTotal.value).toBe(210);
    expect(employee.total).toBe(210);
    expect(state.page.entries.value.map(entry => entry.key)).toEqual(
      original.map(entry => entry.key)
    );

    // Расшифровка дня и сегмента аналитики сохраняет ту же хронологию.
    state.page.selection.value = {
      employeeKey: employee.key,
      date: '2026-12-07'
    };
    expect(state.page.selectedEntries.value.map(entry => entry.key)).toEqual([
      'task:768',
      'work:1',
      'manual:1',
      'task:late'
    ]);
    state.page.selection.value = { employeeKey: employee.key, source: 'task' };
    expect(state.page.selectedEntries.value.map(entry => entry.key)).toEqual([
      'task:768',
      'task:late',
      'task:1065',
      'task:1085',
      'task:1077'
    ]);
    expect(state.page.selectedTotal.value).toBe(150);
    expect(state.calls).toEqual(callsBefore);
    state.scope.stop();
  });

  it('restores recorded time when clearing an employee without entries without another request', async (): Promise<void> => {
    const firstDay = time.getTimeMonthRange().start;
    if (!firstDay) throw new Error('Expected current month');
    const recorded: ITimeEntry = {
      key: 'work:15',
      employeeKey: 'erp:11',
      employee: 'Алексеев А.А.',
      serviceNumber: '011',
      date: time.timeDateKey(firstDay),
      createdAt: firstDay.toISOString(),
      minutes: 45,
      source: 'work',
      title: 'Отметка',
      context: '',
      comment: '',
      record: { kind: 'work', markId: 15 }
    };
    const state = fixture(
      [
        'general.time-tracking:view',
        'general.work-results:view',
        `${EMPLOYEES_VIEW_PERMISSION.resource}:view`
      ],
      Promise.resolve([recorded])
    );
    await state.page.load();
    const requestsBefore = { ...state.calls };

    state.page.selectedEmployeeKeys.value = ['erp:12'];
    await nextTick();
    expect(state.page.rows.value.map(row => row.total)).toEqual([0]);
    state.page.selectedEmployeeKeys.value = [];
    await nextTick();
    expect(state.page.rows.value.map(row => row.total)).toEqual([45, 0]);
    expect(state.calls).toEqual(requestsBefore);
    state.scope.stop();
  });

  it('shows staff without entries and applies the employee selection', async (): Promise<void> => {
    const test = fixture([
      `${TIME_TRACKING_VIEW_PERMISSION.resource}:view`,
      `${EMPLOYEES_VIEW_PERMISSION.resource}:view`
    ]);
    await nextTick();
    // Promise из отдельного VM-контекста завершает загрузку после Vue nextTick.
    await Bun.sleep(0);
    expect(test.page.rows.value.map(row => [row.key, row.total])).toEqual([
      ['erp:11', 0],
      ['erp:12', 0]
    ]);
    test.page.selectedEmployeeKeys.value = ['erp:12'];
    expect(test.page.rows.value.map(row => row.key)).toEqual(['erp:12']);
    test.page.selectedEmployeeKeys.value = [];
    expect(test.page.rows.value).toHaveLength(2);
    test.scope.stop();
  });
  it('Today keeps an existing period and does not reload either source', async (): Promise<void> => {
    const state = fixture([
      'general.time-tracking:view',
      'general.work-results:view',
      'general.projects:view'
    ]);
    await state.page.load();
    const periodBefore = state.page.range.value;
    const callsBefore = { ...state.calls };

    await state.page.goToday();
    expect(state.page.range.value).toBe(periodBefore);
    expect(state.calls).toEqual(callsBefore);
    state.scope.stop();
  });

  it('Today returns from a past period to the current month without widening access', async (): Promise<void> => {
    const state = fixture([
      'general.time-tracking:view',
      'general.projects:view'
    ]);
    state.page.range.value = {
      start: new Date(2000, 0, 1),
      end: new Date(2000, 0, 31)
    };
    await nextTick();
    const callsBefore = { ...state.calls };

    await state.page.goToday();
    const month = time.getTimeMonthRange();
    expect(state.page.range.value.start?.getTime()).toBe(
      month.start?.getTime()
    );
    expect(state.page.range.value.end?.getTime()).toBe(month.end?.getTime());
    expect(state.calls.task).toBe(callsBefore.task + 1);
    expect(state.calls.work).toBe(0);
    state.scope.stop();
  });

  it('opens the employees full period with both comments and respects the source filter', async (): Promise<void> => {
    const state = fixture([
      'general.time-tracking:view',
      'general.work-results:view',
      'general.projects:view'
    ]);
    await state.page.load();
    const task: ITimeEntry = {
      key: 'task:1',
      employeeKey: 'erp:1',
      employee: 'Иванов',
      serviceNumber: '001',
      date: '2026-10-22',
      createdAt: '2026-10-22T10:00:00Z',
      minutes: 90,
      source: 'task',
      title: 'Задача',
      context: '',
      comment: 'Проверил задачу\nИсправил замечания',
      record: { kind: 'task', projectId: 1, taskId: 24 }
    };
    const work: ITimeEntry = {
      ...task,
      key: 'work:1',
      date: '2026-10-19',
      createdAt: '2026-10-19T10:00:00Z',
      minutes: 30,
      source: 'work',
      comment: 'Комментарий отметки\nВторая строка',
      record: { kind: 'work', markId: 42 }
    };
    state.page.entries.value = [
      task,
      work,
      { ...task, key: 'task:2', employeeKey: 'erp:2', employee: 'Петров' }
    ];
    const employee = state.page.rows.value.find(row => row.key === 'erp:1');
    if (!employee) throw new Error('Employee row missing');
    const callsBeforeOpen = { ...state.calls };

    state.page.openCell(employee);
    expect(state.page.selectedEntries.value.map(entry => entry.key)).toEqual([
      'work:1',
      'task:1'
    ]);
    expect(
      state.page.selectedEntries.value.map(entry => entry.comment)
    ).toEqual([work.comment, task.comment]);
    expect(state.page.selectedTotal.value).toBe(120);
    expect(state.calls).toEqual(callsBeforeOpen);

    await state.page.openRecord(work);
    expect(state.page.sourceRecord.value).toEqual({ kind: 'work', markId: 42 });
    expect(state.route.path).toBe('/time-tracking');
    expect(state.route.query).toMatchObject({
      source: 'all',
      view: 'analytics'
    });
    await state.page.openRecord(task);
    expect(state.page.sourceRecord.value).toEqual({
      kind: 'task',
      projectId: 1,
      taskId: 24
    });
    expect(state.route.path).toBe('/time-tracking');
    expect(state.route.query).toMatchObject({
      taskProject: '1',
      task: '24',
      source: 'all',
      view: 'analytics'
    });
    expect(state.page.selectedEntries.value).toHaveLength(2);

    state.page.changeSource({ value: 'Задачи', index: 1 });
    expect(state.page.selection.value).toBeNull();
    expect(state.page.sourceRecord.value).toBeNull();
    state.page.openCell(employee);
    expect(state.page.selectedEntries.value.map(entry => entry.key)).toEqual([
      'task:1'
    ]);
    expect(state.page.selectedTotal.value).toBe(90);
    await state.page.openRecord(work);
    expect(state.page.sourceRecord.value).toBeNull();

    state.granted.delete('general.projects:view');
    await state.page.openRecord(task);
    expect(state.page.sourceRecord.value).toBeNull();
    state.granted.add('general.projects:view');

    state.page.range.value = {
      start: new Date(2026, 10, 1),
      end: new Date(2026, 10, 30)
    };
    await nextTick();
    expect(state.page.selection.value).toBeNull();
    expect(state.page.selectedEntries.value).toEqual([]);
    state.scope.stop();
  });

  it('keeps the employee and period when refreshing after a source modal closes', async (): Promise<void> => {
    const mark: ITimeEntry = {
      key: 'work:15',
      employeeKey: 'erp:1',
      employee: 'Иванов',
      serviceNumber: '001',
      date: '2026-10-19',
      createdAt: '2026-10-19T10:00:00Z',
      minutes: 35,
      source: 'work',
      title: 'Отметка',
      context: '',
      comment: '',
      record: { kind: 'work', markId: 15 }
    };
    const state = fixture(
      ['general.time-tracking:view', 'general.work-results:view'],
      Promise.resolve([mark])
    );
    await state.page.load();
    state.page.openCell(state.page.rows.value[0]);
    const periodBefore = state.page.range.value;

    await state.page.load(true);
    expect(state.page.selection.value?.employeeKey).toBe('erp:1');
    expect(state.page.selectedTotal.value).toBe(35);
    expect(state.page.range.value).toEqual(periodBefore);
    state.scope.stop();
  });

  it('requires a dedicated permission even when both source pages are allowed', async (): Promise<void> => {
    const state = fixture([
      'general.work-results:view',
      'general.projects:view'
    ]);
    await nextTick();
    expect(state.calls).toEqual({ work: 0, task: 0 });
    expect(state.page.loading.value).toBe(false);
    expect(state.page.entries.value).toEqual([]);
    state.scope.stop();
  });

  it.each([
    { sources: [], calls: { work: 0, task: 0 } },
    { sources: ['general.work-results:view'], calls: { work: 1, task: 0 } },
    { sources: ['general.projects:view'], calls: { work: 0, task: 1 } },
    {
      sources: ['general.work-results:view', 'general.projects:view'],
      calls: { work: 1, task: 1 }
    }
  ])(
    'requests only the permitted sources: $sources',
    async ({ sources, calls }) => {
      const state = fixture(['general.time-tracking:view', ...sources]);
      await nextTick();
      expect(state.calls).toEqual(calls);
      expect(state.page.error.value).toBe('');
      state.scope.stop();
    }
  );

  it('clears pending results when access is revoked', async (): Promise<void> => {
    let resolve: (entries: ITimeEntry[]) => void = (): void => {};
    const pending = new Promise<ITimeEntry[]>(done => {
      resolve = done;
    });
    const state = fixture(
      ['general.time-tracking:view', 'general.work-results:view'],
      pending
    );
    state.granted.delete('general.time-tracking:view');
    await nextTick();
    resolve([
      {
        key: 'work:1',
        employeeKey: 'erp:1',
        employee: 'Test',
        serviceNumber: '1',
        date: '2026-10-20',
        createdAt: '2026-10-20T10:00:00Z',
        minutes: 60,
        source: 'work',
        title: 'Test',
        context: '',
        comment: '',
        record: { kind: 'work', markId: 1 }
      }
    ]);
    await nextTick();
    await nextTick();
    expect(state.page.entries.value).toEqual([]);
    expect(state.page.loading.value).toBe(false);
    state.scope.stop();
  });
});
