import assert from 'node:assert/strict';
import { mock } from 'bun:test';
import { createPinia, setActivePinia } from 'pinia';
import type { IColumnUpdatePayload } from '../src/views/TaskBoard/interface/column-status';

let requested: IColumnUpdatePayload = {};
let acceptRequest = true;
let throwRequest = false;

mock.module('../src/api/board', () => ({
  default: (): object => ({
    updateColumn: async (
      _id: number,
      payload: IColumnUpdatePayload
    ): Promise<{ ok: boolean }> => {
      requested = payload;

      if (throwRequest) throw new Error('Offline');

      return { ok: acceptRequest };
    }
  }),
  ensureBoardPayloadWithinLimit: (): void => {},
  extractBoardApiError: (): string => 'Test error'
}));

const { useTaskBoardStore } = await import('../src/stores/task-board');
setActivePinia(createPinia());
const store = useTaskBoardStore();
const snapshot = {
  id: 7,
  boardId: 3,
  title: 'Legacy column',
  color: '#123456',
  order: 0
};
store.applyColumnCreated(snapshot);
assert.equal(store.columns[0].status, null);
store.applyColumnCreated({ ...snapshot, id: 8, status: 'queued' });
assert.equal(store.columns[1].status, 'queued');

assert.equal((await store.updateColumn(7, { status: 'in_progress' })).ok, true);
assert.deepEqual(requested, { status: 'in_progress' });
assert.equal(store.columns[0].status, 'in_progress');
assert.equal(store.columns[0].title, snapshot.title);
assert.equal(store.columns[0].color, snapshot.color);

await store.updateColumn(7, { title: 'Renamed' });
assert.equal('status' in requested, false);
assert.equal(store.columns[0].status, 'in_progress');
await store.updateColumn(7, { color: '#654321' });
assert.equal('status' in requested, false);
assert.equal(store.columns[0].status, 'in_progress');

acceptRequest = false;
assert.equal((await store.updateColumn(7, { status: 'completed' })).ok, false);
assert.equal(store.columns[0].status, 'in_progress');
throwRequest = true;
assert.equal((await store.updateColumn(7, { status: null })).ok, false);
assert.equal(store.columns[0].status, 'in_progress');
throwRequest = false;
acceptRequest = true;

store.applyColumnUpdated({ ...snapshot, status: 'completed' });
assert.equal(store.columns[0].status, 'completed');
store.applyColumnUpdated(snapshot);
assert.equal(store.columns[0].status, 'completed');
store.applyColumnUpdated({ ...snapshot, status: null });
assert.equal(store.columns[0].status, null);
await store.updateColumn(7, { status: 'queued' });
assert.equal((await store.updateColumn(7, { status: null })).ok, true);
assert.deepEqual(requested, { status: null });
assert.equal(store.columns[0].status, null);
console.log('Column status store scenarios passed');

assert.equal(store.columns[0].movePermission, 'any_actions');
assert.equal(
  (await store.updateColumn(7, { movePermission: 'creators_only' })).ok,
  true
);
assert.deepEqual(requested, { movePermission: 'creators_only' });
assert.equal(store.columns[0].movePermission, 'creators_only');
assert.equal(store.columns[0].title, snapshot.title);
assert.equal(store.columns[0].status, null);
acceptRequest = false;
assert.equal(
  (await store.updateColumn(7, { movePermission: 'any_actions' })).ok,
  false
);
assert.equal(store.columns[0].movePermission, 'creators_only');
throwRequest = true;
assert.equal(
  (await store.updateColumn(7, { movePermission: 'any_actions' })).ok,
  false
);
assert.equal(store.columns[0].movePermission, 'creators_only');
throwRequest = false;
acceptRequest = true;
store.applyColumnUpdated(snapshot);
assert.equal(store.columns[0].movePermission, 'creators_only');
store.applyColumnUpdated({ ...snapshot, movePermission: 'any_actions' });
assert.equal(store.columns[0].movePermission, 'any_actions');
store.applyColumnUpdated({ ...snapshot, movePermission: 'creators_only' });
await store.updateColumn(7, { color: '#ffffff' });
assert.equal(store.columns[0].movePermission, 'creators_only');
assert.equal('movePermission' in requested, false);
console.log('Column permission store scenarios passed');

// Открытие и закрытие проекта меняют снимок колонок, но не сам каталог.
const revision = store.columnCatalogRevision;
store.resetProjectState();
store.columns = [{ ...snapshot, status: null, movePermission: 'any_actions' }];
assert.equal(store.columnCatalogRevision, revision);
await store.updateColumn(7, { title: 'Updated title' });
store.applyColumnUpdated({ ...snapshot, title: 'Updated title' });
await store.updateColumn(7, { color: '#ffffff' });
assert.equal(store.columnCatalogRevision, revision + 1);
store.applyColumnDeleted({ id: 7 });
store.applyColumnDeleted({ id: 7 });
assert.equal(store.columnCatalogRevision, revision + 2);
