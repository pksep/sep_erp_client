import { describe, expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { createRequestLimiter } from '@/utils/request-limiter';
import { useTaskBoardStore } from '@/stores/task-board';

const api = vi.hoisted(() => ({ fetchColumnTasksPage: vi.fn() }));
vi.mock('@/api/board', () => ({ default: () => api }));

describe('kanban request concurrency', () => {
  it('releases slots on errors and keeps successful results', async (): Promise<void> => {
    const limit = createRequestLimiter(2);
    const releases: Array<() => void> = [];
    let active = 0;
    let peak = 0;
    const results = Promise.allSettled(
      Array.from({ length: 9 }, (_, id) =>
        limit(async (): Promise<number> => {
          active++;
          peak = Math.max(peak, active);
          await new Promise<void>(resolve => releases.push(resolve));
          active--;
          if (id === 1) throw new Error('failed');
          return id;
        })
      )
    );
    await flushPromises();
    while (releases.length) {
      releases.splice(0).forEach(release => release());
      await flushPromises();
    }

    expect(peak).toBe(2);
    expect(
      (await results).filter(result => result.status === 'fulfilled')
    ).toHaveLength(8);
  });

  it.each(['board', 'filter', 'revision'])(
    'skips queued requests after changing %s',
    async (change): Promise<void> => {
      api.fetchColumnTasksPage.mockReset();
      const releases: Array<() => void> = [];
      api.fetchColumnTasksPage.mockImplementation(
        () =>
          new Promise(resolve => {
            releases.push(() =>
              resolve({
                ok: true,
                data: { items: [], offset: 0, total: 0, hasMore: false }
              })
            );
          })
      );
      const store = useTaskBoardStore();
      store.selectedBoardId = 1;
      store.columns = Array.from({ length: 12 }, (_, index) => ({
        id: index + 1,
        boardId: 1,
        title: '',
        color: '',
        status: null,
        order: index
      }));
      const pending = Promise.all(
        store.columns.map(column => store.loadColumnTasks(column.id, 1))
      );
      await flushPromises();
      expect(api.fetchColumnTasksPage).toHaveBeenCalledTimes(4);

      if (change === 'board') store.boardLoadRequestId++;
      if (change === 'filter') store.taskFilters.search = 'new search';
      if (change === 'revision') store.taskSnapshotRevision++;
      releases.splice(0).forEach(release => release());
      await pending;

      expect(api.fetchColumnTasksPage).toHaveBeenCalledTimes(4);
      expect(store.tasks).toEqual([]);
      expect(
        Object.values(store.columnPageStates).every(page => !page.isLoading)
      ).toBe(true);
    }
  );

  it('loads every column and page with at most four active HTTP calls', async (): Promise<void> => {
    let active = 0;
    let peak = 0;
    api.fetchColumnTasksPage.mockReset();
    api.fetchColumnTasksPage.mockImplementation(async (_id, query) => {
      active++;
      peak = Math.max(peak, active);
      await flushPromises();
      active--;
      return {
        ok: true,
        data: {
          items: [{ id: _id * 1000 + query.offset, columnId: _id }],
          total: 2,
          offset: query.offset,
          hasMore: query.offset === 0
        }
      };
    });
    const store = useTaskBoardStore();
    store.columns = Array.from({ length: 12 }, (_, index) => ({
      id: index + 1,
      boardId: 1,
      title: '',
      color: '',
      status: null,
      order: index
    }));

    const result = await store.reloadVisibleColumns(
      Object.fromEntries(store.columns.map(column => [column.id, 2])),
      store.taskFilters
    );

    expect(result.ok).toBe(true);
    expect(peak).toBe(4);
    expect(api.fetchColumnTasksPage).toHaveBeenCalledTimes(24);
    expect(
      Object.values(store.columnPageStates).every(page => page.loaded === 2)
    ).toBe(true);
  });
});
