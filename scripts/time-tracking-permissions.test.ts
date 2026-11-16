import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from '@vue/compiler-sfc';
import { computed, effectScope, nextTick, reactive, ref, watch } from 'vue';
import ts from 'typescript';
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
  ]
): ITimePermissionFixture {
  const source = readFileSync(
    new URL('../src/views/TimeTracking/TimeTrackingPage.vue', import.meta.url),
    'utf8'
  );
  const script = parse(source).descriptor.scriptSetup?.content;
  if (!script) throw new Error('Time tracking setup missing');
  const granted = reactive(new Set(keys));
  const calls = { work: 0, task: 0 };
  const route = reactive<ITimeHarnessRoute>({
    path: '/time-tracking',
    query: {}
  });
  const scope = effectScope();
  const code = ts.transpileModule(
    `${script.slice(script.indexOf('const auth ='))}\n({ entries, loading, error, load, rows, selectedEmployeeKeys, selection, selectedEntries, selectedTotal, range, openCell, changeSource, openRecord, sourceRecord, goToday });`,
    {
      compilerOptions: { target: ts.ScriptTarget.ES2022 }
    }
  ).outputText;
  const page = scope.run(() =>
    runInNewContext(code, {
      ...time,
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
          route.query = query;
        }
      }),
      useAuthStore: (): ITimeHarnessAuth => reactive({ _sessionRevision: 1 }),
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
      loadWorkTime: (): Promise<ITimeEntry[]> => {
        calls.work += 1;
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

  return { page, granted, calls, scope, route };
}

describe('time tracking role access', () => {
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
    expect(state.route.query).toEqual({});
    await state.page.openRecord(task);
    expect(state.page.sourceRecord.value).toEqual({
      kind: 'task',
      projectId: 1,
      taskId: 24
    });
    expect(state.route.path).toBe('/time-tracking');
    expect(state.route.query).toEqual({ taskProject: '1', task: '24' });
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
