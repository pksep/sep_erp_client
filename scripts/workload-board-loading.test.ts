import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import * as Vue from 'vue';
import { StockOrderType } from '@pksep/zod-shared';
import { addBoardTaskWorkload } from '../src/components/ProductionTask/Workload/extension/board-task-workload';
import { mergeWorkloadWorkdays } from '../src/components/ProductionTask/Workload/extension/merge-workload-workdays';
import type {
  IWorkloadBoardHarness,
  IWorkloadBoardReply
} from './interface/workload-board-harness';
import type { IWorkloadCalendarRequest } from '../src/api/interface/workload-calendar-request.interface';
import type { IWorkloadCalendarResponse } from '../src/api/interface/workload-calendar-response.interface';

const source = readFileSync(
  new URL(
    '../src/components/ProductionTask/Workload/extension/use-workload-table.ts',
    import.meta.url
  ),
  'utf8'
);
const workloadBodySource = readFileSync(
  new URL(
    '../src/components/ProductionTask/Workload/WorkloadBody.vue',
    import.meta.url
  ),
  'utf8'
);

/** Исполняет настоящий загрузчик с настоящим Vue lifecycle и управляемыми ответами API. */
function harness(
  allowPlanning = true,
  includePzEmployee = true,
  onlyProductionProjects = false
): IWorkloadBoardHarness {
  const calls: IWorkloadBoardHarness['calls'] = [];
  const replies: IWorkloadBoardHarness['replies'] = [];
  const erpCalls: IWorkloadBoardHarness['erpCalls'] = [];
  const erpReplies: IWorkloadBoardHarness['erpReplies'] = [];
  const imports: Record<string, unknown> = {
    vue: Vue,
    '@pksep/zod-shared': { StockOrderType },
    '@/api/production-task': {
      default: (): object => ({
        fetchWorkloadByEntity: async (
          data: IWorkloadCalendarRequest
        ): Promise<IWorkloadCalendarResponse[]> => {
          erpCalls.push(data);
          const response = erpReplies.shift();
          if (response instanceof Error) throw response;
          if (response) return response;
          return [
            ...(includePzEmployee
              ? [
                  {
                    responsibleInfo: { id: 71, login: 'Грибовский' },
                    operationWorkload: [],
                    deltaByDate: [],
                    workdays: []
                  }
                ]
              : []),
            ...(data.additionalExecutorIds ?? [])
              .filter(id => id !== 71)
              .map(id => ({
                responsibleInfo: { id, login: `Сотрудник ${id}` },
                operationWorkload: [],
                deltaByDate: [],
                workdays: []
              }))
          ];
        }
      })
    },
    '@/api/board': {
      default: (): object => ({
        fetchExecutorWorkload: async (
          ids: number[] | undefined,
          start: string,
          end: string,
          debtBefore?: string,
          productionProjectsOnly?: boolean
        ): Promise<IWorkloadBoardReply> => {
          calls.push({
            ids,
            start,
            end,
            debtBefore,
            onlyProductionProjects: productionProjectsOnly
          });

          const response = replies.shift();
          if (response instanceof Error) throw response;
          return response ?? { ok: true, data: [] };
        }
      })
    },
    '@/stores/permissions': {
      usePermissionsStore: (): object => ({
        canRequirement: (policy: { anyOf?: unknown[] }): boolean =>
          Boolean(policy.anyOf) && allowPlanning
      })
    },
    '@/utils/permissions/permission-policies': {
      EXECUTOR_PLANNING_VIEW_POLICY: {
        anyOf: [{ resource: 'production.tasks', action: 'view' }]
      }
    },
    '@/utils/development-services': { IS_BOARD_SERVICE_ENABLED: true },
    './board-task-workload': { addBoardTaskWorkload },
    './merge-workload-workdays': { mergeWorkloadWorkdays },
    '@/components/ProductionTask/Workload/constants': {
      WORKLOAD_PAGE_DAYS: 14
    },
    '@/components/ProductionTask/Workload/extension/workload-range': {
      normalizeWorkloadRange: (range: object): object => range
    },
    '@/utils/date/default-date': {
      getFormatedDate: (date: Date): string =>
        `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      getTimeForRequest: (range: object): object => range
    },
    '@/utils/helpers/is-abort-error': { isAbortError: (): boolean => false },
    '@/utils/helpers/show-message': { showMessage: (): void => {} }
  };
  const module = {
    exports: {} as { default: () => IWorkloadBoardHarness['model'] }
  };
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022
    }
  });
  runInNewContext(compiled.outputText, {
    module,
    exports: module.exports,
    require: (name: string): unknown => {
      if (!(name in imports)) throw new Error(`Unexpected dependency: ${name}`);

      return imports[name];
    }
  });
  const scope = Vue.effectScope();
  const model = scope.run(() =>
    module.exports.default({ onlyProductionProjects })
  )!;

  return { model, scope, calls, replies, erpCalls, erpReplies };
}

describe('Large workload Board loading', () => {
  it('WorkloadBody enables the production-project filter', (): void => {
    expect(workloadBodySource).toContain('onlyProductionProjects: true');
  });

  it('forwards the production-project filter to Board', async (): Promise<void> => {
    const test = harness(true, true, true);

    try {
      await test.model.fetchWorkload(StockOrderType.ass);
      expect(test.calls).toHaveLength(1);
      expect(test.calls[0].onlyProductionProjects).toBe(true);
    } finally {
      test.scope.stop();
    }
  });

  it('loads all project workload with production access and merges pages without duplicate projects or hours', async (): Promise<void> => {
    const test = harness();
    const task = {
      executorId: 71,
      taskId: 1,
      projectId: 2,
      projectName: 'Проект',
      timeNormMinutes: 60,
      startDate: '2026-11-06T09:00:00',
      dueDate: '2026-11-06T18:00:00'
    };
    test.replies.push(
      { ok: true, data: [task] },
      {
        ok: true,
        data: [
          {
            ...task,
            taskId: 2,
            startDate: '2026-11-20T09:00:00',
            dueDate: '2026-11-20T18:00:00'
          }
        ]
      }
    );

    try {
      await test.model.fetchWorkload(StockOrderType.ass, null, null, {
        start: new Date(2026, 10, 6),
        end: null
      });
      await test.model.fetchNextDays();
      expect(test.calls.map(call => call.ids)).toEqual([undefined, undefined]);
      expect(test.erpCalls.map(call => call.additionalExecutorIds)).toEqual([
        [71],
        [71]
      ]);
      expect(test.model.state.dates).toHaveLength(28);
      expect(test.model.state.items[0].projects).toEqual([
        { projectId: 2, projectName: 'Проект', isDebt: false }
      ]);
      expect(
        test.model.state.items[0].days.find(
          day => day.workDate === '2026-11-06'
        )?.normHours
      ).toBe(60);
      expect(
        test.model.state.items[0].days.find(
          day => day.workDate === '2026-11-20'
        )?.normHours
      ).toBe(60);
      expect(new Date(test.calls[0].start).getHours()).toBe(0);
      expect(new Date(test.calls[0].end).getDate()).toBe(20);
    } finally {
      test.scope.stop();
    }
  });

  it('includes employees with only Board tasks on initial and subsequent date pages', async (): Promise<void> => {
    const test = harness(true, false);
    const task = {
      executorId: 72,
      taskId: 10,
      projectId: 2,
      projectName: 'Закрытый проект',
      timeNormMinutes: 60,
      startDate: '2026-11-06T09:00:00',
      dueDate: null
    };
    test.replies.push(
      { ok: true, data: [task, task] },
      {
        ok: true,
        data: [
          {
            ...task,
            executorId: 73,
            taskId: 11,
            startDate: '2026-11-20T09:00:00'
          }
        ]
      }
    );
    try {
      await test.model.fetchWorkload(StockOrderType.ass, null, null, {
        start: new Date(2026, 10, 6),
        end: null
      });
      expect(test.erpCalls[0].additionalExecutorIds).toEqual([72]);
      expect(
        test.model.state.items.find(item => item.executer.id === 72)?.days[0]
          .startWorkloadMinutes
      ).toBe(60);
      await test.model.fetchNextDays();
      expect(test.model.state.items.map(item => item.executer.id)).toEqual([
        72, 73
      ]);
      expect(
        test.model.state.items.find(item => item.executer.id === 73)?.projects
      ).toEqual([
        { projectId: 2, projectName: 'Закрытый проект', isDebt: false }
      ]);
    } finally {
      test.scope.stop();
    }
  });

  it('shows a project and 44 start hours before its due date is loaded on the next calendar page', async (): Promise<void> => {
    const test = harness();
    const task = {
      executorId: 11,
      taskId: 23,
      projectId: 8,
      projectName: 'тест',
      timeNormMinutes: 2640,
      startDate: '2026-11-12T00:00:00',
      dueDate: '2026-11-28T00:00:00'
    };
    test.replies.push({ ok: true, data: [task] }, { ok: true, data: [task] });

    try {
      await test.model.fetchWorkload(StockOrderType.ass, null, null, {
        start: new Date(2026, 10, 10),
        end: null
      });
      const employee = test.model.state.items.find(
        item => item.executer.id === 11
      );
      expect(employee?.projects).toEqual([
        { projectId: 8, projectName: 'тест', isDebt: false }
      ]);
      expect(
        employee?.days.find(day => day.workDate === '2026-11-12')
          ?.startWorkloadMinutes
      ).toBe(2640);
      expect(employee?.days.some(day => day.workDate === '2026-11-28')).toBe(
        false
      );

      await test.model.fetchNextDays();
      const paginatedEmployee = test.model.state.items.find(
        item => item.executer.id === 11
      );
      expect(paginatedEmployee?.projects).toEqual(employee?.projects);
      expect(
        paginatedEmployee?.days.find(day => day.workDate === '2026-11-28')
          ?.normHours
      ).toBe(2640);
      expect(
        paginatedEmployee?.days.find(day => day.workDate === '2026-11-12')
          ?.startWorkloadMinutes
      ).toBe(2640);
    } finally {
      test.scope.stop();
    }
  });

  it('includes Board-only debt without adding old hours, and keeps the initial debt cutoff across pages', async (): Promise<void> => {
    const test = harness(true, false);
    const overdue = {
      executorId: 72,
      taskId: 24,
      projectId: 8,
      projectName: 'Задолженный проект',
      startDate: '2026-10-01T09:00:00',
      dueDate: '2026-10-02T18:00:00',
      timeNormMinutes: 60,
      isDebt: true
    };
    test.replies.push(
      { ok: true, data: [overdue] },
      {
        ok: true,
        data: [
          {
            ...overdue,
            taskId: 25,
            isDebt: false,
            startDate: '2026-11-25T09:00:00',
            dueDate: '2026-11-25T18:00:00'
          }
        ]
      }
    );

    try {
      await test.model.fetchWorkload(StockOrderType.ass, null, null, {
        start: new Date(2026, 10, 10),
        end: null
      });
      expect(test.erpCalls[0].additionalExecutorIds).toEqual([72]);
      expect(test.model.state.items[0].projects).toEqual([
        { projectId: 8, projectName: 'Задолженный проект', isDebt: true }
      ]);
      expect(
        test.model.state.items[0].days.every(
          day => !day.normHours && !day.startWorkloadMinutes
        )
      ).toBe(true);
      await test.model.fetchNextDays();
      expect(test.calls.map(call => call.debtBefore)).toEqual([
        new Date(2026, 10, 10).toISOString(),
        new Date(2026, 10, 10).toISOString()
      ]);
      expect(test.model.state.items[0].projects?.[0].isDebt).toBe(true);
    } finally {
      test.scope.stop();
    }
  });

  it('keeps equipment and readers without production access on the existing ERP path', async (): Promise<void> => {
    for (const [type, access] of [
      [StockOrderType.metall, true],
      [StockOrderType.ass, false]
    ] as const) {
      const test = harness(access);
      try {
        await test.model.fetchWorkload(type);
        expect(test.calls).toHaveLength(0);
        expect(test.model.state.isFetchError).toBe(false);
        expect(test.model.state.items).toHaveLength(1);
      } finally {
        test.scope.stop();
      }
    }
  });

  it.each([{ ok: false, data: [] }, new Error('Board connection refused')])(
    'keeps production hours available and marks missing Board data: %s',
    async (reply): Promise<void> => {
      const test = harness();
      test.replies.push(reply);
      test.erpReplies.push([
        {
          responsibleInfo: { id: 71, login: 'Исполнитель ПЗ' },
          deltaByDate: [],
          operationWorkload: [
            {
              typeOperationId: 2,
              operationName: 'Сборка',
              positionsByDate: [
                {
                  workDate: '2026-11-06',
                  positions: { normHours: 120, deltaTime: 0, datesToCheck: [] }
                }
              ]
            }
          ]
        }
      ]);
      try {
        await test.model.fetchWorkload(StockOrderType.ass, null, null, {
          start: new Date(2026, 10, 6),
          end: null
        });
        expect(test.model.state.isFetchError).toBe(false);
        expect(test.model.state.isBoardUnavailable).toBe(true);
        expect(test.model.state.items[0].days[0].normHours).toBe(120);
        expect(test.erpCalls).toHaveLength(1);
        expect(test.erpCalls[0].additionalExecutorIds).toBeUndefined();

        await test.model.fetchNextDays();
        expect(test.model.state.dates).toHaveLength(28);
        expect(test.model.state.isPaginationError).toBe(false);
        expect(test.model.state.isBoardUnavailable).toBe(true);

        await test.model.fetchWorkload(StockOrderType.ass);
        expect(test.model.state.isBoardUnavailable).toBe(false);
      } finally {
        test.scope.stop();
      }
    }
  );

  it('keeps an ERP failure visible when Board is also unavailable', async (): Promise<void> => {
    const test = harness();
    test.replies.push({ ok: false, data: [] });
    test.erpReplies.push(new Error('ERP unavailable'));
    try {
      await test.model.fetchWorkload(StockOrderType.ass);
      expect(test.model.state.isFetchError).toBe(true);
      expect(test.model.state.items).toHaveLength(0);
    } finally {
      test.scope.stop();
    }
  });

  it('does not apply an old Board outage to a newer equipment request', async (): Promise<void> => {
    const test = harness();
    let release: (reply: IWorkloadBoardReply) => void;
    test.replies.push(
      new Promise<IWorkloadBoardReply>(resolve => {
        release = resolve;
      })
    );
    try {
      const previous = test.model.fetchWorkload(StockOrderType.ass);
      await test.model.fetchWorkload(StockOrderType.metall);
      release!({ ok: false, data: [] });
      await previous;
      expect(test.model.state.isFetchError).toBe(false);
      expect(test.model.state.isBoardUnavailable).toBe(false);
      expect(test.model.state.items).toHaveLength(1);
    } finally {
      test.scope.stop();
    }
  });
});
