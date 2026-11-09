import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import * as Vue from 'vue';
import { renderToString } from '@vue/server-renderer';
import type { IExecutorBoardTasksModel } from '../src/views/Production/ProductionTask/interface/executor-board-tasks';
import type {
  IExecutorRefreshHarness,
  IExecutorRefreshReply
} from './interface/executor-board-task-refresh';

const source = readFileSync(
  new URL(
    '../src/views/Production/ProductionTask/extensions/use-executor-board-tasks.ts',
    import.meta.url
  ),
  'utf8'
);
const page = readFileSync(
  new URL(
    '../src/views/Production/ProductionTask/TaskByUser.vue',
    import.meta.url
  ),
  'utf8'
);
// Рендерим настоящий блок страницы, чтобы проверять сдвигающий таблицу элемент.
const statusTemplate = page.match(
  /<div\s+v-if="[^"]+"\s+data-testid="TaskByUser-BoardTasksLoading"\s*>[\s\S]*?<\/div>/
)![0];
const renderStatus = Vue.compile(statusTemplate, { prefixIdentifiers: true });
const emptyPage = { items: [], hasMore: false, offset: 0 };

/** Исполняет настоящий composable с управляемыми ответами и настоящим Vue lifecycle. */
function harness(): IExecutorRefreshHarness {
  const replies: IExecutorRefreshHarness['replies'] = [];
  const imports: Record<string, unknown> = {
    vue: Vue,
    '@/api/board': {
      default: (): object => ({
        fetchExecutorTasks: (): Promise<IExecutorRefreshReply> =>
          new Promise(resolve => replies.push(resolve))
      })
    },
    '@/api/detal': { default: (): object => ({}) },
    '@/api/cbed': { default: (): object => ({}) },
    '@/api/product': { default: (): object => ({}) },
    '@/stores/task-board': {
      useTaskBoardStore: (): object => Vue.reactive({ tasks: [], columns: [] })
    },
    '@/utils/development-services': { IS_BOARD_SERVICE_ENABLED: true }
  };
  const module = {
    exports: {} as { useExecutorBoardTasks: () => IExecutorBoardTasksModel }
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
    document: Object.assign(new EventTarget(), { hidden: false }),
    window: new EventTarget(),
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    require: (name: string): unknown => {
      if (!(name in imports)) throw new Error(`Unexpected dependency: ${name}`);

      return imports[name];
    }
  });
  const scope = Vue.effectScope();
  const model = scope.run(module.exports.useExecutorBoardTasks)!;

  return { model, replies, scope };
}

/** Возвращает HTML индикатора из настоящего шаблона страницы. */
async function status(model: IExecutorBoardTasksModel): Promise<string> {
  const component = Vue.defineComponent({
    setup: (): { boardTasks: IExecutorBoardTasksModel } => ({
      boardTasks: model
    }),
    render: renderStatus
  });

  return renderToString(Vue.h(component));
}

describe('Executor tasks loading layout', () => {
  it('preserves cross-project planning rows and their separate card access flag on reload', async (): Promise<void> => {
    const { model, replies, scope } = harness();
    try {
      const loading = model.reload(47);
      replies.shift()!({
        ok: true,
        data: {
          items: [
            {
              projectId: 30,
              projectPrefix: 'REP',
              columnStatus: 'in_progress',
              canReadTask: false,
              task: {
                id: 15,
                title: 'Ремонт',
                timeNormMinutes: 60,
                assignees: []
              }
            }
          ],
          offset: 1,
          hasMore: false
        }
      });
      await loading;
      expect(model.state.tasks).toHaveLength(1);
      expect(model.state.tasks[0]).toMatchObject({
        id: 15,
        projectId: 30,
        canReadTask: false,
        timeNormMinutes: 60
      });
      expect(model.state.failed).toBe(false);
    } finally {
      scope.stop();
    }
  });
  it('shows the initial indicator but keeps background refreshes out of document flow even for an empty list', async (): Promise<void> => {
    const { model, replies, scope } = harness();

    try {
      const initial = model.reload(47);
      expect(await status(model)).toContain('TaskByUser-BoardTasksLoading');
      replies.shift()!({ ok: true, data: emptyPage });
      await initial;

      const refresh = model.reload(47);
      expect(model.state.loading).toBe(true);
      expect(await status(model)).not.toContain('TaskByUser-BoardTasksLoading');
      replies.shift()!({ ok: false });
      await refresh;

      const retry = model.reload(47);
      expect(await status(model)).not.toContain('TaskByUser-BoardTasksLoading');
      replies.shift()!({ ok: true, data: emptyPage });
      await retry;

      const nextUser = model.reload(48);
      expect(await status(model)).toContain('TaskByUser-BoardTasksLoading');
      replies.shift()!({ ok: true, data: emptyPage });
      await nextUser;
    } finally {
      scope.stop();
    }
  });

  it('ignores a stale response when the executor changes during the first request', async (): Promise<void> => {
    const { model, replies, scope } = harness();

    try {
      const previousUser = model.reload(47);
      const nextUser = model.reload(48);
      replies.shift()!({ ok: true, data: emptyPage });
      await previousUser;
      expect(await status(model)).toContain('TaskByUser-BoardTasksLoading');
      replies.shift()!({ ok: true, data: emptyPage });
      await nextUser;
      expect(await status(model)).not.toContain('TaskByUser-BoardTasksLoading');
    } finally {
      scope.stop();
    }
  });
});
