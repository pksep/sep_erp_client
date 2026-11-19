import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { resolve } from 'node:path';
import ts from 'typescript';
import { computed, reactive, ref } from 'vue';
import {
  calculateEndDate,
  StockOrderType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import { getExecutorBoardTaskRows } from '@/views/Production/ProductionTask/utils/executor-board-task-rows';
import type { IManualStartTimeReference } from '@/components/ProductionTask/interface/manual-start-time-modal';

/** Исполняет настоящий обработчик страницы, изолируя только окружающие сервисы. */
function loadHandler<T>(
  page: string,
  name: string,
  context: Record<string, unknown>
): T {
  const source = readFileSync(
    resolve(process.cwd(), `src/views/Production/ProductionTask/${page}.vue`),
    'utf8'
  );
  const script = source
    .split('<script setup lang="ts">')[1]
    .split('</script>')[0];
  const ast = ts.createSourceFile(
    'page.ts',
    script,
    ts.ScriptTarget.Latest,
    true
  );
  const statement = ast.statements.find(
    item =>
      ts.isVariableStatement(item) &&
      item.declarationList.declarations.some(
        declaration => declaration.name.getText(ast) === name
      )
  );
  if (!statement) throw new Error(`Handler ${name} missing in ${page}`);
  const code = ts.transpileModule(`${statement.getText(ast)}; ${name};`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 }
  }).outputText;

  return runInNewContext(code, { ...context, Date });
}

describe.each(['TaskByUser', 'TaskByEquipment'])(
  'Редактор начала: %s',
  page => {
    it('сохраняет выбранную дату штатной командой и обновляет расчёты без перемещения очереди', async (): Promise<void> => {
      const time = new Date('2026-11-20T08:00:00Z');
      const busy = ref(false);
      const update = vi.fn().mockResolvedValue(undefined);
      const refresh = vi.fn().mockResolvedValue(undefined);
      const close = vi.fn();
      const move = vi.fn();
      const submit = loadHandler<(time: Date) => Promise<void>>(
        page,
        'submitManualStartTime',
        {
          manualStartTimeModal: {
            operationPositionId: 71,
            assignmentId: 82,
            queueEnabled: false
          },
          resourceQueue: { busy, move },
          fetchSetOperationPositionStartTime: update,
          closeManualStartTimeModal: close,
          handleProductionTaskUpdated: refresh
        }
      );
      await submit(time);
      expect(update).toHaveBeenCalledTimes(1);
      expect(update).toHaveBeenCalledWith({
        operationPositionId: 71,
        assignmentId: 82,
        time
      });
      expect(move).not.toHaveBeenCalled();
      expect(refresh).toHaveBeenCalledTimes(1);
      expect(close).toHaveBeenCalledTimes(1);
      expect(busy.value).toBe(false);
    });

    it.each([false, true])(
      'читает очередь с источником только для автоматического перемещения: %s',
      async queueEnabled => {
        const state = reactive({ isOpen: false, queueEnabled: false });
        const load = vi.fn().mockResolvedValue(undefined);
        const loadReferences = vi.fn().mockResolvedValue(undefined);
        const open = loadHandler<
          (
            id: number,
            time: string,
            manual: boolean,
            assignmentId: number,
            queue: boolean
          ) => Promise<void>
        >(page, 'openManualStartTimeModal', {
          manualStartTimeModal: state,
          resourceQueue: { load },
          loadStartTimeReferences: loadReferences
        });
        await open(71, '2026-11-20T06:00:00Z', true, 82, queueEnabled);
        expect(state).toMatchObject({
          isOpen: true,
          operationPositionId: 71,
          assignmentId: 82,
          isManualStartTime: true,
          queueEnabled
        });
        expect(load.mock.calls).toEqual(
          queueEnabled
            ? [[{ operationPositionId: 71, assignmentId: 82 }]]
            : page === 'TaskByEquipment'
              ? [[undefined]]
              : []
        );
        expect(loadReferences).toHaveBeenCalledTimes(
          !queueEnabled && page === 'TaskByUser' ? 1 : 0
        );
        const close = loadHandler<() => void>(
          page,
          'closeManualStartTimeModal',
          { manualStartTimeModal: state }
        );
        close();
        expect(state).toMatchObject({
          isOpen: false,
          queueEnabled: false,
          operationPositionId: null,
          assignmentId: null
        });
      }
    );
  }
);

describe('Ручное начало задачи доски на странице ПЗ', () => {
  it('предлагает операции и задачи независимо от фильтров, исключая только выбранную долю или задачу', (): void => {
    const operation = {
      operationPositionId: 71,
      assignmentId: 82,
      label: 'ПЗ №1',
      availableStart: new Date('2026-11-20T06:00:00Z')
    };
    const source = reactive({ operationPositionId: 71, assignmentId: 82 });
    const task = ref<{ id: number } | null>({ id: 558 });
    const references = loadHandler<{ value: IManualStartTimeReference[] }>(
      'TaskByUser',
      'startTimeReferences',
      {
        computed,
        resourceQueue: {
          snapshot: ref({
            dateReferences: [operation, { ...operation, assignmentId: 83 }]
          })
        },
        manualStartTimeModal: source,
        boardStartTimeTask: task,
        boardTasks: {
          state: {
            tasks: [
              {
                id: 558,
                title: 'Источник',
                startDate: '2026-11-20T06:00:00Z',
                timeNormMinutes: 60,
                assignees: []
              },
              {
                id: 559,
                title: 'Следующая задача',
                startDate: '2026-11-20T06:00:00Z',
                timeNormMinutes: 60,
                assignees: []
              },
              {
                id: 560,
                title: 'Архив',
                columnStatus: 'archived',
                startDate: '2026-11-20T06:00:00Z',
                timeNormMinutes: 60,
                assignees: []
              },
              {
                id: 561,
                title: 'Нет нормы',
                startDate: '2026-11-20T06:00:00Z',
                assignees: []
              }
            ]
          }
        },
        startTimeReferenceWorkdays: ref({ '2026-11-20': 0 }),
        getExecutorBoardTaskRows,
        calculateEndDate,
        tablesEnumConfig
      }
    );
    expect(references.value.map(item => item.key)).toEqual([
      'operation:71:83',
      'task:559'
    ]);
    expect(references.value[1].availableStart).toEqual(
      calculateEndDate(
        calculateEndDate(new Date('2026-11-20T06:00:00Z'), 60, {
          dailyWorkMinutes: { '2026-11-20': 0 }
        }),
        0,
        { dailyWorkMinutes: { '2026-11-20': 0 } }
      )
    );
    task.value = null;
    expect(references.value.map(item => item.key)).toContain('task:558');
  });

  it.each([false, true])(
    'проверяет доступ перед загрузкой дат задачи: доступ=%s',
    async allowed => {
      const selected = ref(null);
      const load = vi.fn().mockResolvedValue(undefined);
      const open = loadHandler<
        (row: { id: number; canReadTask: boolean }) => Promise<void>
      >('TaskByUser', 'openBoardStartTime', {
        boardStartTimeTask: selected,
        permissionsStore: { canRequirement: (): boolean => allowed },
        PROJECTS_PERMISSIONS: { update: {} },
        loadStartTimeReferences: load
      });
      await open({ id: 558, canReadTask: true });
      expect(load).toHaveBeenCalledTimes(allowed ? 1 : 0);
      expect(selected.value).toEqual(
        allowed ? { id: 558, canReadTask: true } : null
      );
    }
  );

  it('не применяет календарь прежнего исполнителя после смены страницы', async (): Promise<void> => {
    const props = reactive({ userId: '47' });
    const workdays = ref({});
    const loading = ref(false);
    let resolveDays: (
      days: { workDate: string; minutes: number }[]
    ) => void = (): void => {};
    const days = new Promise<{ workDate: string; minutes: number }[]>(
      resolve => {
        resolveDays = resolve;
      }
    );
    const load = loadHandler<() => Promise<void>>(
      'TaskByUser',
      'loadStartTimeReferences',
      {
        props,
        startTimeReferenceRequest: 0,
        startTimeReferencesError: ref(''),
        isStartTimeReferencesLoading: loading,
        startTimeReferenceWorkdays: workdays,
        resourceQueue: { load: vi.fn().mockResolvedValue(undefined) },
        fetchResourceWorkCalendar: vi.fn().mockReturnValue(days),
        StockOrderType
      }
    );
    const pending = load();
    expect(loading.value).toBe(true);
    props.userId = '48';
    resolveDays([{ workDate: '2026-11-20', minutes: 0 }]);
    await pending;
    expect(workdays.value).toEqual({});
    expect(loading.value).toBe(false);
  });

  it.each(
    [true, false].flatMap(ok => [
      {
        ok,
        minutes: null,
        time: '2026-11-20T09:00:00Z',
        addition: 60,
        expected: '2026-11-20T10:30:00Z',
        fails: false
      },
      {
        ok,
        minutes: 0,
        time: '2026-11-20T12:00:00Z',
        addition: 180,
        expected: '2026-11-23T08:00:00Z',
        fails: false
      },
      {
        ok,
        minutes: 240,
        time: '2026-11-20T12:00:00Z',
        addition: 180,
        expected: '2026-11-23T08:00:00Z',
        fails: false
      },
      {
        ok,
        minutes: 600,
        time: '2026-11-20T12:00:00Z',
        addition: 180,
        expected: '2026-11-20T15:00:00Z',
        fails: false
      },
      {
        ok,
        minutes: null,
        time: '2026-11-20T12:00:00Z',
        addition: 180,
        expected: '2026-11-23T06:30:00Z',
        fails: true
      }
    ])
  )(
    'сохраняет рабочую прибавку по календарю исполнителя: %j',
    async ({ ok, minutes, time, addition, expected, fails }) => {
      const selected = { id: 558, canReadTask: true };
      const selectedTask = ref<typeof selected | null>(selected);
      const saving = ref(false);
      const updateTask = vi.fn().mockResolvedValue({ ok, message: 'Отказ' });
      const reload = vi.fn();
      const showMessage = vi.fn();
      const fetchCalendar = vi.fn();
      if (fails)
        fetchCalendar.mockRejectedValue(new Error('Календарь недоступен'));
      else
        fetchCalendar.mockResolvedValue(
          minutes === null ? [] : [{ workDate: '2026-11-20', minutes }]
        );
      const submit = loadHandler<
        (time: Date | null, minutes?: number) => Promise<void>
      >('TaskByUser', 'submitBoardStartTime', {
        boardStartTimeTask: selectedTask,
        isBoardStartTimeSaving: saving,
        permissionsStore: { canRequirement: (): boolean => true },
        PROJECTS_PERMISSIONS: { update: {} },
        taskBoardStore: { updateTask },
        boardTasks: { reload },
        props: { userId: '47' },
        showMessage,
        calculateEndDate,
        fetchResourceWorkCalendar: fetchCalendar,
        StockOrderType
      });
      await submit(new Date(time), addition);
      expect(fetchCalendar).toHaveBeenCalledWith({
        entityType: StockOrderType.ass,
        resourceId: 47
      });
      if (fails) {
        expect(updateTask).not.toHaveBeenCalled();
        expect(selectedTask.value).toEqual(selected);
        expect(saving.value).toBe(false);
        expect(showMessage).toHaveBeenCalledTimes(1);
        return;
      }
      expect(updateTask).toHaveBeenCalledTimes(1);
      // Проверяем календарь сотрудника и нормализацию начала на границе обеда.
      expect(updateTask.mock.calls[0][0]).toBe(558);
      expect(updateTask.mock.calls[0][1]).toEqual({
        startDate: new Date(expected)
      });
      expect(saving.value).toBe(false);
      expect(selectedTask.value).toEqual(ok ? null : selected);
      expect(reload.mock.calls).toEqual(ok ? [[47]] : []);
      expect(showMessage.mock.calls).toEqual(ok ? [] : [['', 'Отказ', 'e']]);
    }
  );
});
