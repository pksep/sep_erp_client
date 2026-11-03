import assert from 'node:assert/strict';
import { mock } from 'bun:test';
import { createPinia, setActivePinia } from 'pinia';
import { toRaw } from 'vue';
import {
  createCorrectColumnConfig,
  productionTaskByEquipmentTableConfig,
  productionTaskByOperationTableConfig,
  productionTaskByUserTableConfig,
  type ModelUserTableConfig,
  type UpdateUserTableConfigDtoType
} from '@pksep/zod-shared';

/** Управляет поздним ответом без таймеров и внешних запросов. */
function deferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason: Error) => void;
} {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((accept, fail) => {
    resolve = accept;
    reject = fail;
  });

  return { promise, resolve, reject };
}

const stored = new Map<string, string>();
const storage = {
  getItem: (key: string): string | null => stored.get(key) ?? null,
  setItem: (key: string, value: string): void => {
    stored.set(key, value);
  },
  removeItem: (key: string): void => {
    stored.delete(key);
  }
};

Object.defineProperty(globalThis, 'localStorage', { value: storage });
Object.defineProperty(globalThis, 'sessionStorage', { value: storage });
Object.defineProperty(globalThis, 'window', {
  value: { localStorage: storage, location: new URL('http://client.test/') }
});

const requests: Array<{
  userId: number;
  response: ReturnType<typeof deferred<ModelUserTableConfig>>;
}> = [];
const read = mock((userId: number): Promise<ModelUserTableConfig> => {
  const response = deferred<ModelUserTableConfig>();
  requests.push({ userId, response });

  return response.promise;
});
const write = mock(
  async (dto: UpdateUserTableConfigDtoType): Promise<boolean> => {
    // Параметры проверяются в сценарии; транспорт возвращает успешную запись.
    void dto;

    return true;
  }
);
const message = mock((): void => {});

mock.module('../src/api/users', () => ({
  default: (): object => ({
    fetchGetTableConfigByUserId: read,
    fetchSetTableConfig: write
  })
}));
mock.module('../src/utils/index.ts', () => ({ showMessage: message }));
mock.module('../src/utils/api/server-api', () => ({ default: {} }));
mock.module('../src/stores/permissions', () => ({
  usePermissionsStore: (): object => ({ clearPermissions: (): void => {} })
}));
mock.module('../src/stores/task-board-projects', () => ({
  useTaskBoardProjectsStore: (): object => ({
    resetSessionState: (): void => {}
  })
}));
mock.module('../src/stores/task-activity', () => ({
  useTaskActivityStore: (): object => ({ resetSessionState: (): void => {} })
}));
mock.module('../src/stores/task-board', () => ({
  useTaskBoardStore: (): object => ({ resetProjectState: (): void => {} })
}));

const { default: useTablesStore } = await import('../src/stores/tables');
const { useAuthStore } = await import('../src/stores/auth');

/** Формирует ответ в штатном формате, включая явное скрытие и порядок. */
function config(userId = 1, version = 1): ModelUserTableConfig {
  return {
    id: version,
    user_id: userId,
    metalworking: [],
    metalworking_deficit_by_assemble: [],
    online_board_production: [],
    online_board: [],
    assemble: [],
    production_task_by_user: [...productionTaskByUserTableConfig]
      .reverse()
      .map((item, position) => ({ ...item, position, isShow: false })),
    production_task_by_operation: [],
    production_task_by_equipment: []
  };
}

/** Использует настоящую смену сессии, которая очищает конфиг таблиц. */
function login(id: number): void {
  useAuthStore().updateAuth({ auth: { id, role: 'reader' } }, false, true);
}

let passed = 0;

/** Изолирует состояние, выполняет сценарий и фиксирует его результат. */
async function check(
  name: string,
  scenario: () => Promise<void>
): Promise<void> {
  stored.clear();
  setActivePinia(createPinia());
  requests.length = 0;
  read.mockClear();
  write.mockClear();
  message.mockClear();
  login(1);
  await scenario();
  passed += 1;
  console.log(`PASS ${name}`);
}

await check(
  'simultaneous reads share one GET and preserve columns',
  async (): Promise<void> => {
    const tables = useTablesStore();
    const first = tables.getConfigTables();
    const second = tables.getConfigTables();
    const loaded = config();
    assert.equal(read.mock.calls.length, 1);
    requests[0].response.resolve(loaded);
    await Promise.all([first, second]);
    assert.deepEqual(toRaw(tables.configTables), {
      ...loaded,
      production_task_by_user: createCorrectColumnConfig(
        loaded.production_task_by_user,
        productionTaskByUserTableConfig
      ),
      production_task_by_operation: createCorrectColumnConfig(
        [],
        productionTaskByOperationTableConfig
      ),
      production_task_by_equipment: createCorrectColumnConfig(
        [],
        productionTaskByEquipmentTableConfig
      )
    });
    await tables.getConfigTables();
    assert.equal(read.mock.calls.length, 1);
  }
);

await check('no auth does not request settings', async (): Promise<void> => {
  useAuthStore().unAuth();
  await useTablesStore().getConfigTables();
  assert.equal(read.mock.calls.length, 0);
  assert.equal(useTablesStore().configTables, null);
});

await check(
  'shared failure propagates and allows retry',
  async (): Promise<void> => {
    const tables = useTablesStore();
    const first = tables.getConfigTables();
    const second = tables.getConfigTables();
    const error = new Error('Read failed');
    const outcomes = Promise.allSettled([first, second]);
    requests[0].response.reject(error);
    assert.deepEqual(await outcomes, [
      { status: 'rejected', reason: error },
      { status: 'rejected', reason: error }
    ]);
    assert.equal(tables.configTables, null);
    const retry = tables.getConfigTables();
    assert.equal(read.mock.calls.length, 2);
    requests[1].response.resolve(config());
    await retry;
    assert.equal(tables.configTables?.user_id, 1);
  }
);

await check(
  'clear prevents applying an old response and starts a fresh GET',
  async (): Promise<void> => {
    const tables = useTablesStore();
    const old = tables.getConfigTables();
    tables.clearConfigTables();
    const fresh = tables.getConfigTables();
    requests[0].response.resolve(config(1, 1));
    await old;
    assert.equal(tables.configTables, null);
    const joined = tables.getConfigTables();
    assert.equal(read.mock.calls.length, 2);
    requests[1].response.resolve(config(1, 2));
    await Promise.all([fresh, joined]);
    assert.equal(tables.configTables?.id, 2);
  }
);

await check(
  'late old completion cannot replace new config',
  async (): Promise<void> => {
    const tables = useTablesStore();
    const old = tables.getConfigTables();
    tables.clearConfigTables();
    const fresh = tables.getConfigTables();
    requests[1].response.resolve(config(1, 2));
    await fresh;
    requests[0].response.resolve(config(1, 1));
    await old;
    assert.equal(tables.configTables?.id, 2);
    await tables.getConfigTables();
    assert.equal(read.mock.calls.length, 2);
  }
);

await check(
  'logout leaves config empty after a late response',
  async (): Promise<void> => {
    const tables = useTablesStore();
    const old = tables.getConfigTables();
    useAuthStore().unAuth();
    requests[0].response.resolve(config());
    await old;
    assert.equal(tables.configTables, null);
    await tables.getConfigTables();
    assert.equal(read.mock.calls.length, 1);
  }
);

await check(
  'A to B to A keeps requests isolated by session',
  async (): Promise<void> => {
    const tables = useTablesStore();
    const firstA = tables.getConfigTables();
    login(2);
    const b = tables.getConfigTables();
    login(1);
    const secondA = tables.getConfigTables();
    assert.deepEqual(
      requests.map(request => request.userId),
      [1, 2, 1]
    );
    requests[2].response.resolve(config(1, 3));
    await secondA;
    requests[1].response.resolve(config(2, 2));
    requests[0].response.resolve(config(1, 1));
    await Promise.all([firstA, b]);
    assert.equal(tables.configTables?.id, 3);
    assert.equal(tables.configTables?.user_id, 1);
  }
);

await check(
  'new session of the same user does not reuse old GET',
  async (): Promise<void> => {
    const tables = useTablesStore();
    const old = tables.getConfigTables();
    login(1);
    const fresh = tables.getConfigTables();
    assert.equal(read.mock.calls.length, 2);
    requests[0].response.resolve(config(1, 1));
    await old;
    assert.equal(tables.configTables, null);
    requests[1].response.resolve(config(1, 2));
    await fresh;
    assert.equal(tables.configTables?.id, 2);
  }
);

await check(
  'save forces a fresh GET while an earlier read is pending',
  async (): Promise<void> => {
    const tables = useTablesStore();
    const old = tables.getConfigTables();
    const columns = config().production_task_by_user;
    const saved = tables.setConfigTable('production_task_by_user', columns);
    await Promise.resolve();
    assert.equal(read.mock.calls.length, 2);
    assert.equal(tables.isSending, true);
    assert.deepEqual(write.mock.calls[0][0], {
      userId: 1,
      configKey: 'production_task_by_user',
      newConfigObject: columns
    });
    requests[1].response.resolve(config(1, 2));
    await saved;
    requests[0].response.resolve(config(1, 1));
    await old;
    assert.equal(tables.configTables?.id, 2);
    assert.equal(tables.isSending, false);
    assert.deepEqual(message.mock.calls, [['', 'Настройки сохранены', 's']]);
  }
);

await check(
  'old rejection cannot clear newer pending read',
  async (): Promise<void> => {
    const tables = useTablesStore();
    const old = tables.getConfigTables();
    const oldOutcome = Promise.allSettled([old]);
    tables.clearConfigTables();
    const fresh = tables.getConfigTables();
    requests[0].response.reject(new Error('Old read failed'));
    assert.equal((await oldOutcome)[0].status, 'rejected');
    const joined = tables.getConfigTables();
    assert.equal(read.mock.calls.length, 2);
    requests[1].response.resolve(config(1, 2));
    await Promise.all([fresh, joined]);
    assert.equal(tables.configTables?.id, 2);
  }
);

console.log(`Table config scenarios: ${passed} passed, 0 failed`);
