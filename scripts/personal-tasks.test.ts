import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { compileTemplate, parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import { computed, effectScope, reactive, ref, watch } from 'vue';
import { normalizeColumnStatus } from '../src/views/TaskBoard/utils/column-status';
import type {
  IPersonalTaskList,
  IPersonalTaskPage,
  IPersonalTaskQuery,
  TPersonalTaskScope
} from '../src/views/TaskBoard/interface/personal-task';
import type {
  IPersonalTasksHarness,
  IPersonalTasksSectionHarness
} from './interface/personal-tasks';
import type { ITaskBoardTask } from '../src/stores/task-board';

/** Исполняет настоящую загрузку, подменяя только сеть и жизненный цикл экрана. */
function harness(kind: TPersonalTaskScope = 'created'): IPersonalTasksHarness {
  const source = readFileSync(
    'src/views/TaskBoard/composables/usePersonalTaskList.ts',
    'utf8'
  )
    .replace(/\r\n/g, '\n')
    .replace(/^import[\s\S]*?;\n/gm, '')
    .replace('export function', 'function');
  const code = ts.transpileModule(
    `${source}\nusePersonalTaskList(kind, query);`,
    {
      compilerOptions: { target: ts.ScriptTarget.ES2022 }
    }
  ).outputText;
  const auth = reactive({ _sessionRevision: 1 });
  const board = reactive({ taskSnapshotRevision: 0, columnCatalogRevision: 0 });
  const route = reactive<IPersonalTasksHarness['route']>({ query: {} });
  const query = ref<IPersonalTaskQuery>({});
  const requests: IPersonalTasksHarness['requests'] = [];
  const pending: ((result: {
    ok: boolean;
    data: IPersonalTaskPage;
  }) => void)[] = [];
  const errors: string[] = [];
  let unmount = (): void => {};
  const scope = effectScope();
  const list: IPersonalTaskList = scope.run(() =>
    runInNewContext(code, {
      kind,
      query,
      ref,
      normalizeColumnStatus,
      reactive,
      watch,
      useAuthStore: () => auth,
      useTaskBoardStore: () => board,
      useRoute: () => route,
      useBoardApi: () => ({
        fetchPersonalTasks: (
          selected: string,
          offset: number,
          _limit: number,
          options: IPersonalTaskQuery
        ): Promise<{ ok: boolean; data: IPersonalTaskPage }> => {
          requests.push({
            scope: selected,
            offset,
            ...options
          });

          return new Promise(resolve => pending.push(resolve));
        }
      }),
      useBoardNotifications: () => ({
        showError: (error: string): void => {
          errors.push(error);
        }
      }),
      extractBoardApiError: (): string => 'Не удалось получить задачи',
      mapTaskBoardTask: (
        task: Record<string, unknown>
      ): Record<string, unknown> => task,
      onUnmounted: (callback: () => void): void => {
        unmount = callback;
      }
    })
  );

  return {
    list,
    auth,
    board,
    route,
    query,
    requests,
    errors,
    scope,
    unmount: (): void => unmount(),
    resolve: (page: IPersonalTaskPage, ok = true): void => {
      pending.shift()!({ ok, data: page });
    }
  };
}

/** Дожидается только микрозадач обработчика HTTP, без таймеров и сети. */
async function flush(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

describe('personal task lists', () => {
  for (const kind of ['created', 'assigned'] as const) {
    it(`keeps the ${kind} list on modal navigation and refreshes once after edits`, async (): Promise<void> => {
      const test = harness(kind);
      test.resolve({
        items: [{ task: { id: 1 }, projectId: 3, projectPrefix: 'P' }],
        offset: 1,
        hasMore: true
      });
      await flush();
      const row = test.list.state.items[0];

      test.route.query.task = '1';
      await flush();
      delete test.route.query.task;
      await flush();
      expect(test.requests).toHaveLength(1);
      expect(test.list.state.items[0]).toBe(row);
      expect(test.list.state.offset).toBe(1);

      test.route.query.task = '1';
      test.board.taskSnapshotRevision += 1;
      await flush();
      test.route.query.task = '2';
      test.board.columnCatalogRevision += 1;
      await flush();
      expect(test.requests).toHaveLength(1);
      expect(test.list.state.items[0]).toBe(row);

      delete test.route.query.task;
      await flush();
      expect(test.requests).toHaveLength(2);
      expect(test.requests[1]).toEqual({ scope: kind, offset: 0 });
      test.resolve({ items: [], offset: 0, hasMore: false });
      await flush();
      expect(test.list.state.items).toEqual([]);
      test.scope.stop();
    });
  }

  it('resets pagination on a filter change and rejects the previous response', async (): Promise<void> => {
    const test = harness();
    const filters = {
      columnIds: [1, 2],
      projectIds: [3, 4],
      assigneeIds: [5, 6]
    };
    test.query.value = filters;
    expect(test.requests.at(-1)).toEqual({
      scope: 'created',
      offset: 0,
      ...filters
    });
    test.resolve({
      items: [{ task: { id: 1 }, projectId: 1, projectPrefix: 'OLD' }],
      offset: 1,
      hasMore: false
    });
    await flush();
    expect(test.list.state.items).toEqual([]);
    test.resolve({
      items: [
        {
          task: { id: 2 },
          projectId: 1,
          projectPrefix: 'NEW',
          columnStatus: 'completed',
          subtaskCounter: { total: 8, completed: 3 }
        }
      ],
      total: 61,
      offset: 1,
      hasMore: true
    });
    await flush();
    expect(test.list.state.total).toBe(61);
    expect(test.list.state.items[0].columnStatus).toBe('completed');
    expect(test.list.state.items[0].subtaskCounter).toEqual({
      total: 8,
      completed: 3
    });
    const pending = test.list.loadMore();
    expect(test.requests.at(-1)).toEqual({
      scope: 'created',
      offset: 1,
      ...filters
    });
    test.resolve({ items: [], offset: 1, hasMore: false });
    await pending;
    test.query.value = {};
    expect(test.list.state.total).toBeNull();
    expect(test.requests.at(-1)).toEqual({ scope: 'created', offset: 0 });
    test.resolve({ items: [], offset: 0, hasMore: false });
    await flush();
    expect(test.list.state.total).toBeNull();
    test.query.value = { sort: { field: 'startDate', descending: true } };
    expect(test.requests.at(-1)).toEqual({
      scope: 'created',
      offset: 0,
      sort: { field: 'startDate', descending: true }
    });
    test.scope.stop();
  });
  it('opens the canonical modal route without reading the feed or leaving projects', async (): Promise<void> => {
    const source = parse(
      readFileSync('src/views/TaskBoard/ProjectsPage.vue', 'utf8')
    ).descriptor.scriptSetup!.content;
    const start = source.indexOf('async function openPersonalTask(');
    const end = source.indexOf('watch([', start);
    const queries: Record<string, string>[] = [];
    const open: (item: {
      projectId: number;
      task: { id: number };
    }) => Promise<void> = runInNewContext(
      ts.transpileModule(`${source.slice(start, end)}\nopenPersonalTask;`, {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }).outputText,
      {
        pendingActivityRead: { taskId: 99 },
        route: { query: { view: 'main', retained: 'value' } },
        router: {
          push: async (location: {
            query: Record<string, string>;
          }): Promise<void> => {
            queries.push(location.query);
          }
        }
      }
    );
    await open({ projectId: 8, task: { id: 42 } });
    expect(queries).toEqual([
      { view: 'main', retained: 'value', taskProject: '8', task: '42' }
    ]);
  });

  it('loads near the internal viewport edge but never while collapsed or below the screen', async (): Promise<void> => {
    const source = parse(
      readFileSync('src/views/TaskBoard/ProjectsTasksSection.vue', 'utf8')
    ).descriptor.scriptSetup!.content;
    const start = source.indexOf('async function loadVisiblePage(');
    const end = source.indexOf('/** После', start);
    let loads = 0;
    const details = { open: false };
    let top = 500;
    const check: () => Promise<void> = runInNewContext(
      ts.transpileModule(`${source.slice(start, end)}\nloadVisiblePage;`, {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }).outputText,
      {
        nextTick: async (): Promise<void> => {},
        state: { loading: false },
        loadMore: async (): Promise<void> => {
          loads += 1;
        },
        sentinel: {
          value: {
            closest: (selector: string): object | null =>
              selector === 'details'
                ? details
                : selector === '.projects-page'
                  ? {
                      getBoundingClientRect: (): object => ({
                        top: 0,
                        bottom: 300
                      })
                    }
                  : null,
            getBoundingClientRect: (): object => ({ top, bottom: top + 1 })
          }
        }
      }
    );
    await check();
    expect(loads).toBe(0);
    details.open = true;
    await check();
    expect(loads).toBe(0);
    top = 320;
    await check();
    expect(loads).toBe(1);
    expect(source).toContain(
      "root: sentinel.value?.closest('.projects-page') ?? null"
    );
  });

  it('places both collapsible task lists after the unified projects list', (): void => {
    const page = readFileSync('src/views/TaskBoard/ProjectsPage.vue', 'utf8');
    expect(page.indexOf('scope="created"')).toBeGreaterThan(
      page.indexOf('</YAccordion>')
    );
    expect(page.indexOf('scope="assigned"')).toBeGreaterThan(
      page.indexOf('scope="created"')
    );
    const sections = [...page.matchAll(/<ProjectsTasksSection\s[\s\S]*?\/>/g)];
    expect(
      sections.map(([section]) => ({
        scope: section.match(/scope="([^"]+)"/)?.[1],
        title: section.match(/title="([^"]+)"/)?.[1]
      }))
    ).toEqual([
      { scope: 'created', title: 'Задачи, созданные мной' },
      { scope: 'assigned', title: 'Задачи для меня' }
    ]);
    const component = readFileSync(
      'src/views/TaskBoard/ProjectsTasksSection.vue',
      'utf8'
    );
    const { descriptor } = parse(component);
    expect(
      compileTemplate({
        filename: 'ProjectsTasksSection.vue',
        id: 'personal',
        source: descriptor.template!.content
      }).errors
    ).toEqual([]);
    expect(component).toContain('<details');
    expect(component).toContain('<YTable');
    expect(component).toContain('<YHeadTableRow>');
    expect(component).toContain('<YTableRow');
    expect(component).toContain('ColumnFilter');
    expect(component).toContain('ProjectFilter');
    expect(component).toContain('AssigneeFilter');
    expect(component.indexOf('v-for="filter in filterGroups"')).toBeLessThan(
      component.indexOf('<YTable')
    );
    expect(component).toContain('<YSkeleton');
    expect(component).not.toContain('<Loader');
    expect(page).toContain('taskProject: String(item.projectId)');
    expect(page).toContain('task: String(item.task.id)');
  });

  it('fetches only its own scope, rejects concurrent requests and follows server page offset', async (): Promise<void> => {
    const test = harness('assigned');
    expect(test.requests).toEqual([{ scope: 'assigned', offset: 0 }]);
    await test.list.loadMore();
    expect(test.requests.length).toBe(1);
    test.resolve({
      items: [{ task: { id: 5 }, projectId: 1, projectPrefix: 'ONE' }],
      offset: 50,
      hasMore: true
    });
    await flush();
    const next = test.list.loadMore();
    expect(test.list.state.items.length).toBe(1);
    expect(test.requests.at(-1)).toEqual({ scope: 'assigned', offset: 50 });
    test.resolve({
      items: [
        { task: { id: 5 }, projectId: 1, projectPrefix: 'ONE' },
        { task: { id: 6 }, projectId: 2, projectPrefix: 'TWO' }
      ],
      offset: 100,
      hasMore: false
    });
    await next;
    expect(test.list.state.items.map(item => item.task.id)).toEqual([5, 6]);
    await test.list.loadMore();
    expect(test.requests.length).toBe(2);
    test.scope.stop();
  });

  it('never inserts late responses or errors from a previous account', async (): Promise<void> => {
    const test = harness();
    test.auth._sessionRevision += 1;
    expect(test.requests.length).toBe(2);
    test.resolve(
      {
        items: [{ task: { id: 99 }, projectId: 1, projectPrefix: 'OLD' }],
        offset: 1,
        hasMore: false
      },
      false
    );
    await flush();
    expect(test.list.state.items.length).toBe(0);
    expect(test.errors).toEqual([]);
    expect(test.list.state.loading).toBe(true);
    test.resolve({ items: [], offset: 0, hasMore: false });
    await flush();
    expect(test.list.state.loading).toBe(false);
    test.scope.stop();
  });

  it('keeps loaded rows on an error, uses a standard notification and stops after unmount', async (): Promise<void> => {
    const test = harness();
    test.resolve({
      items: [{ task: { id: 1 }, projectId: 1, projectPrefix: 'ONE' }],
      offset: 1,
      hasMore: true
    });
    await flush();
    const next = test.list.loadMore();
    test.resolve({ items: [], offset: 0, hasMore: false }, false);
    await next;
    expect(test.list.state.items.length).toBe(1);
    expect(test.errors).toEqual(['Не удалось получить задачи']);
    expect(test.list.state.failed).toBe(true);
    test.auth._sessionRevision += 1;
    test.unmount();
    test.resolve({ items: [], offset: 0, hasMore: false });
    await flush();
    expect(test.list.state.initialized).toBe(false);
    test.scope.stop();
  });

  it('reflects edited dates/assignees, preserves null dates last and hides inaccessible or archived tasks', (): void => {
    const source = parse(
      readFileSync('src/views/TaskBoard/ProjectsTasksSection.vue', 'utf8')
    ).descriptor.scriptSetup!.content;
    const start = source.indexOf('const visibleItems =');
    const end = source.indexOf('/** Сохраняет', start);
    const task = (id: number, dueDate: Date | null): ITaskBoardTask => ({
      id,
      dueDate,
      taskNumber: id,
      title: 'Task',
      createdById: 1,
      description: '',
      assigneeIds: ['1'],
      priority: '',
      tags: [],
      startDate: new Date(),
      customAttributeValues: {},
      approvalStatus: '',
      columnId: 1,
      parentTaskId: null,
      order: 0
    });
    const state = reactive({
      items: [
        task(3, null),
        task(2, new Date('2026-10-15')),
        task(1, new Date('2026-10-15')),
        task(4, null)
      ].map(value => ({
        task: value,
        projectId: value.id === 4 ? 2 : 1,
        projectPrefix: 'ONE'
      }))
    });
    const board = reactive({ tasks: [] as ITaskBoardTask[], columns: [] });
    const result: IPersonalTasksSectionHarness = runInNewContext(
      ts.transpileModule(`${source.slice(start, end)}\n({ visibleItems });`, {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }).outputText,
      {
        computed,
        selectedFilters: ref({
          columnIds: [],
          projectIds: [],
          assigneeIds: []
        }),
        activeSort: ref({ field: 'dueDate', descending: false }),
        state,
        board,
        props: { scope: 'assigned' },
        projects: { value: [{ id: 1 }] },
        usersOptions: { value: [] },
        auth: { getAuth: { tabel: '001' } },
        getGanttSelfUser: () => ({ key: '1' })
      }
    );
    expect(Array.from(result.visibleItems.value, item => item.task.id)).toEqual(
      [1, 2, 3]
    );
    board.tasks.push({ ...task(2, new Date('2026-10-01')) });
    expect(Array.from(result.visibleItems.value, item => item.task.id)).toEqual(
      [2, 1, 3]
    );
    state.items[1].task.updatedAt = '2026-10-13T12:00:00Z';
    board.tasks[0].updatedAt = '2026-10-13T11:00:00Z';
    expect(Array.from(result.visibleItems.value, item => item.task.id)).toEqual(
      [1, 2, 3]
    );
    board.tasks[0].updatedAt = '2026-10-13T13:00:00Z';
    board.tasks[0].assigneeIds = ['9'];
    expect(Array.from(result.visibleItems.value, item => item.task.id)).toEqual(
      [1, 3]
    );
    board.tasks.push({ ...task(1, null), isArchived: true });
    expect(Array.from(result.visibleItems.value, item => item.task.id)).toEqual(
      [3]
    );
  });
});
