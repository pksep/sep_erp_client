import assert from 'node:assert/strict';
import { mock } from 'bun:test';
import { createPinia, setActivePinia } from 'pinia';
import { reactive, nextTick } from 'vue';
import type { IPersonalCommentCounters } from '../src/components/Comments/interfaces/comment-counter';

const auth = reactive({ _sessionRevision: 0 });
const fetches: {
  scope: string;
  resolve: (response: { ok: boolean; data: IPersonalCommentCounters }) => void;
}[] = [];
const reads: {
  taskId: number;
  resolve: (response: { ok: boolean; data: IPersonalCommentCounters }) => void;
}[] = [];
const batches: {
  taskIds: number[];
  resolve: (response: { ok: boolean; data: IPersonalCommentCounters }) => void;
}[] = [];

mock.module('../src/stores/auth', () => ({
  useAuthStore: (): typeof auth => auth
}));
mock.module('../src/api/board', () => ({
  default: () => ({
    fetchTaskCommentCounters: (
      taskIds: number[]
    ): Promise<{ ok: boolean; data: IPersonalCommentCounters }> =>
      new Promise(resolve => batches.push({ taskIds, resolve })),
    fetchPersonalCommentCounters: (
      scope: string
    ): Promise<{ ok: boolean; data: IPersonalCommentCounters }> =>
      new Promise(resolve => fetches.push({ scope, resolve })),
    readTaskComments: (
      taskId: number
    ): Promise<{ ok: boolean; data: IPersonalCommentCounters }> =>
      new Promise(resolve => reads.push({ taskId, resolve }))
  })
}));

setActivePinia(createPinia());
const { useTaskCommentCountersStore } = await import(
  '../src/stores/task-comment-counters'
);
const store = useTaskCommentCountersStore();

/** Метаданные задаёт сервер, включая задачи ещё не загруженной страницы списка. */
function page(unread = 3, extra = true): IPersonalCommentCounters {
  return {
    total: extra ? 9 : 5,
    unread: unread + (extra ? 2 : 0),
    taskIds: extra ? [151, 64, 999] : [151],
    tasks: extra
      ? [
          { taskId: 151, total: 5, unread },
          { taskId: 999, total: 4, unread: 2 }
        ]
      : [{ taskId: 151, total: 5, unread }]
  };
}

const created = store.refresh('created');
const assigned = store.refresh('assigned');
assert.equal(reads.length, 0);
fetches[0].resolve({ ok: true, data: page() });
fetches[1].resolve({ ok: true, data: page(3, false) });
await Promise.all([created, assigned]);
assert.equal(store.state.scopes.created.total, 9);
assert.equal(store.state.scopes.created.unread, 5);
assert.equal(store.taskCounter(64)?.total, 0);
assert.equal(store.taskCounter(999)?.unread, 2);

const seen = store.markTaskRead(151);
reads[0].resolve({ ok: true, data: page(0, false) });
await seen;
assert.equal(store.state.scopes.created.unread, 2);
assert.equal(store.state.scopes.assigned.unread, 0);
assert.equal(store.taskCounter(999)?.unread, 2);
assert.equal(fetches.length, 2); // Прочтение не обновляет списки или всю сводку.

const failed = store.markTaskRead(999);
reads[1].resolve({ ok: false, data: page(0, false) });
await failed;
assert.equal(store.taskCounter(999)?.unread, 2);

const stale = store.refresh('created');
const concurrent = store.markTaskRead(151);
await store.markTaskRead(151); // Новое сообщение во время записи ставится в очередь.
reads[2].resolve({ ok: true, data: page(1, false) });
await concurrent;
assert.equal(store.taskCounter(151)?.unread, 1);
assert.equal(reads.length, 4);
reads[3].resolve({ ok: true, data: page(0, false) });
await nextTick();
fetches[2].resolve({ ok: true, data: page(3) });
await stale;
assert.equal(store.taskCounter(151)?.unread, 0);
assert.equal(fetches.length, 4);
fetches[3].resolve({ ok: true, data: page(0) });
await nextTick();
assert.equal(store.state.scopes.created.unread, 2);

const previous = store.markTaskRead(999);
auth._sessionRevision += 1;
assert.equal(store.taskCounter(999), undefined);
assert.equal(store.state.scopes.created.loaded, false);
reads[4].resolve({
  ok: true,
  data: {
    total: 4,
    unread: 0,
    taskIds: [999],
    tasks: [{ taskId: 999, total: 4, unread: 0 }]
  }
});
await previous;
assert.equal(store.taskCounter(999), undefined);

// Пакеты доски включают чужие личным спискам задачи и подтверждённые нули.
const boardCounters = store.refreshTasks([151, 64, 151]);
await store.refreshTasks([151]);
assert.equal(batches.length, 1);
assert.deepEqual(batches[0].taskIds, [151, 64]);
batches[0].resolve({ ok: true, data: { ...page(), taskIds: [151, 64] } });
await boardCounters;
assert.equal(store.taskCounter(151)?.total, 5);
assert.equal(store.taskCounter(64)?.total, 0);
assert.equal(store.taskCounter(999), undefined);

const failedBatch = store.refreshTasks([151]);
batches[1].resolve({ ok: false, data: page(0, false) });
await failedBatch;
assert.equal(store.taskCounter(151)?.total, 5);

// Поздний пакет не откатывает результат прочтения открытой задачи.
const staleBatch = store.refreshTasks([151]);
const freshRead = store.markTaskRead(151);
reads[5].resolve({ ok: true, data: page(0, false) });
await freshRead;
batches[2].resolve({ ok: true, data: page(3, false) });
await staleBatch;
assert.equal(store.taskCounter(151)?.unread, 0);

const oldSessionBatch = store.refreshTasks([151]);
auth._sessionRevision += 1;
batches[3].resolve({ ok: true, data: page(3, false) });
await oldSessionBatch;
assert.equal(store.taskCounter(151), undefined);

// Больше 500 карточек разбиваются по лимиту существующего шлюза ERP.
const manyIds = Array.from({ length: 501 }, (_, index) => index + 1);
const manyCounters = store.refreshTasks(manyIds);
assert.equal(batches[4].taskIds.length, 500);
batches[4].resolve({
  ok: true,
  data: { total: 0, unread: 0, taskIds: manyIds.slice(0, 500), tasks: [] }
});
await nextTick();
assert.deepEqual(batches[5].taskIds, [501]);
batches[5].resolve({
  ok: true,
  data: { total: 0, unread: 0, taskIds: [501], tasks: [] }
});
await manyCounters;
assert.equal(store.taskCounter(501)?.total, 0);

console.log(
  'Task comment counters: scope totals, read updates, failures, races, queued reads and session isolation passed'
);
