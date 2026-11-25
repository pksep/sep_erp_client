import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { ref } from 'vue';
import { tablesEnumConfig } from '@pksep/zod-shared';
import type { IExecutorTaskOpenHarness } from './interface/executor-board-task-preview';

const pageSource = readFileSync(
  'src/views/Production/ProductionTask/TaskByUser.vue',
  'utf8'
);
const rowSource = readFileSync(
  'src/views/Production/ProductionTask/ExecutorBoardTaskRows.vue',
  'utf8'
);
const previewSource = readFileSync(
  'src/views/Production/ProductionTask/ExecutorBoardTaskPreview.vue',
  'utf8'
);
const modalSource = readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8');

/** Исполняет действительный обработчик страницы с проверяемыми границами сети и навигации. */
function openHarness(
  member: boolean,
  projectView = true
): IExecutorTaskOpenHarness {
  const ast = ts.createSourceFile(
    'TaskByUser.ts',
    pageSource.split('<script setup lang="ts">')[1].split('</script>')[0],
    ts.ScriptTarget.Latest,
    true
  );
  let expression = '';
  ast.forEachChild(node => {
    if (!ts.isVariableStatement(node)) return;
    for (const declaration of node.declarationList.declarations) {
      if (declaration.name.getText(ast) === 'openBoardTask')
        expression = declaration.initializer!.getText(ast);
    }
  });
  const preview = ref<number | null>(null);
  const requests: number[] = [];
  const navigation: object[] = [];
  const compiled = ts.transpileModule(`const open = ${expression};`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 }
  }).outputText;
  const open = runInNewContext(`${compiled}\nopen`, {
    readOnlyBoardTaskId: preview,
    permissionsStore: { canRequirement: (): boolean => projectView },
    PROJECTS_PERMISSIONS: { view: 'project-view' },
    boardTasks: {
      reload: async (id: number): Promise<void> => {
        requests.push(id);
      }
    },
    props: { userId: '71' },
    route: { query: { existing: 'filter' } },
    router: {
      push: async (target: object): Promise<void> => {
        navigation.push(target);
      }
    }
  }) as IExecutorTaskOpenHarness['open'];

  return {
    open: (row): Promise<void> => open({ ...row, canReadTask: member }),
    preview,
    requests,
    navigation
  };
}

describe('Executor task description preview', () => {
  it('reuses the standard task modal with explicit read-only data rather than a separate layout', (): void => {
    expect(previewSource).toContain('<ModalTask');
    expect(previewSource).toContain('read-only');
    expect(previewSource).toContain(':read-only-context="location"');
    expect(previewSource).not.toContain('<TaskDetailLayout');
    expect(previewSource).not.toContain('Только просмотр');
  });

  it('makes saving and catalog loading inert at the actual modal entry points', async (): Promise<void> => {
    const ast = ts.createSourceFile(
      'ModalTask.ts',
      modalSource.split('<script setup lang="ts">')[1].split('</script>')[0],
      ts.ScriptTarget.Latest,
      true
    );
    const expressions = new Map<string, string>();
    ast.forEachChild(node => {
      if (!ts.isVariableStatement(node)) return;
      for (const declaration of node.declarationList.declarations) {
        if (declaration.initializer)
          expressions.set(
            declaration.name.getText(ast),
            declaration.initializer.getText(ast)
          );
      }
    });
    for (const name of [
      'getPendingTaskPatch',
      'flushChanges',
      'scheduleTaskAutosave',
      'handleSave',
      'uploadTaskContentFile'
    ]) {
      const code = ts.transpileModule(
        `const action = ${expressions.get(name)}; action;`,
        { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
      ).outputText;
      // Любое обращение к store/API вне раннего read-only выхода упадёт в этом окружении.
      const action = runInNewContext(code, {
        props: { readOnly: true }
      }) as () => unknown;
      if (name === 'uploadTaskContentFile') {
        await expect(action()).rejects.toThrow('только для просмотра');
      } else {
        const result = await action();
        if (name === 'getPendingTaskPatch') expect(result).toEqual({});
        if (name === 'flushChanges') expect(result).toBe(true);
      }
    }
  });
  it('opens a nonmember task in read-only mode without requesting its project or navigating', async (): Promise<void> => {
    const test = openHarness(false);
    await test.open({ id: 15, projectId: 3, timeNormMinutes: 60, cells: {} });
    expect(test.preview.value).toBe(15);
    expect(test.requests).toEqual([71]);
    expect(test.navigation).toEqual([]);
  });

  it('retains the standard modal route and existing query for project members', async (): Promise<void> => {
    const test = openHarness(true);
    await test.open({ id: 15, projectId: 3, timeNormMinutes: 60, cells: {} });
    expect(test.preview.value).toBeNull();
    expect(test.requests).toEqual([]);
    expect(test.navigation).toEqual([
      { query: { existing: 'filter', taskProject: '3', task: '15' } }
    ]);
  });

  it('keeps planning readers without ERP project access in read-only mode', async (): Promise<void> => {
    const test = openHarness(true, false);
    await test.open({ id: 15, projectId: 3, timeNormMinutes: 60, cells: {} });
    expect(test.preview.value).toBe(15);
    expect(test.navigation).toEqual([]);
  });

  it('keeps nonmember task names clickable while disabling their visible calendar', () => {
    const name = rowSource.slice(
      rowSource.indexOf('<TableNameCell'),
      rowSource.indexOf('</TableNameCell>')
    );
    expect(name).toContain('v-if="row.projectId"');
    expect(name).toContain("emit('openTask', row)");
    expect(name).not.toContain('canReadTask');
    expect(rowSource).toContain(':disabled="row.canReadTask === false"');
    expect(rowSource).not.toContain('v-if="row.canReadTask !== false"');
    expect(tablesEnumConfig.name).toBeDefined();
  });
});
