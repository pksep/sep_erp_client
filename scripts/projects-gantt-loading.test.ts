import { describe, expect, it, mock } from 'bun:test';
import { effectScope, nextTick, ref } from 'vue';
import type { IBoardProjectItem } from '../src/stores/task-board-projects';
import type {
  IGanttData,
  IGanttDataSource,
  IGanttProjectSnapshot
} from '../src/views/TaskBoard/interface/projects-gantt';
import { getGanttRows } from '../src/views/TaskBoard/utils/projects-gantt';

// Изолируем только транспорт импортированного store; проверяется настоящая загрузка Ганта.
mock.module('../src/api/board', () => ({
  default: (): object => ({}),
  ensureBoardPayloadWithinLimit: (): void => {},
  extractBoardApiError: (): string => 'Test error'
}));

const { useProjectsGanttData } = await import(
  '../src/views/TaskBoard/composables/useProjectsGanttData'
);

/** Создаёт доступный проект без рабочего окружения. */
function project(id: number): IBoardProjectItem {
  return {
    id,
    title: `Project ${id}`,
    prefix: `P${id}`,
    createdById: 1,
    membersCount: 1,
    membersIds: ['1'],
    createdAt: '2026-10-07',
    isFavorite: false,
    description: '',
    tags: [],
    taskAttributeDefinitions: []
  };
}

/** Формирует лёгкую выдачу в заданном сервером порядке. */
function snapshot(ids: number[]): IGanttProjectSnapshot {
  return {
    total: ids.length,
    items: ids.map(id => ({
      id,
      taskNumber: id,
      title: `Task ${id}`,
      priority: 'high',
      startDate: '2026-10-01T00:00:00Z',
      dueDate: '2026-10-05T00:00:00Z',
      columnId: 20,
      boardId: 10,
      columnStatus: 'completed',
      columnColor: 'var(--calendar-pink-stroke)',
      createdById: 1,
      order: id,
      updatedAt: '2026-10-07T00:00:00Z',
      assignees: [{ userId: 7 }]
    }))
  };
}

/** Управляет завершением сетевого ответа без таймеров и рабочей базы. */
function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(accept => {
    resolve = accept;
  });

  return { promise, resolve };
}

/** Дожидается Vue-watch и цепочек ответов ограниченной очереди. */
async function settle(): Promise<void> {
  for (let index = 0; index < 15; index += 1) await nextTick();
}

describe('Gantt lightweight loading', () => {
  it('keeps assignee-filtered tasks in the list and count even when their dates are not filled', async (): Promise<void> => {
    const scope = effectScope();
    const response = snapshot([3, 1, 2]);
    response.items[0].dueDate = null;
    response.items[1].startDate = '';
    response.items[1].dueDate = null;
    response.items[2].startDate = '';
    const calls: string[][] = [];
    const data = scope.run(() =>
      useProjectsGanttData({
        projects: () => [project(1)],
        assigneeIds: () => ['7'],
        sessionRevision: () => 0,
        onReset: (): void => {},
        fetchProject: async (_id, query) => {
          calls.push(query.assigneeIds);

          return { ok: true, data: response };
        }
      })
    )!;

    try {
      await settle();

      expect(calls).toEqual([['7']]);
      expect(data.projectStates[1].count).toBe(3);
      expect(data.projectStates[1].tasks.map(entry => entry.task.id)).toEqual([
        3, 1, 2
      ]);
      expect(data.projectStates[1].tasks[0].task.dueDate).toBeNull();
      expect(data.projectStates[1].tasks[1].task.dueDate).toBeNull();
      expect(
        getGanttRows([project(1)], data.expanded.value, data.projectStates).map(
          row => row.key
        )
      ).toEqual(['project-1', 'task-3', 'task-1', 'task-2']);
    } finally {
      scope.stop();
    }
  });

  it('uses one filtered request per project, at most two initial requests, and only counts for collapsed groups', async (): Promise<void> => {
    const scope = effectScope();
    const calls: { id: number; summaryOnly: boolean; assigneeIds: string[] }[] =
      [];
    let active = 0;
    let peak = 0;
    const fetchProject: IGanttDataSource['fetchProject'] = async (
      id,
      query
    ) => {
      calls.push({ id, ...query });
      active += 1;
      peak = Math.max(peak, active);
      await nextTick();
      active -= 1;

      return {
        ok: true,
        data: query.summaryOnly
          ? { items: [], total: id }
          : snapshot([id * 2, id])
      };
    };
    const data = scope.run(() =>
      useProjectsGanttData({
        projects: () => [1, 2, 3, 4, 5].map(project),
        assigneeIds: () => ['7', '8'],
        sessionRevision: () => 0,
        onReset: (): void => {},
        fetchProject
      })
    )!;

    try {
      await settle();
      expect(calls).toEqual(
        [1, 2, 3, 4, 5].map(id => ({
          id,
          summaryOnly: id > 2,
          assigneeIds: ['7', '8']
        }))
      );
      expect(peak).toBe(2);
      expect(data.projectStates[1].tasks.map(entry => entry.task.id)).toEqual([
        2, 1
      ]);
      expect(data.projectStates[1].tasks[0].columnStatus).toBe('completed');
      expect(data.projectStates[1].tasks[0].columnColor).toBe(
        'var(--calendar-pink-stroke)'
      );
      expect(data.projectStates[3]).toMatchObject({
        count: 3,
        loaded: false,
        tasks: []
      });

      data.expanded.value.add(3);
      await data.loadProject(3);
      expect(calls.at(-1)?.summaryOnly).toBe(false);
      expect(data.projectStates[3]).toMatchObject({ loaded: true, count: 2 });
      await data.loadProject(3);
      expect(calls).toHaveLength(6);
    } finally {
      scope.stop();
    }
  });

  it('does not download all tasks while Me is unresolved, but supports clearing the filter', async (): Promise<void> => {
    const scope = effectScope();
    const assignees = ref(['gantt:self']);
    const calls: string[][] = [];
    const data = scope.run(() =>
      useProjectsGanttData({
        projects: () => [project(1)],
        assigneeIds: () => assignees.value,
        sessionRevision: () => 0,
        onReset: (): void => {},
        fetchProject: async (_id, query) => {
          calls.push(query.assigneeIds);

          return { ok: true, data: snapshot([1]) };
        }
      })
    )!;

    try {
      await settle();
      expect(calls).toHaveLength(0);
      expect(data.projectStates[1].tasks).toEqual([]);
      assignees.value = ['7'];
      await settle();
      expect(calls).toEqual([['7']]);
      assignees.value = [];
      await settle();
      expect(calls).toEqual([['7'], []]);
    } finally {
      scope.stop();
    }
  });

  it('ignores late old-filter responses and keeps the chosen expanded groups', async (): Promise<void> => {
    const scope = effectScope();
    const assignees = ref(['7']);
    const old = deferred<{ ok: boolean; data: IGanttProjectSnapshot }>();
    const data = scope.run(() =>
      useProjectsGanttData({
        projects: () => [project(1)],
        assigneeIds: () => assignees.value,
        sessionRevision: () => 0,
        onReset: (): void => {},
        fetchProject: async (_id, query) =>
          query.assigneeIds.includes('7')
            ? old.promise
            : { ok: true, data: { items: [], total: 9 } }
      })
    )!;

    try {
      data.expanded.value.delete(1);
      assignees.value = ['8'];
      await settle();
      expect(data.expanded.value.has(1)).toBe(false);
      const latest = data.projectStates[1];
      old.resolve({ ok: true, data: snapshot([7]) });
      await settle();
      expect(data.projectStates[1]).toBe(latest);
      expect(data.projectStates[1].tasks).toEqual([]);
      expect(data.projectStates[1].count).toBe(9);
    } finally {
      scope.stop();
    }
  });

  it('rejects an old account response and a response after disposal', async (): Promise<void> => {
    const scope = effectScope();
    const session = ref(0);
    const answers = [
      deferred<{ ok: boolean; data: IGanttProjectSnapshot }>(),
      deferred<{ ok: boolean; data: IGanttProjectSnapshot }>()
    ];
    let call = 0;
    const data = scope.run(() =>
      useProjectsGanttData({
        projects: () => [project(1)],
        assigneeIds: () => ['7'],
        sessionRevision: () => session.value,
        onReset: (): void => {},
        fetchProject: () => answers[call++].promise
      })
    )!;

    session.value += 1;
    await settle();
    answers[0].resolve({ ok: true, data: snapshot([1]) });
    await settle();
    expect(data.projectStates[1].tasks).toEqual([]);
    scope.stop();
    answers[1].resolve({ ok: true, data: snapshot([2]) });
    await settle();
    expect(data.projectStates[1].tasks).toEqual([]);
  });

  it('loads cards if a group is expanded while its count is in flight', async (): Promise<void> => {
    const scope = effectScope();
    const summary = deferred<{ ok: boolean; data: IGanttProjectSnapshot }>();
    const calls: boolean[] = [];
    const data = scope.run(() =>
      useProjectsGanttData({
        projects: () => [1, 2, 3].map(project),
        assigneeIds: () => ['7'],
        sessionRevision: () => 0,
        onReset: (): void => {},
        fetchProject: async (id, query) => {
          if (id !== 3) return { ok: true, data: snapshot([id]) };
          calls.push(query.summaryOnly);

          return query.summaryOnly
            ? summary.promise
            : { ok: true, data: snapshot([3]) };
        }
      })
    )!;

    try {
      await settle();
      data.expanded.value.add(3);
      await data.loadProject(3);
      summary.resolve({ ok: true, data: { items: [], total: 1 } });
      await settle();
      expect(calls).toEqual([true, false]);
      expect(data.projectStates[3]).toMatchObject({
        loading: false,
        loaded: true,
        count: 1
      });
      expect(data.projectStates[3].tasks[0].task.id).toBe(3);
    } finally {
      scope.stop();
    }
  });

  it('keeps a previous snapshot on refresh failure and permits retry without saving tasks', async (): Promise<void> => {
    const scope = effectScope();
    let failed = false;
    const fetchProject: IGanttDataSource['fetchProject'] = async () => {
      if (failed) throw new Error('Offline');

      return { ok: true, data: snapshot([3]) };
    };
    const data: IGanttData = scope.run(() =>
      useProjectsGanttData({
        projects: () => [project(1)],
        assigneeIds: () => ['7'],
        sessionRevision: () => 0,
        onReset: (): void => {},
        fetchProject
      })
    )!;

    try {
      await settle();
      failed = true;
      await data.loadProject(1, true, true);
      expect(data.projectStates[1]).toMatchObject({
        error: true,
        loading: false
      });
      expect(data.projectStates[1].tasks[0].task.id).toBe(3);
      failed = false;
      await data.loadProject(1);
      expect(data.projectStates[1].error).toBe(false);
    } finally {
      scope.stop();
    }
  });
});
