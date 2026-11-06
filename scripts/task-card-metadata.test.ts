import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from '@vue/compiler-sfc';
import { computed, ref, type ComputedRef } from 'vue';
import ts from 'typescript';
import type {
  ITaskBoardTask,
  ITaskBoardColumn
} from '../src/stores/task-board';
import type { ITaskCardSubtaskCounter } from '../src/views/TaskBoard/interface/task-card';
import type { ITaskCountSnapshotHarness } from './interface/task-card-metadata';

describe('board card subtask metadata', () => {
  it('takes comment totals from tasks and preserves them through WebSocket snapshots without a count', (): void => {
    const source = readFileSync('src/stores/task-board.ts', 'utf8');
    const ast = ts.createSourceFile(
      'task-board.ts',
      source,
      ts.ScriptTarget.Latest,
      true
    );
    const declarations = ast.statements
      .filter(
        node =>
          ts.isFunctionDeclaration(node) &&
          ['mapTask', 'cloneTask', 'mergeTaskSnapshot'].includes(
            node.name?.text ?? ''
          )
      )
      .map(node => node.getText(ast))
      .join('\n');
    const harness = runInNewContext(
      ts.transpileModule(`${declarations}\n({ mapTask, mergeTaskSnapshot });`, {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }).outputText,
      {
        normalizeTaskEntity: (): null => null,
        pendingTaskFields: new Map()
      }
    ) as ITaskCountSnapshotHarness;

    const task = harness.mapTask({ id: 7, commentsCount: 12 });
    expect(task.commentsCount).toBe(12);
    harness.mergeTaskSnapshot(
      task,
      harness.mapTask({ id: 7, title: 'Изменено через WS' })
    );
    expect(task.commentsCount).toBe(12);
    harness.mergeTaskSnapshot(
      task,
      harness.mapTask({ id: 7, commentsCount: 0 })
    );
    expect(task.commentsCount).toBe(0);
  });

  it('counts hidden children across columns and reacts to moves and completion status', (): void => {
    const source = readFileSync('src/views/TaskBoard/ProjectPage.vue', 'utf8');
    const script = parse(source).descriptor.scriptSetup!.content;
    const ast = ts.createSourceFile(
      'ProjectPage.ts',
      script,
      ts.ScriptTarget.Latest,
      true
    );
    const declaration = ast.statements.find(
      node =>
        ts.isVariableStatement(node) &&
        node.declarationList.declarations.some(
          item => item.name.getText(ast) === 'subtaskCounters'
        )
    );
    expect(declaration).toBeDefined();

    // Все дочерние сущности загружены с родителем, независимо от видимых карточек.
    const tasks = ref<
      Pick<ITaskBoardTask, 'id' | 'parentTaskId' | 'columnId'>[]
    >([
      { id: 1, parentTaskId: null, columnId: 10 },
      { id: 2, parentTaskId: 1, columnId: 10 },
      { id: 3, parentTaskId: 1, columnId: 20 },
      { id: 4, parentTaskId: 1, columnId: null },
      { id: 5, parentTaskId: null, columnId: 10 },
      { id: 6, parentTaskId: 5, columnId: 10 }
    ]);
    const boardColumns = ref<Pick<ITaskBoardColumn, 'id' | 'status'>[]>([
      { id: 10, status: 'in_progress' },
      { id: 20, status: 'completed' }
    ]);
    const counters = runInNewContext(
      ts.transpileModule(`${declaration!.getText(ast)}\nsubtaskCounters;`, {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }).outputText,
      { computed, tasks, boardColumns }
    ) as ComputedRef<Record<number, ITaskCardSubtaskCounter>>;

    expect(counters.value[1]).toEqual({ total: 3, completed: 1 });
    expect(counters.value[5]).toEqual({ total: 1, completed: 0 });
    expect(counters.value[2]).toBeUndefined();

    tasks.value[1].columnId = 20;
    expect(counters.value[1]).toEqual({ total: 3, completed: 2 });
    boardColumns.value[1].status = 'archived';
    expect(counters.value[1]).toEqual({ total: 3, completed: 0 });
    tasks.value = tasks.value.filter(task => task.id !== 4);
    expect(counters.value[1]).toEqual({ total: 2, completed: 0 });
  });
});
