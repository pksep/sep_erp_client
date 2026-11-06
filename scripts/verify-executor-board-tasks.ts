import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { effectScope, onScopeDispose, reactive } from 'vue';
import type { IExecutorBoardTasksState } from '../src/views/Production/ProductionTask/interface/executor-board-tasks';

/** Исполняет настоящий TS-модуль с явно заданным окружением без перехвата fetch. */
function load(
  path: string,
  imports: Record<string, unknown>
): Record<string, unknown> {
  const source = readFileSync(
    new URL(`../src/${path}`, import.meta.url),
    'utf8'
  ).replaceAll('import.meta.env', 'testEnvironment');
  const code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022
    }
  }).outputText;
  const module = { exports: {} };
  runInNewContext(code, {
    module,
    exports: module.exports,
    fetch,
    URLSearchParams,
    URL,
    TextEncoder,
    testEnvironment: {
      VITE_BOARD_SERVICE_URL:
        process.env.BOARD_SIM_URL || 'http://127.0.0.1:4907/board'
    },
    /** Подставляет только окружение сессии; API-клиент и HTTP остаются настоящими. */
    require: (name: string): unknown => {
      assert.ok(name in imports, `Unexpected import ${name}`);
      return imports[name];
    }
  });

  return module.exports;
}

const transport = load('utils/api/board-api.ts', {
  '@/utils/permissions/permission-policies': {
    PROJECTS_PERMISSIONS: { view: {} }
  },
  '@/utils/permissions/permission-request-guard': {
    guardPermissionRequest: (): null => null
  },
  '@/utils/permissions/board-request-action': {
    getBoardRequestAction: (): string => 'view'
  },
  '@/stores/auth': {
    useAuthStore: (): { _sessionRevision: number } => ({ _sessionRevision: 0 })
  },
  '@/utils/path': { default: 'http://localhost:5000' },
  '@/utils/development-services': { IS_BOARD_SERVICE_ENABLED: true }
});
const api = load('api/board.ts', { '@/utils/api/board-api': transport });
const composable = load(
  'views/Production/ProductionTask/extensions/use-executor-board-tasks.ts',
  {
    vue: { reactive, onScopeDispose },
    '@/api/board': api,
    '@/utils/development-services': { IS_BOARD_SERVICE_ENABLED: true }
  }
);
const create = composable.useExecutorBoardTasks as () => {
  state: IExecutorBoardTasksState;
  reload: (id: number) => Promise<void>;
};
const scope = effectScope();
const model = scope.run(create)!;

try {
  await model.reload(31);
  assert.equal(model.state.tasks.map(task => task.id).join(','), '101,102');
  assert.equal(model.state.loading, false);
  assert.equal(model.state.failed, false);

  await model.reload(500);
  assert.equal(model.state.failed, true);
  assert.equal(model.state.tasks.length, 0);

  await model.reload(31);
  assert.equal(model.state.failed, false);
  assert.equal(model.state.tasks.length, 2);

  const previousUser = model.reload(31);
  const nextUser = model.reload(32);
  await Promise.all([previousUser, nextUser]);
  assert.equal(model.state.tasks.map(task => task.id).join(','), '200');
  console.log(
    'PASS: real Board HTTP client, all pages, failure, retry, stale-user responses'
  );
} finally {
  scope.stop();
}
