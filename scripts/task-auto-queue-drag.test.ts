import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { compile } from '@vue/compiler-dom';
import { renderToString } from '@vue/server-renderer';
import * as Vue from 'vue';
import ts from 'typescript';
import type {
  IExecutiveDisplayRow,
  IExecutiveAdditionalRow
} from '../src/components/ProductionTask/interface/executive-display-rows';
import type { ResourceQueueDrag } from '../src/api/interface/resource-queue-snapshot';
import type { ITaskQueueDragHarness } from './interface/task-auto-queue-drag';

const tableSource = readFileSync(
  'src/components/ProductionTask/ExecutiveContent.vue',
  'utf8'
);
const rowSource = readFileSync(
  'src/views/Production/ProductionTask/ExecutorBoardTaskRows.vue',
  'utf8'
);
const handleTemplate = rowSource.slice(
  rowSource.indexOf('<YTableTd'),
  rowSource.indexOf('</YTableTd>') + '</YTableTd>'.length
);
const handleCode = compile(handleTemplate, { mode: 'function' }).code;
const renderHandle: (
  context: Record<string, unknown>,
  cache: unknown[]
) => Vue.VNode = new Function('Vue', handleCode)({
  ...Vue,
  resolveComponent: (name: string): string => name
});

/** Исполняет настоящий шаблон первой ячейки с разными правами и режимами задачи. */
async function handleHtml(
  row: IExecutiveAdditionalRow,
  permission = true,
  busy = false
): Promise<string> {
  return renderToString(
    Vue.createSSRApp({
      render: (): Vue.VNode =>
        renderHandle(
          {
            row,
            props: { queueBusy: busy },
            permissionsStore: { canRequirement: (): boolean => permission },
            PROJECTS_PERMISSIONS: { update: 'update' },
            IconNameEnum: { move: 'move' }
          },
          []
        )
    })
  );
}

/** Извлекает реальные обработчики таблицы, подменяя только окружение компонента. */
function harness(
  rows: IExecutiveDisplayRow[],
  permission = true,
  busy = false
): ITaskQueueDragHarness {
  const script = tableSource
    .split('<script setup lang="ts">')[1]
    .split('</script>')[0];
  const ast = ts.createSourceFile(
    'table.ts',
    script,
    ts.ScriptTarget.Latest,
    true
  );
  const names = new Set([
    'canMoveQueueRow',
    'queueRowRef',
    'handleChangeOrder'
  ]);
  const declarations: string[] = [];

  for (const statement of ast.statements) {
    if (!ts.isVariableStatement(statement)) continue;

    for (const declaration of statement.declarationList.declarations) {
      if (names.has(declaration.name.getText(ast)))
        declarations.push(`const ${declaration.getText(ast)};`);
    }
  }

  const events: ITaskQueueDragHarness['events'] = [];
  const compiled = ts.transpileModule(declarations.join('\n'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022 }
  }).outputText;
  const handlers: Omit<ITaskQueueDragHarness, 'events'> = runInNewContext(
    `${compiled}\n({ canMoveQueueRow, handleChangeOrder });`,
    {
      props: { queueBusy: busy, resourceQueueEnabled: true },
      permissionsStore: { canRequirement: (): boolean => permission },
      PROJECTS_PERMISSIONS: { update: 'update' },
      WorkStartCalcType: { automatic: 'automatic' },
      canMoveQueuePosition: (): boolean => true,
      nearestDrop: Vue.ref(null),
      pendingDisplayRows: Vue.ref(null),
      previousDisplayRows: rows,
      displayRows: Vue.ref([...rows].reverse()),
      emit: (name: string, data: ResourceQueueDrag): void => {
        events.push({ name, data });
      }
    }
  );

  return { ...handlers, events };
}

/** Создаёт строку задачи с сохранением её отдельной идентичности в смешанной таблице. */
function taskRow(
  id: number,
  fields: Partial<IExecutiveAdditionalRow> = {}
): IExecutiveDisplayRow {
  return {
    kind: 'additional',
    key: `additional:${id}`,
    row: { id, canReadTask: true, canEditStartDate: true, ...fields }
  };
}

describe('task automatic queue drag', (): void => {
  it.each([
    {},
    { isAutomaticStartTime: true },
    { isAutomaticStartTime: true, isManualStartTime: true }
  ])(
    'shows an active handle and permits moving task mode %j',
    async (mode): Promise<void> => {
      const row = {
        id: 25,
        canEditStartDate: true,
        canReadTask: true,
        ...mode
      };
      const html = await handleHtml(row);

      expect(html).toContain('name="move"');
      expect(html).toContain('drag-handle_active');
      expect(harness([]).canMoveQueueRow(taskRow(25, mode))).toBe(true);
    }
  );

  it.each([
    { fields: { canReadTask: false }, permission: true },
    { fields: { canEditStartDate: false }, permission: true },
    { fields: {}, permission: false }
  ])(
    'keeps task permission restrictions %j',
    async ({ fields, permission }): Promise<void> => {
      const row = {
        id: 25,
        canEditStartDate: true,
        canReadTask: true,
        ...fields
      };

      expect(await handleHtml(row, permission)).not.toContain(
        'drag-handle_active'
      );
      expect(harness([], permission).canMoveQueueRow(taskRow(25, fields))).toBe(
        false
      );
    }
  );

  it('sends one queue move for a nonautomatic task and marks a nonautomatic neighbour as relative', (): void => {
    const source = taskRow(25);
    const target = taskRow(26);
    const test = harness([source, target]);
    test.handleChangeOrder({
      moved: { oldIndex: 0, newIndex: 1, element: source }
    });

    expect(test.events).toEqual([
      {
        name: 'resource-queue-move',
        data: {
          source: { taskId: 25, assignmentId: null },
          target: { taskId: 26, assignmentId: null },
          relativeTarget: true,
          placement: 'after',
          order: [
            { taskId: 26, assignmentId: null },
            { taskId: 25, assignmentId: null }
          ]
        }
      }
    ]);
  });

  it('keeps the existing automatic target and blocks duplicate moves while saving', async (): Promise<void> => {
    const source = taskRow(25);
    const target = taskRow(26, { isAutomaticStartTime: true });
    const test = harness([source, target]);
    test.handleChangeOrder({
      moved: { oldIndex: 0, newIndex: 1, element: source }
    });
    expect(test.events[0].data.relativeTarget).toBeFalsy();

    const busy = harness([source, target], true, true);
    busy.handleChangeOrder({
      moved: { oldIndex: 0, newIndex: 1, element: source }
    });
    expect(busy.events).toEqual([]);
    expect(
      await handleHtml({ id: 25, canEditStartDate: true }, true, true)
    ).not.toContain('drag-handle_active');
  });
});
