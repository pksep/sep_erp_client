import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { mock } from 'bun:test';
import { createPinia, defineStore, setActivePinia } from 'pinia';
import * as vue from 'vue';
import { compileScript, parse, registerTS } from '@vue/compiler-sfc';
import { renderToString } from 'vue/server-renderer';
import ts from 'typescript';
import type {
  ITaskActivityEvent,
  ITaskActivityPage,
  ITaskActivityQuery,
  ITaskActivityReadTarget
} from '../src/views/TaskBoard/interface/task-activity';
import type { Component } from 'vue';
import type { IActivityTestSocket } from './interface/task-activity-socket';
import * as taskEntity from '../src/views/TaskBoard/utils/task-entity';

registerTS(() => ts);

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
Object.defineProperty(globalThis, 'window', {
  value: {
    localStorage: storage,
    location: new URL('http://isolated.invalid/projects')
  }
});
mock.module('../src/stores/tables', () => ({
  default: defineStore('activity_test_tables', {
    actions: { clearConfigTables(): void {} }
  })
}));
mock.module('../src/utils/api/server-api', () => ({ default: {} }));

/** Создаёт реальный формат события без рабочих данных. */
function event(id: number, taskId = 42): ITaskActivityEvent {
  return {
    id,
    taskId,
    entityId: String(taskId),
    entityType: 'task',
    actionType: 'updated',
    projectId: 1,
    taskProjectId: 1,
    taskTitle: 'QA task',
    taskNumber: taskId,
    projectPrefix: 'QA',
    actorUserId: 1,
    actor: { id: 1, login: 'QA Actor', initial: 'QA Actor', image: null },
    createdAt: '2026-10-08T12:00:00.000Z',
    readAt: null,
    metadata: {},
    changes: [{ field: 'priority', before: 'low', after: 'high' }]
  };
}

let page: ITaskActivityPage = { items: [event(10)], nextCursor: null };
let counts = { total: 1, projects: { '1': 1 } };
let requests = 0;
let historyRequests = 0;
let countsStatus = 200;
let feedStatus = 200;
let readStatus = 200;
let pendingReadResponse: Promise<{
  ok: boolean;
  status: number;
  data: null;
}> | null = null;
let pendingResponse: Promise<{
  ok: boolean;
  status: number;
  data: ITaskActivityPage;
}> | null = null;
const readCalls: Array<[number, number]> = [];
const api = {
  fetchTaskActivity: async (
    query: ITaskActivityQuery = {}
  ): Promise<{
    ok: boolean;
    status: number;
    data: ITaskActivityPage;
  }> => {
    requests += 1;

    return (
      pendingResponse ?? {
        ok: feedStatus === 200,
        status: feedStatus,
        data: {
          ...structuredClone(page),
          items: structuredClone(page.items)
            .filter(
              item => query.afterId === undefined || item.id > query.afterId
            )
            .filter(item => !query.beforeId || item.id < query.beforeId)
            .sort((left, right) =>
              query.afterId ? left.id - right.id : right.id - left.id
            )
        }
      }
    );
  },
  fetchTaskActivityCounts: async (): Promise<{
    ok: boolean;
    status: number;
    data: typeof counts;
  }> => ({ ok: countsStatus === 200, status: countsStatus, data: counts }),
  readTaskActivity: async ({
    taskId,
    throughEventId
  }: ITaskActivityReadTarget): Promise<{
    ok: boolean;
    status: number;
    data: null;
  }> => {
    if (taskId && throughEventId) readCalls.push([taskId, throughEventId]);

    return (
      pendingReadResponse ?? {
        ok: readStatus === 200,
        status: readStatus,
        data: null
      }
    );
  },
  fetchProjects: async (): Promise<{ ok: boolean; data: unknown[] }> => ({
    ok: true,
    data: []
  }),
  fetchProjectTags: async (): Promise<{ ok: boolean; data: unknown[] }> => ({
    ok: true,
    data: []
  }),
  fetchBoard: async (): Promise<{ ok: boolean; data: null }> => ({
    ok: true,
    data: null
  }),
  fetchTaskHistory: async (): Promise<{
    ok: boolean;
    data: ITaskActivityPage;
  }> => {
    historyRequests += 1;

    return { ok: true, data: page };
  }
};
mock.module('../src/api/board', () => ({
  default: () => api,
  extractBoardApiError: (): string => '',
  ensureBoardPayloadWithinLimit: (): { ok: boolean } => ({ ok: true })
}));
const { useTaskActivityStore } = await import('../src/stores/task-activity');
const { useAuthStore } = await import('../src/stores/auth');
const { getBoardRequestAction } = await import(
  '../src/utils/permissions/board-request-action'
);

setActivePinia(createPinia());
const auth = useAuthStore();
const activity = useTaskActivityStore();
auth._auth = { id: 1, role: 'QA' };

await activity.refresh();
assert.equal(activity.counts.total, 1);
assert.equal(requests, 0); // Меню не загружает всю историю вне основной страницы.
activity.feedActive = true;
await activity.refresh();
assert.equal(activity.events[0].id, 10);
assert.equal(requests, 1);

counts = { total: 12, projects: { '1': 12 } };
activity.resetSessionState();
page = { items: [event(12), event(11)], nextCursor: 11 };
await activity.refresh();
page = { items: [event(11), event(10)], nextCursor: null };
await activity.loadMore();
assert.deepEqual(
  activity.events.map(item => item.id),
  [12, 11, 10]
);
assert.equal(activity.nextCursor, null);

await activity.markTaskRead(42, 11);
assert.deepEqual(readCalls, [[42, 11]]);
assert.equal(
  getBoardRequestAction('PATCH', '/activity/task-feed/read'),
  'view'
);
assert.equal(getBoardRequestAction('PATCH', '/tasks/42/move'), 'update');

let resolveLate!: (value: {
  ok: boolean;
  status: number;
  data: ITaskActivityPage;
}) => void;
pendingResponse = new Promise(resolve => {
  resolveLate = resolve;
});
const lateLoad = activity.refresh();
auth.clearAccountState();
assert.equal(activity.events.length, 0);
assert.equal(activity.counts.total, 0);
resolveLate({
  ok: true,
  status: 200,
  data: { items: [event(999)], nextCursor: null }
});
await lateLoad;
assert.equal(activity.events.length, 0);
pendingResponse = null;

await activity.refresh();
assert.equal(activity.counts.total, 12);
countsStatus = 401;
await activity.refresh();
assert.equal(activity.counts.total, 0);
assert.equal(activity.events.length, 0); // Успешный параллельный ответ не восстанавливает данные после 401.
countsStatus = 200;
feedStatus = 403;
await activity.refresh();
assert.equal(activity.counts.total, 0);
assert.equal(activity.events.length, 0);
feedStatus = 200;

// Просмотр снимает счётчик сразу, сохраняет список/пагинацию и не запрашивает ленту повторно.
activity.resetSessionState();
page = { items: [event(20), event(19, 43), event(18)], nextCursor: 18 };
counts = { total: 3, projects: { '1': 3 } };
await activity.refresh();
const preservedEvents = activity.events;
const beforeReadRequests = requests;
let resolveRead!: (value: { ok: boolean; status: number; data: null }) => void;
pendingReadResponse = new Promise(resolve => {
  resolveRead = resolve;
});
const reading = activity.markTaskRead(42, 20);
assert.equal(activity.counts.total, 1);
assert.equal(activity.counts.projects['1'], 1);
assert.ok(
  activity.events.filter(item => item.taskId === 42).every(item => item.readAt)
);
await activity.refresh(false); // Личное событие прочтения не меняет историю.
counts = { total: 1, projects: { '1': 1 } };
resolveRead({ ok: true, status: 200, data: null });
await reading;
pendingReadResponse = null;
assert.equal(requests, beforeReadRequests);
assert.equal(activity.events, preservedEvents);
assert.equal(activity.nextCursor, 18);

// При отказе восстановлены отметки и счётчики, но не более позднее прочтение.
readStatus = 500;
const deniedReading = activity.markTaskRead(43, 19);
assert.equal(activity.counts.total, 0);
assert.equal(await deniedReading, false);
assert.equal(activity.counts.total, 1);
assert.equal(activity.events.find(item => item.id === 19)?.readAt, null);
assert.equal(activity.events, preservedEvents);
readStatus = 200;

// Новое изменение во время сохранения прочтения не подавляется как старый снимок.
pendingReadResponse = new Promise(resolve => {
  resolveRead = resolve;
});
const concurrentRead = activity.markTaskRead(43, 19);
await activity.refresh();
page = {
  items: [event(21), ...structuredClone(vue.toRaw(activity.events))],
  nextCursor: 18
};
counts = { total: 1, projects: { '1': 1 } };
resolveRead({ ok: true, status: 200, data: null });
await concurrentRead;
pendingReadResponse = null;
assert.equal(activity.events[0].id, 21);
assert.equal(activity.events[0].readAt, null);
assert.equal(activity.counts.total, 1);

// Поздняя запись предыдущего аккаунта не снимает непрочитанное следующего.
pendingReadResponse = new Promise(resolve => {
  resolveRead = resolve;
});
const previousAccountRead = activity.markTaskRead(42, 21);
auth.clearAccountState();
resolveRead({ ok: true, status: 200, data: null });
await previousAccountRead;
pendingReadResponse = null;
assert.equal(activity.counts.total, 0);
assert.equal(activity.events.length, 0);

// Страница, запрошенная до прочтения, не отменяет его и не теряется при обновлении счётчиков.
page = { items: [event(40)], nextCursor: 39 };
counts = { total: 2, projects: { '1': 2 } };
await activity.refresh();
pendingResponse = new Promise(resolve => {
  resolveLate = resolve;
});
const delayedPage = activity.loadMore();
counts = { total: 0, projects: { '1': 0 } };
await activity.markTaskRead(42, 40);
resolveLate({
  ok: true,
  status: 200,
  data: { items: [event(39)], nextCursor: null }
});
await delayedPage;
pendingResponse = null;
assert.deepEqual(
  activity.events.map(item => item.id),
  [40, 39]
);
assert.ok(activity.events[1].readAt);
assert.equal(activity.nextCursor, null);

// Поздний отказ меньшей границы не откатывает уже сохранённую большую границу той же задачи.
activity.resetSessionState();
page = { items: [event(50), event(49)], nextCursor: null };
counts = { total: 2, projects: { '1': 2 } };
await activity.refresh();
pendingReadResponse = new Promise(resolve => {
  resolveRead = resolve;
});
const smallerRead = activity.markTaskRead(42, 49);
pendingReadResponse = null;
counts = { total: 0, projects: { '1': 0 } };
await activity.markTaskRead(42, 50);
resolveRead({ ok: false, status: 500, data: null });
await smallerRead;
assert.equal(activity.counts.total, 0);
assert.ok(activity.events.every(item => item.readAt));

// Инкрементальное обновление не заменяет старые строки и не сбрасывает курсор старой истории.
activity.resetSessionState();
page = { items: [event(100), event(99)], nextCursor: 99 };
counts = { total: 2, projects: { '1': 2 } };
await activity.refresh();
const originalRow = activity.events[0];
page = { items: [event(102), event(101)], nextCursor: null };
await activity.refresh();
assert.deepEqual(
  activity.events.map(item => item.id),
  [102, 101, 100, 99]
);
assert.equal(activity.events[2], originalRow);
assert.equal(activity.nextCursor, 99);
const unchangedRows = activity.events;
await activity.refresh();
assert.equal(activity.events, unchangedRows);
assert.equal(activity.loading, false);
assert.equal(activity.nextCursor, 99);

// Транзакция с меньшим ID, завершившаяся позже, не пропадает за большим курсором.
activity.invalidateEvent(101);
page = { items: [event(102), event(101), event(100)], nextCursor: null };
feedStatus = 500;
await activity.refresh();
assert.equal(activity.pendingAfterId, 100); // Ошибка не теряет подсказку для следующей попытки.
feedStatus = 200;
page = { items: [event(102), event(101), event(100)], nextCursor: null };
await activity.refresh();
assert.equal(activity.newestEventId, 102);
assert.equal(activity.events, unchangedRows);

activity.invalidateEvent(98);
activity.readBoundaries[42] = {
  throughEventId: 102,
  readAt: '2026-10-13T12:00:00Z'
};
page = {
  items: [event(102), event(101), event(100), event(99), event(98)],
  nextCursor: null
};
await activity.refresh();
assert.ok(activity.events.some(item => item.id === 98));
assert.equal(activity.events.find(item => item.id === 98)?.readAt, null);
assert.deepEqual(
  activity.events.map(item => item.id),
  [102, 101, 100, 99, 98]
);
assert.equal(
  new Set(activity.events.map(item => item.id)).size,
  activity.events.length
);

// Общий режим не меняет личный счётчик; поздняя страница предыдущего режима игнорируется.
pendingResponse = new Promise(resolve => {
  resolveLate = resolve;
});
const oldScopePage = activity.loadMore();
pendingResponse = null;
page = { items: [{ ...event(104, 70), isRecipient: false }], nextCursor: null };
await activity.setScope('all');
assert.equal(activity.scope, 'all');
assert.equal(activity.counts.total, 2);
const openingGeneralTask = activity.markTaskRead(70);
assert.equal(activity.counts.total, 2);
await openingGeneralTask;
resolveLate({
  ok: true,
  status: 200,
  data: { items: [event(98)], nextCursor: 98 }
});
await oldScopePage;
assert.deepEqual(
  activity.events.map(item => item.id),
  [104]
);
assert.equal(activity.loadingMore, false);

// Снятие доступа удаляет уже показанные строки даже при пустой странице новых событий.
page = { items: [], nextCursor: null, accessibleProjectIds: [] };
await activity.refresh();
assert.equal(activity.events.length, 0);

// Вход в проект немедленно снимает весь его счётчик, включая ещё не загруженные события.
activity.resetSessionState();
page = { items: [event(110)], nextCursor: 109 };
counts = { total: 12, projects: { '1': 10, '2': 2 } };
await activity.refresh();
pendingReadResponse = new Promise(resolve => {
  resolveRead = resolve;
});
const enteringProject = activity.markProjectRead(1);
assert.equal(activity.counts.total, 2);
assert.equal(activity.counts.projects['1'], 0);
assert.equal(activity.counts.projects['2'], 2);
counts = { total: 2, projects: { '1': 0, '2': 2 } };
resolveRead({ ok: true, status: 200, data: null });
await enteringProject;
pendingReadResponse = null;
assert.equal(activity.events.length, 1);
assert.equal(activity.nextCursor, 109);

/** Компилирует штатный SFC вместе с настоящим Vue renderer, не проверяет строки исходника. */
function component(file: string): Component {
  const path = `${process.cwd()}/src/views/TaskBoard/${file}`;
  const { descriptor, errors } = parse(readFileSync(path, 'utf8'), {
    filename: path
  });
  assert.deepEqual(errors, []);
  const script = compileScript(descriptor, {
    id: 'activity-test',
    inlineTemplate: true,
    fs: {
      fileExists: existsSync,
      readFile: (name: string): string => readFileSync(name, 'utf8')
    }
  });
  const compiled = ts.transpileModule(script.content, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS
    }
  });
  const module = { exports: {} as { default?: Component } };
  runInNewContext(compiled.outputText, {
    module,
    exports: module.exports,
    console,
    require: (name: string): unknown => {
      if (name === 'vue') return vue;
      if (name === './utils/task-entity') return taskEntity;
      if (name === '@pksep/yui')
        return {
          BadgesTypeEnum: {
            blue: 'blue',
            green: 'green',
            orange: 'orange',
            red: 'red'
          }
        };
      if (name === '@/api/board') return { default: () => api };
      if (name.endsWith('.vue'))
        return {
          default: vue.defineComponent({
            render: (): vue.VNode => vue.h('span')
          })
        };

      throw new Error(`Unexpected component dependency: ${name}`);
    }
  });
  assert.ok(module.exports.default);

  return module.exports.default;
}

const counter = component('ActivityCounter.vue');
assert.match(
  await renderToString(vue.createSSRApp(counter, { count: 5 })),
  />5</
);
assert.match(
  await renderToString(vue.createSSRApp(counter, { count: 12 })),
  /9\+/
);
assert.doesNotMatch(
  await renderToString(vue.createSSRApp(counter, { count: 0 })),
  /activity-counter/
);
assert.match(
  await renderToString(vue.createSSRApp(counter, { count: 12, large: true })),
  /activity-counter--large/
);

const history = component('TaskHistory.vue');
const historyApp = vue.createSSRApp(history, {
  taskId: 0,
  events: [event(12)],
  interactive: true
});
historyApp.component(
  'YButton',
  vue.defineComponent({ render: (): vue.VNode => vue.h('button') })
);
historyApp.component(
  'YBadges',
  vue.defineComponent({
    props: ['text'],
    setup: props => (): vue.VNode => vue.h('span', props.text)
  })
);
const html = await renderToString(historyApp);
assert.match(html, /QA Actor/);
assert.match(html, /Приоритет установлен на/);
assert.match(html, /Высокий/);
assert.match(html, /role="button"/);
assert.equal(historyRequests, 0); // Renderer ленты не делает отдельные запросы истории каждой задачи.

// Выполняем реальные обработчики открытия страницы с реальным маршрутизатором.
const { createMemoryHistory, createRouter } = await import('vue-router');
const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/projects', component: {} }]
});
await router.push('/projects?view=main');
const route = vue.reactive({
  get query() {
    return router.currentRoute.value.query;
  }
});
const source = parse(
  readFileSync(`${process.cwd()}/src/views/TaskBoard/ProjectsPage.vue`, 'utf8')
).descriptor.scriptSetup!.content;
const start = source.indexOf('const activityStore =');
const end = source.indexOf('onMounted(', start);
const logic = ts.transpileModule(
  `${source.slice(start, end)}\n({ openActivityTask, handleActivityTaskOpened });`,
  { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
);
const opened: Array<[number, number | undefined]> = [];
const scope = vue.effectScope();
const handlers = scope.run(() =>
  runInNewContext(logic.outputText, {
    computed: vue.computed,
    watch: vue.watch,
    route,
    router,
    authStore: auth,
    projects: vue.ref([{ id: 1 }]),
    getGanttTaskContext: (
      project: string,
      task: string
    ): { projectId: number; taskId: number } | null =>
      project && task
        ? { projectId: Number(project), taskId: Number(task) }
        : null,
    useTaskActivityStore: () => ({
      events: [event(15), event(16)],
      markTaskRead: async (
        taskId: number,
        through?: number
      ): Promise<boolean> => {
        opened.push([taskId, through]);
        return true;
      }
    }),
    showError: (): void => {}
  })
) as {
  openActivityTask: (event: ITaskActivityEvent) => Promise<void>;
  handleActivityTaskOpened: (id: number) => Promise<void>;
};
await handlers.openActivityTask(event(15));
assert.equal(router.currentRoute.value.path, '/projects');
assert.deepEqual(router.currentRoute.value.query, {
  view: 'main',
  taskProject: '1',
  task: '42'
});
assert.deepEqual(opened, []); // Нажатие/неудачная загрузка ещё не являются прочтением.
await handlers.handleActivityTaskOpened(77);
assert.deepEqual(opened, []);
await handlers.handleActivityTaskOpened(42);
assert.deepEqual(opened, [[42, 16]]);
await handlers.openActivityTask(event(15)); // Уже открытое окно также допускает прочтение.
assert.equal(opened.length, 2);
await handlers.openActivityTask(event(15, 43));
auth._sessionRevision += 1;
await vue.nextTick();
await handlers.handleActivityTaskOpened(43);
assert.equal(opened.length, 2); // Отложенное открытие прошлой сессии не отмечает другую сессию.
await handlers.openActivityTask(event(15, 77));
await handlers.handleActivityTaskOpened(77);
await handlers.handleActivityTaskOpened(78); // Переход к родителю внутри модалки опережает обновление URL.
assert.deepEqual(opened.at(-1), [78, undefined]);
scope.stop();

// Проверяем именно рабочий lifecycle личного канала, без внешнего сервера и браузера.
const connectionSource = readFileSync(
  `${process.cwd()}/src/views/TaskBoard/composables/useTaskActivityConnection.ts`,
  'utf8'
);
const connectionCode = ts.transpileModule(
  connectionSource.replace(
    'import.meta.env.VITE_BOARD_SOCKET_PATH',
    'undefined'
  ),
  {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS
    }
  }
).outputText;
const sockets: IActivityTestSocket[] = [];
const channelAuth = vue.reactive({ _sessionRevision: 0, getAuth: { id: 1 } });
const allowed = vue.ref(true);
let refreshes = 0;
let notificationRefreshes = 0;
const invalidatedNotifications: Array<[number | undefined, boolean]> = [];
const refreshedFeeds: boolean[] = [];
let resets = 0;
let disposeChannel!: () => void;
const windowEvents = new EventTarget();
const documentEvents = Object.assign(new EventTarget(), { hidden: false });
const connectionModule = {
  exports: {} as { useTaskActivityConnection: () => void }
};
runInNewContext(connectionCode, {
  module: connectionModule,
  exports: connectionModule.exports,
  setTimeout,
  clearTimeout,
  setInterval: (): number => 1,
  clearInterval: (): void => {},
  window: windowEvents,
  document: documentEvents,
  require: (name: string): unknown => {
    if (name === 'vue')
      return {
        watch: vue.watch,
        onUnmounted: (callback: () => void): void => {
          disposeChannel = callback;
        }
      };
    if (name === '@/stores/auth') return { useAuthStore: () => channelAuth };
    if (name === '@/utils/development-services')
      return { IS_BOARD_SERVICE_ENABLED: true };
    if (name === '@/stores/permissions')
      return {
        usePermissionsStore: () => ({ can: (): boolean => allowed.value })
      };
    if (name === '@/stores/task-activity')
      return {
        useTaskActivityStore: () => ({
          invalidateEvent: (): void => {},
          invalidateNotification: (
            eventId?: number,
            readOnly = false
          ): void => {
            invalidatedNotifications.push([eventId, readOnly]);
          },
          refreshNotifications: async (): Promise<void> => {
            notificationRefreshes += 1;
          },
          refresh: async (includeFeed = true): Promise<void> => {
            refreshes += 1;
            refreshedFeeds.push(includeFeed);
          },
          resetSessionState: (): void => {
            resets += 1;
          }
        })
      };
    if (name === 'socket.io-client')
      return {
        io: (): IActivityTestSocket => {
          const socket: IActivityTestSocket = {
            active: true,
            connected: true,
            closed: false,
            handlers: new Map(),
            on: (eventName, handler): void => {
              socket.handlers.set(eventName, handler);
            },
            removeAllListeners: (): void => {
              socket.handlers.clear();
            },
            disconnect: (): void => {
              socket.closed = true;
            },
            connect: (): void => {
              socket.connected = true;
            }
          };
          sockets.push(socket);

          return socket;
        }
      };

    throw new Error(`Unexpected channel dependency: ${name}`);
  }
});
const channelScope = vue.effectScope();
channelScope.run(connectionModule.exports.useTaskActivityConnection);
await vue.nextTick();
await new Promise(resolve => setTimeout(resolve, 0));
assert.equal(sockets.length, 1);
assert.equal(notificationRefreshes, 1);
const initialRefreshes = refreshes;
sockets[0].handlers.get('activity:ready')?.();
sockets[0].handlers.get('activity:changed')?.({ eventId: 11 });
await new Promise(resolve => setTimeout(resolve, 300));
assert.equal(refreshes, initialRefreshes + 1); // Серия сообщений объединяется, подписка сверяется после join.
assert.deepEqual(invalidatedNotifications.at(-1), [11, false]);
assert.equal(notificationRefreshes, 2);
// Даже realtime прочтения не перезагружает список; новая правка рядом имеет приоритет.
sockets[0].handlers.get('activity:changed')?.({ readOnly: true });
await new Promise(resolve => setTimeout(resolve, 300));
assert.equal(refreshedFeeds.at(-1), false);
assert.deepEqual(invalidatedNotifications.at(-1), [undefined, true]);
sockets[0].handlers.get('activity:changed')?.({ readOnly: true });
sockets[0].handlers.get('activity:changed')?.();
await new Promise(resolve => setTimeout(resolve, 300));
assert.equal(refreshedFeeds.at(-1), true);
const previousCallback = sockets[0].handlers.get('activity:changed')!;
previousCallback(); // Незавершённый debounce старого аккаунта должен быть отменён.
channelAuth._sessionRevision += 1;
await vue.nextTick();
await new Promise(resolve => setTimeout(resolve, 0));
assert.equal(sockets[0].closed, true);
assert.equal(sockets[0].handlers.size, 0);
assert.equal(sockets.length, 2);
const nextAccountRefreshes = refreshes;
await new Promise(resolve => setTimeout(resolve, 300));
assert.equal(refreshes, nextAccountRefreshes);
allowed.value = false;
assert.equal(sockets[1].closed, true);
assert.ok(resets >= 3);
disposeChannel();
channelScope.stop();
windowEvents.dispatchEvent(new Event('focus'));
await new Promise(resolve => setTimeout(resolve, 300));
assert.equal(refreshes, nextAccountRefreshes);

console.log('Task activity scenarios verified');
