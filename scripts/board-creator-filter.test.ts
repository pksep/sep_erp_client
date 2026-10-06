import { beforeEach, describe, expect, it, mock } from 'bun:test';
import { readFileSync } from 'node:fs';
import type { IColumnTaskPageQuery } from '../src/views/TaskBoard/interface/board-pagination';
import {
  acceptHMRUpdate,
  createPinia,
  defineStore,
  setActivePinia
} from 'pinia';

let requestedPath = '';
const responses: Record<string, unknown> = {};

// Подменяем транспорт: проверка не обращается к рабочей доске или базе данных.
mock.module('../src/utils/api/board-api', () => ({
  default: {
    post: async (
      path: string
    ): Promise<{ ok: boolean; status: number; data: unknown }> => {
      requestedPath = path;

      return { ok: true, status: 201, data: responses[path] ?? null };
    },
    get: async (
      path: string
    ): Promise<{ ok: boolean; status: number; data: unknown }> => {
      requestedPath = path;

      return { ok: true, status: 200, data: (await responses[path]) ?? null };
    }
  }
}));

const { default: useBoardApi } = await import('../src/api/board');
const { useTaskBoardStore } = await import('../src/stores/task-board');

describe('inline task project context isolation', () => {
  it('discards a closed window project response after another project opens', async (): Promise<void> => {
    setActivePinia(createPinia());
    const store = useTaskBoardStore();
    let release: (value: unknown) => void = (): void => {
      throw new Error('Response not initialized');
    };
    responses['/projects/81'] = new Promise<unknown>(resolve => {
      release = resolve;
    });
    const first = store.loadProjectInfo(81);
    store.resetProjectState();
    responses['/projects/82'] = {
      prefix: 'SECOND',
      taskAttributeDefinitions: []
    };
    await store.loadProjectInfo(82);
    release({
      prefix: 'STALE',
      taskAttributeDefinitions: [{ id: 'old', name: 'old', type: 'text' }]
    });
    await first;
    expect(store.currentProjectId).toBe(82);
    expect(store.projectPrefix).toBe('SECOND');
    expect(store.taskAttributeDefinitions).toEqual([]);
  });

  it('does not refill tags or users after a task window closes', async (): Promise<void> => {
    setActivePinia(createPinia());
    const store = useTaskBoardStore();
    store.currentProjectId = 81;
    let releaseTags: (value: unknown) => void = (): void => {
      throw new Error('Response not initialized');
    };
    let releaseUsers: (value: unknown) => void = (): void => {
      throw new Error('Response not initialized');
    };
    responses['/projects/81/tags'] = new Promise<unknown>(resolve => {
      releaseTags = resolve;
    });
    responses['/users/list'] = new Promise<unknown>(resolve => {
      releaseUsers = resolve;
    });
    const tags = store.loadProjectTags(81);
    const users = store.loadUsers();
    store.resetProjectState();
    releaseTags([{ id: 1, name: 'Stale' }]);
    releaseUsers([{ id: 1, login: 'Stale', serviceNumber: '001' }]);
    await Promise.all([tags, users]);
    expect(store.projectTags).toEqual([]);
    expect(store.usersOptions).toEqual([]);
  });
});

/** Создаёт запрос колонки без активных фильтров. */
const createQuery = (
  overrides: Partial<IColumnTaskPageQuery> = {}
): IColumnTaskPageQuery => ({
  limit: 30,
  offset: 0,
  search: '',
  assigneeIds: [],
  creatorIds: [],
  priorities: [],
  tagIds: [],
  includeSubtasks: false,
  ...overrides
});

describe('board date filter requests', () => {
  it('sends both periods together with creators, archive and pagination', async (): Promise<void> => {
    const dates = {
      startDateFrom: '2026-09-30T21:00:00.000Z',
      startDateTo: '2026-10-01T20:59:59.999Z',
      dueDateFrom: '2026-10-02T21:00:00.000Z',
      dueDateTo: '2026-10-03T20:59:59.999Z'
    };

    await useBoardApi().fetchColumnTasksPage(
      42,
      createQuery({
        ...dates,
        creatorIds: ['7'],
        archive: 'archived',
        offset: 30
      })
    );
    const url = new URL(requestedPath, 'http://board.test');

    for (const [key, value] of Object.entries(dates))
      expect(url.searchParams.get(key)).toBe(value);
    expect(url.searchParams.get('creatorIds')).toBe('7');
    expect(url.searchParams.get('archive')).toBe('archived');
    expect(url.searchParams.get('offset')).toBe('30');
  });

  it('does not send empty bounds and supports only from or only to', async (): Promise<void> => {
    await useBoardApi().fetchColumnTasksPage(
      42,
      createQuery({
        startDateFrom: '2026-10-01T00:00:00Z',
        dueDateTo: '2026-10-02T23:59:59.999Z'
      })
    );
    const url = new URL(requestedPath, 'http://board.test');

    expect(url.searchParams.has('startDateFrom')).toBe(true);
    expect(url.searchParams.has('dueDateTo')).toBe(true);
    expect(url.searchParams.has('startDateTo')).toBe(false);
    expect(url.searchParams.has('dueDateFrom')).toBe(false);
  });

  it('reuses date bounds for the following pages and clears them with the filter', async (): Promise<void> => {
    setActivePinia(createPinia());
    const store = useTaskBoardStore();
    const from = '2026-10-01T00:00:00Z';
    store.setTaskFilters(createQuery({ startDateFrom: from }));

    await store.loadColumnTasks(42, 1);
    expect(
      new URL(requestedPath, 'http://board.test').searchParams.get(
        'startDateFrom'
      )
    ).toBe(from);
    store.setTaskFilters(createQuery());
    await store.loadColumnTasks(42, 1, { reset: true });
    expect(
      new URL(requestedPath, 'http://board.test').searchParams.has(
        'startDateFrom'
      )
    ).toBe(false);
  });

  it('discards a late response after the selected date period changes', async (): Promise<void> => {
    setActivePinia(createPinia());
    const store = useTaskBoardStore();
    const from = '2026-10-01T00:00:00Z';
    store.setTaskFilters(createQuery({ startDateFrom: from }));
    const path = `/columns/42/tasks?limit=1&offset=0&startDateFrom=${encodeURIComponent(from)}`;
    let release: (value: unknown) => void = (): void => {
      throw new Error('Response not initialized');
    };
    responses[path] = new Promise<unknown>(resolve => {
      release = resolve;
    });
    const pending = store.loadColumnTasks(42, 1);

    store.setTaskFilters(
      createQuery({ startDateFrom: '2026-10-02T00:00:00Z' })
    );
    release({ items: [{ id: 99, columnId: 42 }], total: 1, hasMore: false });
    await pending;

    expect(store.tasks).toEqual([]);
    delete responses[path];
  });

  it.each([
    'startDateFrom',
    'startDateTo',
    'dueDateFrom',
    'dueDateTo'
  ] as const)(
    'refreshes filtered membership on a task update with %s',
    (key): void => {
      setActivePinia(createPinia());
      const store = useTaskBoardStore();
      store.applyTaskUpdated({ id: 99, columnId: 42 });
      store.setTaskFilters(createQuery({ [key]: '2026-10-01T00:00:00Z' }));
      const revision = store.taskMembershipRevision;

      store.applyTaskUpdated({
        id: 99,
        columnId: 42,
        startDate: '2026-10-01T00:00:00Z',
        dueDate: '2026-10-02T00:00:00Z'
      });

      expect(store.taskMembershipRevision).toBe(revision + 1);
    }
  );
});

describe('board archive requests', () => {
  it('registers hot updates for the already opened board store', (): void => {
    // Без регистрации новые действия появляются только после ручного reload.
    const source = readFileSync(
      new URL('../src/stores/task-board.ts', import.meta.url),
      'utf8'
    );

    expect(source).toContain(
      'import.meta.hot.accept(acceptHMRUpdate(useTaskBoardStore, import.meta.hot))'
    );
  });

  it('adds archive actions to an existing store without losing the selected project', async (): Promise<void> => {
    setActivePinia(createPinia());
    // Повторяем старую вкладку: экземпляр ещё не знает об архиве.
    const usePreviousBoardStore = defineStore('task_board', {
      state: () => ({ currentProjectId: 7, selectedBoardId: 42 })
    });
    usePreviousBoardStore();
    const hot = {
      data: {},
      /** Смена идентификатора требует reload, но штатная доработка — нет. */
      invalidate(): void {
        throw new Error('Unexpected store invalidation');
      }
    };

    acceptHMRUpdate(usePreviousBoardStore, hot)({ useTaskBoardStore });
    const store = useTaskBoardStore();

    expect(store.currentProjectId).toBe(7);
    expect(store.selectedBoardId).toBe(42);
    expect(store.boardArchiveMode).toBe('active');
    expect(typeof store.setBoardArchiveMode).toBe('function');

    responses['/projects/7/boards?limit=1&offset=0&archive=archived'] = {
      items: [],
      total: 0,
      hasMore: false
    };
    responses['/projects/7/boards?limit=1&offset=0'] = {
      items: [],
      total: 0,
      hasMore: false
    };

    expect((await store.setBoardArchiveMode('archived')).ok).toBe(true);
    expect(store.boardArchiveMode).toBe('archived');
    expect(requestedPath).toContain('archive=archived');
    expect((await store.setBoardArchiveMode('active')).ok).toBe(true);
    expect(store.boardArchiveMode).toBe('active');
    expect(requestedPath).toBe('/projects/7/boards?limit=1&offset=0');
  });

  it('does not skip active boards while restoring a board outside the first page', async (): Promise<void> => {
    setActivePinia(createPinia());
    const store = useTaskBoardStore();
    store.currentProjectId = 1;
    store.boardArchiveMode = 'archived';
    store.boards = [
      {
        id: 9,
        title: 'Archived',
        createdAt: '',
        startDate: null,
        endDate: null,
        tasksCount: 1,
        isArchived: true
      }
    ];
    responses['/boards/9/restore'] = { id: 9, title: 'Restored' };
    responses['/projects/1/boards?limit=1&offset=0'] = {
      items: [{ id: 1, title: 'First' }],
      total: 3,
      limit: 1,
      offset: 0,
      hasMore: true
    };
    responses['/projects/1/boards?limit=100&offset=1'] = {
      items: [
        { id: 2, title: 'Second' },
        { id: 9, title: 'Restored' }
      ],
      total: 3,
      limit: 100,
      offset: 1,
      hasMore: false
    };
    responses['/boards/1'] = { id: 1, columns: [] };
    responses['/boards/9'] = { id: 9, columns: [] };

    const result = await store.restoreBoard(9);

    expect(result.ok).toBe(true);
    expect(store.boards.map(board => board.id)).toEqual([1, 2, 9]);
    expect(store.selectedBoardId).toBe(9);
    expect(store.boardArchiveMode).toBe('active');
    expect(store.boardsHasMore).toBe(false);
  });
  it('keeps active tasks as the backward-compatible default', async (): Promise<void> => {
    await useBoardApi().fetchColumnTasksPage(42, createQuery());
    const url = new URL(requestedPath, 'http://board.test');

    expect(url.searchParams.has('archive')).toBe(false);
  });

  it('combines archived tasks with existing filters and paging', async (): Promise<void> => {
    await useBoardApi().fetchColumnTasksPage(
      42,
      createQuery({
        archive: 'archived',
        creatorIds: ['7', '15'],
        search: 'Archive',
        offset: 30
      })
    );
    const url = new URL(requestedPath, 'http://board.test');

    expect(url.searchParams.get('archive')).toBe('archived');
    expect(url.searchParams.get('creatorIds')).toBe('7,15');
    expect(url.searchParams.get('offset')).toBe('30');
  });

  it('loads the archived boards of the current project', async (): Promise<void> => {
    await useBoardApi().fetchProjectBoardsPage(7, 10, 20, 'archived');
    const url = new URL(requestedPath, 'http://board.test');

    expect(url.pathname).toBe('/projects/7/boards');
    expect(url.searchParams.get('archive')).toBe('archived');
    expect(url.searchParams.get('offset')).toBe('20');
  });

  it('uses the dedicated board restoration action', async (): Promise<void> => {
    await useBoardApi().restoreBoard(20);

    expect(requestedPath).toBe('/boards/20/restore');
  });

  it('uses the dedicated task restoration action', async (): Promise<void> => {
    await useBoardApi().restoreTask(42);

    expect(requestedPath).toBe('/tasks/42/restore');
  });
});

describe('board creator filter request', () => {
  beforeEach(() => {
    requestedPath = '';
  });

  it('sends all selected creators alongside the existing filters', async () => {
    await useBoardApi().fetchColumnTasksPage(
      42,
      createQuery({
        creatorIds: ['7', '15'],
        assigneeIds: ['22'],
        priorities: ['high'],
        tagIds: ['3'],
        search: 'Задача'
      })
    );

    const url = new URL(requestedPath, 'http://board.test');

    expect(url.pathname).toBe('/columns/42/tasks');
    expect(url.searchParams.get('creatorIds')).toBe('7,15');
    expect(url.searchParams.get('assigneeIds')).toBe('22');
    expect(url.searchParams.get('priorities')).toBe('high');
    expect(url.searchParams.get('tagIds')).toBe('3');
    expect(url.searchParams.get('search')).toBe('Задача');
  });

  it('does not send a creator filter when selection is cleared', async () => {
    await useBoardApi().fetchColumnTasksPage(42, createQuery());

    const url = new URL(requestedPath, 'http://board.test');

    expect(url.searchParams.has('creatorIds')).toBe(false);
  });

  it('preserves paging and the subtask mode with several creators', async () => {
    await useBoardApi().fetchColumnTasksPage(
      42,
      createQuery({
        creatorIds: ['7', '15'],
        offset: 30,
        includeSubtasks: true
      })
    );

    const url = new URL(requestedPath, 'http://board.test');

    expect(url.searchParams.get('creatorIds')).toBe('7,15');
    expect(url.searchParams.get('limit')).toBe('30');
    expect(url.searchParams.get('offset')).toBe('30');
    expect(url.searchParams.get('includeSubtasks')).toBe('true');
  });
});
