import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const source = readFileSync(
  new URL(
    '../src/components/ProductionTask/Workload/extension/use-workload-task-creation.ts',
    import.meta.url
  ),
  'utf8'
);
const ast = ts.createSourceFile(
  'use-workload-task-creation.ts',
  source,
  ts.ScriptTarget.Latest,
  true
);
const factory = ast.statements.find(ts.isFunctionDeclaration)!;
const statement = factory.body!.statements.find(
  node =>
    ts.isVariableStatement(node) &&
    node.declarationList.declarations.some(
      declaration => declaration.name.getText(ast) === 'createTask'
    )
)!;

describe('Task creation from executor workload', () => {
  it('passes the full minute norm and responsibles to the canonical store and refreshes workload', async (): Promise<void> => {
    const calls: Array<{ columnId: number; payload: Record<string, unknown> }> =
      [];
    let refreshes = 0;
    const context = {
      permissionsStore: { canRequirement: (): boolean => true },
      PROJECTS_PERMISSIONS: { create: {} },
      isTaskSaving: { value: false },
      taskExecuterId: { value: 71 },
      isTaskModalOpen: { value: true },
      taskBoardStore: {
        createTask: async (
          columnId: number,
          payload: Record<string, unknown>
        ): Promise<{ ok: boolean }> => {
          calls.push({ columnId, payload });
          return { ok: true };
        }
      },
      showError: (message: string): never => {
        throw new Error(message);
      },
      rememberWorkloadTaskLocation: (): void => {},
      nextTick: async (): Promise<void> => {},
      deleteTaskDraft: async (): Promise<void> => {},
      showSuccess: (): void => {},
      refreshWorkload: async (): Promise<void> => {
        refreshes++;
      },
      invokeTaskCreation: async (
        _payload: Record<string, unknown>
      ): Promise<void> => {}
    };
    const compiled = ts.transpileModule(
      `${statement.getText(ast)}\nglobalThis.invokeTaskCreation = createTask;`,
      { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
    );
    runInNewContext(compiled.outputText, context);
    await context.invokeTaskCreation({
      location: { projectId: 1, boardId: 2, columnId: 3 },
      title: 'Ремонт',
      assigneeIds: ['4'],
      responsibleIds: ['5'],
      timeNormMinutes: 60
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({
      columnId: 3,
      payload: {
        title: 'Ремонт',
        assigneeIds: ['4'],
        responsibleIds: ['5'],
        timeNormMinutes: 60
      }
    });
    expect(refreshes).toBe(1);
    expect(context.isTaskSaving.value).toBe(false);
  });
});
