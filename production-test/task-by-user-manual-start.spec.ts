import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { resolve } from 'node:path';
import ts from 'typescript';
import { reactive, ref } from 'vue';
import { calculateEndDate, StockOrderType } from '@pksep/zod-shared';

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
    it.each([false, true])(
      'запрашивает автоматическую очередь только при её выборе: %s',
      async queueEnabled => {
        const state = reactive({ isOpen: false, queueEnabled: false });
        const load = vi.fn().mockResolvedValue(undefined);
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
          resourceQueue: { load }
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
          queueEnabled ? [[{ operationPositionId: 71, assignmentId: 82 }]] : []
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
