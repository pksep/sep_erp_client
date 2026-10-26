import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from '@vue/compiler-sfc';
import { computed, effectScope, nextTick, reactive, ref, watch } from 'vue';
import ts from 'typescript';
import * as time from '../src/views/TimeTracking/time-tracking';
import {
  PROJECTS_PERMISSIONS,
  TIME_TRACKING_VIEW_PERMISSION,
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
  ITimeHarnessCalendarOptions
} from './interface/time-permission-harness';

/** Исполняет загрузку настоящей страницы с реактивной матрицей ролей и запросами в памяти. */
function fixture(
  keys: string[],
  workResult?: Promise<ITimeEntry[]>
): ITimePermissionFixture {
  const source = readFileSync(
    new URL('../src/views/TimeTracking/TimeTrackingPage.vue', import.meta.url),
    'utf8'
  );
  const script = parse(source).descriptor.scriptSetup?.content;
  if (!script) throw new Error('Time tracking setup missing');
  const granted = reactive(new Set(keys));
  const calls = { work: 0, task: 0 };
  const scope = effectScope();
  const code = ts.transpileModule(
    `${script.slice(script.indexOf('const auth ='))}\n({ entries, loading, error, load });`,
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
      PROJECTS_PERMISSIONS,
      TIME_TRACKING_VIEW_PERMISSION,
      WORK_RESULTS_VIEW_PERMISSION,
      useAuthStore: (): ITimeHarnessAuth => reactive({ _sessionRevision: 1 }),
      usePermissionsStore: (): ITimeHarnessPermissions => ({
        canRequirement: (permission: IPermissionRequirement): boolean =>
          granted.has(`${permission.resource}:${permission.action}`)
      }),
      useOnboardingStore: (): Record<string, never> => ({}),
      useCalendar: ({
        defaultRange
      }: ITimeHarnessCalendarOptions): ITimeHarnessCalendar => ({
        range: ref(defaultRange),
        handleChange: (): void => {}
      }),
      onBeforeUnmount: (): void => {},
      loadWorkTime: (): Promise<ITimeEntry[]> => {
        calls.work += 1;
        return workResult ?? Promise.resolve([]);
      },
      loadTaskTime: (): Promise<ITimeEntry[]> => {
        calls.task += 1;
        return Promise.resolve([]);
      }
    })
  ) as ITimePermissionHarness;

  return { page, granted, calls, scope };
}

describe('time tracking role access', () => {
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
        href: '/'
      }
    ]);
    await nextTick();
    await nextTick();
    expect(state.page.entries.value).toEqual([]);
    expect(state.page.loading.value).toBe(false);
    state.scope.stop();
  });
});
