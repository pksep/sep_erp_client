import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mock } from 'bun:test';
import { createPinia, defineStore, setActivePinia } from 'pinia';
import { HttpError, UnauthorizedError } from '@pksep/reqi';
import type { IUserPermissionsResponse } from '../src/stores/interfaces/permissions/interface';

// Весь сценарий работает в отдельном процессе с памятью вместо браузерного storage.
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
  value: {
    localStorage: storage,
    location: Object.assign(
      new URL('http://isolated-client.invalid/projects'),
      {
        replace: mock((): void => {})
      }
    )
  }
});

const erpResponses: Record<string, unknown> = {};
let refreshRequests = 0;
let permissionRequests = 0;
let forbiddenMessages = 0;

mock.module('../src/utils/api/server-api', () => ({
  default: {
    get: async (path: string): Promise<unknown> => {
      if (path === '/authorization/me') permissionRequests++;

      return erpResponses[path];
    },
    post: async (path: string): Promise<unknown> => {
      if (path === '/auth/refresh') refreshRequests++;

      const response = erpResponses[path];

      return typeof response === 'function' ? response() : response;
    }
  }
}));

mock.module('../src/stores/tables', () => ({
  default: defineStore('isolated_account_tables', {
    actions: {
      clearConfigTables(): void {},
      async getConfigTables(): Promise<void> {}
    }
  })
}));

mock.module('../src/utils/api/forbidden-interceptor', () => ({
  showForbiddenNotification: (): void => {
    forbiddenMessages++;
  }
}));

const { useAuthStore } = await import('../src/stores/auth');
const { useNotificationsStore } = await import('../src/stores/notifications');
const { SHOW_MESSAGE_STORAGE_KEY } = await import(
  '../src/utils/constants/show-message'
);
const { usePermissionsStore } = await import('../src/stores/permissions');
const { useTaskBoardProjectsStore } = await import(
  '../src/stores/task-board-projects'
);
const { useTaskBoardStore } = await import('../src/stores/task-board');
const { default: boardApi } = await import('../src/utils/api/board-api');

/** Создаёт управляемый поздний ответ без таймеров и внешних запросов. */
function deferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason: Error) => void;
} {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

/** Возвращает отдельные права аккаунта, сохраняя стандартный контракт ERP. */
function permissionsFor(id: number): IUserPermissionsResponse {
  return {
    roleId: id,
    permissionsVersion: id,
    permissions: [
      { permission_id: 1, resource_code: 'general.projects', action: 'view' },
      { permission_id: 2, resource_code: 'general.projects', action: 'update' },
      { permission_id: 3, resource_code: `account.${id}`, action: 'view' }
    ]
  };
}

/** Подготавливает стандартный ответ проекта без ссылок на рабочие данные. */
function project(id: number): Record<string, unknown> {
  return {
    id,
    title: `Only ${id}`,
    prefix: 'QA',
    createdById: id,
    members: [],
    createdAt: '2026-10-01',
    tags: []
  };
}

let fetchResponse: () => Promise<Response> = async (): Promise<Response> =>
  Response.json([]);

globalThis.fetch = (async (): Promise<Response> =>
  fetchResponse()) as typeof fetch;

/** Начинает чистый тест и выполняет штатный вход под первым аккаунтом. */
async function reset(): Promise<void> {
  stored.clear();
  setActivePinia(createPinia());
  erpResponses['/auth/login'] = { id: 1, role: 'reader', token: 'isolated-A' };
  erpResponses['/authorization/me'] = permissionsFor(1);
  fetchResponse = async (): Promise<Response> => Response.json([project(1)]);
  await useAuthStore().loginAuth({
    tabel: 'isolated',
    password: 'not-a-real-password'
  });
  permissionRequests = 0;
  forbiddenMessages = 0;
}

/** Меняет аккаунт через тот же вход, которым пользуется интерфейс. */
async function login(id: number): Promise<void> {
  erpResponses['/auth/login'] = { id, role: 'reader', token: `isolated-${id}` };
  erpResponses['/authorization/me'] = permissionsFor(id);
  await useAuthStore().loginAuth({
    tabel: 'isolated',
    password: 'not-a-real-password'
  });
}

let passed = 0;

/** Выполняет независимый сценарий и сообщает только результат без токенов. */
async function check(
  name: string,
  scenario: () => Promise<void>
): Promise<void> {
  await reset();
  await scenario();
  passed += 1;
  console.log(`PASS ${name}`);
}

await check(
  'A → B → A loads projects and permissions for each account',
  async (): Promise<void> => {
    const projects = useTaskBoardProjectsStore();
    const permissions = usePermissionsStore();
    await projects.fetchProjects();
    assert.deepEqual(
      projects.projects.map(item => item.id),
      [1]
    );

    for (const id of [2, 1]) {
      await login(id);
      assert.equal(projects.projects.length, 0);
      assert.equal(permissions.can(`account.${id}`, 'view'), true);
      assert.equal(
        permissions.can(`account.${id === 1 ? 2 : 1}`, 'view'),
        false
      );
      fetchResponse = async (): Promise<Response> =>
        Response.json([project(id)]);
      await projects.fetchProjects();
      assert.deepEqual(
        projects.projects.map(item => item.id),
        [id]
      );
    }
  }
);

await check(
  'projects and users wait for one role response during sign-in',
  async (): Promise<void> => {
    const pending = deferred<IUserPermissionsResponse>();
    erpResponses['/authorization/me'] = pending.promise;
    const permissions = usePermissionsStore();
    permissions.clearPermissions();
    const signIn = permissions.loadPermissions(true);
    const navigation = permissions.loadPermissions();
    let reads = 0;
    fetchResponse = async (): Promise<Response> => {
      reads++;
      return Response.json([]);
    };
    const projects = useTaskBoardProjectsStore();
    const initialData = Promise.all([
      projects.fetchProjects(),
      projects.loadUsers()
    ]);
    assert.equal(permissionRequests, 1);
    assert.equal(reads, 0);
    pending.resolve(permissionsFor(1));
    await Promise.all([signIn, navigation]);
    assert.ok((await initialData).every(result => result.ok));
    assert.equal(reads, 2);
    assert.equal(forbiddenMessages, 0);
  }
);

await check(
  'a new unrelated resource does not grant project access',
  async (): Promise<void> => {
    usePermissionsStore().clearPermissions();
    const role = permissionsFor(1);
    role.permissions = [
      {
        permission_id: 8,
        resource_code: 'general.projects-extra',
        action: 'view'
      }
    ];
    erpResponses['/authorization/me'] = role;
    fetchResponse = (): never =>
      assert.fail('denied board request reached the server');
    assert.equal((await boardApi.get('/projects')).status, 403);
    assert.equal(usePermissionsStore().isLoaded, true);
    assert.equal(forbiddenMessages, 1);
  }
);

await check(
  'a role edit during loading requests the updated permissions',
  async (): Promise<void> => {
    const permissions = usePermissionsStore();
    const pending = deferred<IUserPermissionsResponse>();
    erpResponses['/authorization/me'] = pending.promise;
    permissions.clearPermissions();
    const initial = permissions.loadPermissions();
    const afterEdit = permissions.loadPermissions(true);
    erpResponses['/authorization/me'] = {
      ...permissionsFor(1),
      permissions: []
    };
    pending.resolve(permissionsFor(1));
    await Promise.all([initial, afterEdit]);
    assert.equal(permissionRequests, 2);
    assert.equal(permissions.can('general.projects', 'view'), false);
  }
);

await check(
  'an invalid permission response can be retried without signing in again',
  async (): Promise<void> => {
    usePermissionsStore().clearPermissions();
    erpResponses['/authorization/me'] = { ...permissionsFor(1), roleId: null };
    assert.equal((await boardApi.get('/projects')).status, 503);
    assert.equal(forbiddenMessages, 0);
    erpResponses['/authorization/me'] = permissionsFor(1);
    assert.equal((await boardApi.get('/projects')).status, 200);
    assert.equal(permissionRequests, 2);
  }
);

await check(
  'an action waiting for permissions cannot run as the next account',
  async (): Promise<void> => {
    usePermissionsStore().clearPermissions();
    const pending = deferred<IUserPermissionsResponse>();
    erpResponses['/authorization/me'] = pending.promise;
    let writes = 0;
    fetchResponse = async (): Promise<Response> => {
      writes++;
      return Response.json({});
    };
    const action = boardApi.put('/tasks/1', { title: 'old account' });
    await login(2);
    pending.resolve(permissionsFor(1));
    assert.equal((await action).status, 0);
    assert.equal(writes, 0);
    assert.equal(forbiddenMessages, 0);
  }
);

await check(
  'switch clears board state and project user options',
  async (): Promise<void> => {
    const board = useTaskBoardStore();
    const projects = useTaskBoardProjectsStore();
    board.currentProjectId = 1;
    board.selectedBoardId = 1;
    board.projectPrefix = 'A';
    board.columns = [{ id: 1, boardId: 1, title: 'A', color: '', order: 0 }];
    fetchResponse = async (): Promise<Response> =>
      Response.json([{ id: 1, login: 'A' }]);
    await projects.loadUsers();
    await login(2);

    assert.equal(board.currentProjectId, null);
    assert.equal(board.selectedBoardId, null);
    assert.equal(board.columns.length, 0);
    assert.equal(board.tasks.length, 0);
    assert.equal(board.projectPrefix, '');
    assert.equal(projects.usersOptions.length, 0);
  }
);

await check(
  'logout clears projects and fails closed on permissions',
  async (): Promise<void> => {
    await useTaskBoardProjectsStore().fetchProjects();
    await useAuthStore().logout();

    assert.equal(useAuthStore().getAuth, null);
    assert.equal(storage.getItem('auth'), null);
    assert.equal(useTaskBoardProjectsStore().projects.length, 0);
    assert.equal(usePermissionsStore().isLoaded, false);
    assert.equal(usePermissionsStore().can('general.projects', 'view'), false);
  }
);

await check(
  'late permissions cannot replace current account permissions',
  async (): Promise<void> => {
    const pending = deferred<IUserPermissionsResponse>();
    erpResponses['/authorization/me'] = pending.promise;
    const oldRequest = usePermissionsStore().loadPermissions(true);
    await login(2);
    pending.resolve(permissionsFor(1));
    await oldRequest;

    assert.equal(usePermissionsStore().can('account.1', 'view'), false);
    assert.equal(usePermissionsStore().can('account.2', 'view'), true);
  }
);

await check(
  'late permissions cannot reload after logout',
  async (): Promise<void> => {
    const pending = deferred<IUserPermissionsResponse>();
    erpResponses['/authorization/me'] = pending.promise;
    const oldRequest = usePermissionsStore().loadPermissions(true);
    useAuthStore().unAuth();
    pending.resolve(permissionsFor(1));
    await oldRequest;

    assert.equal(usePermissionsStore().isLoaded, false);
    assert.equal(usePermissionsStore().can('account.1', 'view'), false);
  }
);

await check(
  'late projects cannot replace new account list',
  async (): Promise<void> => {
    const pending = deferred<Response>();
    fetchResponse = (): Promise<Response> => pending.promise;
    const oldRequest = useTaskBoardProjectsStore().fetchProjects();
    await login(2);
    fetchResponse = async (): Promise<Response> => Response.json([project(2)]);
    await useTaskBoardProjectsStore().fetchProjects();
    pending.resolve(Response.json([project(1)]));
    assert.equal((await oldRequest).ok, false);
    assert.deepEqual(
      useTaskBoardProjectsStore().projects.map(item => item.id),
      [2]
    );
  }
);

await check(
  'A → B → A cannot revive first session response',
  async (): Promise<void> => {
    const pending = deferred<Response>();
    fetchResponse = (): Promise<Response> => pending.promise;
    const oldRequest = useTaskBoardProjectsStore().fetchProjects();
    await login(2);
    await login(1);
    pending.resolve(Response.json([project(99)]));

    assert.equal((await oldRequest).ok, false);
    assert.equal(useTaskBoardProjectsStore().projects.length, 0);
  }
);

await check(
  'late reorder failure cannot restore old project snapshots',
  async (): Promise<void> => {
    fetchResponse = async (): Promise<Response> =>
      Response.json([project(1), project(3)]);
    const projects = useTaskBoardProjectsStore();
    await projects.fetchProjects();
    const pending = deferred<Response>();
    fetchResponse = (): Promise<Response> => pending.promise;
    const reorder = projects.reorderProjects(1, 3);
    await login(2);
    fetchResponse = async (): Promise<Response> => Response.json([project(2)]);
    await projects.fetchProjects();
    pending.resolve(Response.json({ message: 'failure' }, { status: 500 }));
    await reorder;

    assert.deepEqual(
      projects.projects.map(item => item.id),
      [2]
    );
  }
);

await check(
  'transport discards response if session changes during JSON parsing',
  async (): Promise<void> => {
    const payload = deferred<unknown>();
    const reading = deferred<void>();
    const response = Response.json([]);
    response.json = (): Promise<unknown> => {
      reading.resolve();
      return payload.promise;
    };
    fetchResponse = async (): Promise<Response> => response;
    const request = boardApi.get('/projects');
    await reading.promise;
    await login(2);
    payload.resolve([project(1)]);

    assert.equal((await request).ok, false);
  }
);

await check(
  'partial profile updates keep current token, permissions and projects',
  async (): Promise<void> => {
    const auth = useAuthStore();
    const revision = auth._sessionRevision;
    await useTaskBoardProjectsStore().fetchProjects();
    auth.updateAuth({ auth: { id: 1, role: 'reader', login: 'updated' } });

    assert.equal(auth.getAuth.token, 'isolated-A');
    assert.equal(auth._sessionRevision, revision);
    assert.equal(usePermissionsStore().can('account.1', 'view'), true);
    assert.deepEqual(
      useTaskBoardProjectsStore().projects.map(item => item.id),
      [1]
    );
  }
);

await check(
  'identity change cannot inherit token or late profile refresh',
  async (): Promise<void> => {
    const pending = deferred<unknown>();
    erpResponses['/auth/refresh'] = pending.promise;
    const refresh = useAuthStore().refreshAuth();
    useAuthStore().updateAuth({ auth: { id: 2, role: 'reader' } });
    assert.equal(useAuthStore().getAuth.token, null);
    pending.resolve({ id: 1, role: 'reader', token: 'old-refreshed' });
    await refresh;

    assert.equal(useAuthStore().getAuth.id, 2);
    assert.equal(useAuthStore().getAuth.token, null);
  }
);

await check(
  'live stores and socket retain native account-change invalidation',
  async (): Promise<void> => {
    for (const [file, store] of [
      ['auth', 'useAuthStore'],
      ['permissions', 'usePermissionsStore'],
      ['task-board-projects', 'useTaskBoardProjectsStore']
    ]) {
      assert.match(
        readFileSync(
          new URL(`../src/stores/${file}.ts`, import.meta.url),
          'utf8'
        ),
        new RegExp(`acceptHMRUpdate\\(${store}, import\\.meta\\.hot\\)`)
      );
    }
    const socket = readFileSync(
      new URL(
        '../src/views/TaskBoard/composables/useBoardSocket.ts',
        import.meta.url
      ),
      'utf8'
    );
    assert.match(
      socket,
      /watch\([\s\S]*authStore\._sessionRevision,[\s\S]*disconnect,[\s\S]*flush: 'sync'/
    );
  }
);

await check(
  'current-device logout clears visible and reload-persisted notifications',
  async (): Promise<void> => {
    const notifications = useNotificationsStore();
    notifications.addUserActionNotified({
      id: 'old-session-error',
      type: 'e',
      title: 'Ошибка',
      message: 'Не удалось связаться с сервером',
      persistent: true
    });
    storage.setItem(
      SHOW_MESSAGE_STORAGE_KEY,
      JSON.stringify({
        id: 'old-session-error',
        type: 'e',
        title: 'Ошибка',
        message: 'Не удалось связаться с сервером',
        expiresAt: Date.now() + 30000
      })
    );
    window.location.pathname = '/';
    useAuthStore().handleUnauthorized();

    assert.equal(useAuthStore().getAuth, null);
    assert.equal(notifications.getUserActionNotified.length, 0);
    assert.equal(storage.getItem(SHOW_MESSAGE_STORAGE_KEY), null);
  }
);

await check(
  'parallel consumers share one refresh in the real auth store',
  async (): Promise<void> => {
    const pending = deferred<Record<string, unknown>>();
    erpResponses['/auth/refresh'] = pending.promise;
    refreshRequests = 0;
    const auth = useAuthStore();
    const first = auth.refreshAuth();
    const second = auth.refreshAuth();
    assert.equal(refreshRequests, 1);
    pending.resolve({ id: 1, role: 'reader', token: 'renewed' });
    await Promise.all([first, second]);
    assert.equal(auth.getAuth.token, 'renewed');
    assert.equal(refreshRequests, 1);
  }
);

await check(
  'a failed refresh releases the shared promise for the next attempt',
  async (): Promise<void> => {
    erpResponses['/auth/refresh'] = Promise.reject(
      new Error('temporary auth failure')
    );
    const auth = useAuthStore();
    await assert.rejects(auth.refreshAuth(), /temporary auth failure/);
    erpResponses['/auth/refresh'] = { id: 1, role: 'reader', token: 'renewed' };
    await auth.refreshAuth();
    assert.equal(auth.getAuth.token, 'renewed');
  }
);

await check(
  'temporary network and auth failures recover silently through shared refresh',
  async (): Promise<void> => {
    refreshRequests = 0;
    erpResponses['/auth/refresh'] = (): object => {
      if (refreshRequests === 1)
        throw new TypeError('synthetic network failure');
      if (refreshRequests === 2) throw new HttpError(503, 'synthetic outage');

      return { id: 1, role: 'reader', token: 'recovered' };
    };
    const auth = useAuthStore();
    const revision = auth._sessionRevision;
    await Promise.all([auth.refreshAuth(), auth.refreshAuth()]);
    assert.equal(refreshRequests, 3);
    assert.equal(auth.getAuth.token, 'recovered');
    assert.equal(auth._sessionRevision, revision);
  }
);

await check(
  'persistent auth outage is bounded and preserves the active account',
  async (): Promise<void> => {
    refreshRequests = 0;
    erpResponses['/auth/refresh'] = (): never => {
      throw new HttpError(503, 'synthetic outage');
    };
    const auth = useAuthStore();
    await assert.rejects(auth.refreshAuth());
    assert.equal(refreshRequests, 3);
    assert.equal(auth.getAuth.id, 1);
  }
);

await check(
  'definitive refresh denial ends the session without retries',
  async (): Promise<void> => {
    refreshRequests = 0;
    erpResponses['/auth/refresh'] = (): never => {
      throw new UnauthorizedError('synthetic revoked session');
    };
    const auth = useAuthStore();
    await assert.rejects(auth.refreshAuth());
    assert.equal(refreshRequests, 1);
    assert.equal(auth.getAuth, null);
  }
);

await check(
  'malformed refresh profile preserves the account instead of calling unAuth',
  async (): Promise<void> => {
    erpResponses['/auth/refresh'] = { id: 1, token: 'malformed-no-role' };
    const auth = useAuthStore();
    const previous = auth.getAuth;
    await assert.rejects(auth.refreshAuth());
    assert.equal(auth.getAuth, previous);
  }
);

await check(
  'account change during retry backoff prevents an old refresh attempt',
  async (): Promise<void> => {
    refreshRequests = 0;
    erpResponses['/auth/refresh'] = (): never => {
      throw new HttpError(503, 'synthetic outage');
    };
    const auth = useAuthStore();
    const pending = auth.refreshAuth();
    await login(2);
    await pending;
    assert.equal(refreshRequests, 1);
    assert.equal(auth.getAuth.id, 2);
  }
);

console.log(`Account session scenarios: ${passed} passed, 0 failed`);
