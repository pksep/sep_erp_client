import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import type { IBoardReconciliationHarness } from './interface/board-reconciliation';

/** Исполняет настоящие планировщик, подписки и жизненный цикл ProjectPage с управляемыми часами. */
function boardHarness(): IBoardReconciliationHarness {
  const source = readFileSync(
    new URL('../src/views/TaskBoard/ProjectPage.vue', import.meta.url),
    'utf8'
  ).replace(/\r\n/g, '\n');
  const script = parse(source).descriptor.scriptSetup?.content;
  if (!script) throw new Error('ProjectPage script missing');

  const ast = ts.createSourceFile(
    'ProjectPage.ts',
    script,
    ts.ScriptTarget.Latest,
    true
  );
  const socketBlock = script.slice(
    script.indexOf('const boardSocket = useBoardSocket();'),
    script.indexOf('watch(\n  () => taskBoardStore.taskMembershipRevision')
  );
  const lifecycle = ast.statements
    .filter(
      node =>
        (ts.isFunctionDeclaration(node) &&
          node.name?.text === 'setupWsHandlers') ||
        (ts.isExpressionStatement(node) &&
          ts.isCallExpression(node.expression) &&
          ['onMounted', 'onUnmounted'].includes(
            node.expression.expression.getText(ast)
          ))
    )
    .map(node => node.getText(ast))
    .join('\n');
  const requests: IBoardReconciliationHarness['requests'] = {
    connection: 0,
    structure: 0,
    columns: 0,
    commentTotals: [],
    users: 0,
    openTasks: 0
  };
  const visibleCard = { id: 5, commentsCount: 2 };
  const connection: IBoardReconciliationHarness['connection'] = {
    value: 'connected'
  };
  const intervals = new Map<number, () => void>();
  const timeouts = new Map<number, () => Promise<void>>();
  const listeners = new Map<string, () => void>();
  const delays: number[] = [];
  let timerId = 0;
  let mount = async (): Promise<void> => {};
  let unmount = (): void => {};
  let restore = (): void => {};
  const ignore = (): void => {};
  const document = {
    visibilityState: 'visible',
    addEventListener(name: string, callback: () => void): void {
      listeners.set(name, callback);
    },
    removeEventListener(name: string): void {
      listeners.delete(name);
    }
  };
  const socket = {
    connectionState: connection,
    connect(): void {
      requests.connection += 1;
    },
    onTaskCreated: ignore,
    onTaskUpdated: ignore,
    onTaskDeleted: ignore,
    onTaskMoved: ignore,
    onTaskRelocated: ignore,
    onColumnCreated: ignore,
    onColumnUpdated: ignore,
    onColumnDeleted: ignore,
    onColumnReordered: ignore,
    onUserAvailabilityChanged: ignore,
    onConnectionRestored(callback: () => void): void {
      restore = callback;
    }
  };

  runInNewContext(
    ts.transpileModule(`${socketBlock}\n${lifecycle}`, {
      compilerOptions: { target: ts.ScriptTarget.ES2022 }
    }).outputText,
    {
      useBoardSocket: (): typeof socket => socket,
      useBoardConnectionNotification: ignore,
      state: { isInitialLoading: false, isBoardLoading: false },
      selectedBoardId: { value: 7 },
      projectId: { value: 1 },
      boardColumns: { value: [{ id: 42 }] },
      visibleTasksByColumn: { value: new Map([[42, [visibleCard]]]) },
      boardLinkApi: {
        async fetchTaskCommentTotals(taskIds: number[]): Promise<{
          ok: boolean;
          data: {
            taskIds: number[];
            tasks: { taskId: number; total: number }[];
          };
        }> {
          requests.commentTotals.push(taskIds);

          return { ok: true, data: { taskIds, tasks: [] } };
        }
      },
      columnCapacities: { 42: 1 },
      getColumnPageState: (): { loaded: number } => ({ loaded: 1 }),
      getTaskQueryFilters: (): Record<string, never> => ({}),
      taskBoardStore: {
        async refreshBoardStructure(): Promise<{ ok: boolean }> {
          requests.structure += 1;
          return { ok: true };
        },
        async reloadVisibleColumns(): Promise<{ ok: boolean }> {
          requests.columns += 1;
          return { ok: true };
        },
        async loadUsers(): Promise<void> {
          requests.users += 1;
        }
      },
      async refreshOpenTasks(): Promise<void> {
        requests.openTasks += 1;
      },
      async nextTick(): Promise<void> {},
      async fillColumnViewport(): Promise<void> {},
      async loadProjectPage(): Promise<void> {},
      onMounted(callback: () => Promise<void>): void {
        mount = callback;
      },
      onUnmounted(callback: () => void): void {
        unmount = callback;
      },
      setInterval(callback: () => void, delay: number): number {
        delays.push(delay);
        intervals.set(++timerId, callback);
        return timerId;
      },
      clearInterval(id: number): void {
        intervals.delete(id);
      },
      setTimeout(callback: () => Promise<void>): number {
        timeouts.set(++timerId, callback);
        return timerId;
      },
      clearTimeout(id: number): void {
        timeouts.delete(id);
      },
      document,
      window: document,
      console,
      taskLinkRequestId: 0,
      taskOpenRequestId: 0,
      props: { modalOnly: false },
      stopDragScroll: ignore,
      closeColumnMenu: ignore,
      viewportResizeObserver: null,
      searchDebounceTimer: null
    }
  );

  return {
    requests,
    visibleCard,
    connection,
    document,
    delays,
    mount: () => mount(),
    unmount: () => unmount(),
    restore: () => restore(),
    dispatch(name): void {
      listeners.get(name)?.();
    },
    tick(): void {
      intervals.forEach(callback => callback());
    },
    async flush(): Promise<void> {
      const pending = [...timeouts.values()];
      timeouts.clear();
      for (const callback of pending) await callback();
    }
  };
}

describe('board background reconciliation', () => {
  it('refreshes visible comment totals without reloading columns at idle ticks', async (): Promise<void> => {
    const board = boardHarness();
    await board.mount();
    expect(board.delays).toEqual([30000]);
    for (let tick = 0; tick < 5; tick += 1) {
      board.tick();
      await board.flush();
    }
    expect(board.requests).toEqual({
      connection: 1,
      structure: 0,
      columns: 0,
      commentTotals: [[5], [5], [5], [5], [5]],
      users: 0,
      openTasks: 0
    });
    expect(board.visibleCard.commentsCount).toBe(0);
  });

  it.each(['connecting', 'reconnecting', 'disconnected'] as const)(
    'keeps a bounded fallback while %s',
    async state => {
      const board = boardHarness();
      await board.mount();
      board.connection.value = state;
      board.tick();
      board.tick();
      await board.flush();
      expect(board.requests.structure).toBe(1);
      expect(board.requests.columns).toBe(1);
      expect(board.requests.users).toBe(1);
      expect(board.requests.openTasks).toBe(1);

      board.connection.value = 'connected';
      board.tick();
      await board.flush();
      expect(board.requests.columns).toBe(1);
      expect(board.requests.commentTotals).toEqual([[5]]);
    }
  );

  it('does not poll a hidden tab, then reconciles on returning and on reconnect', async (): Promise<void> => {
    const board = boardHarness();
    await board.mount();
    board.connection.value = 'disconnected';
    board.document.visibilityState = 'hidden';
    board.tick();
    await board.flush();
    expect(board.requests.columns).toBe(0);
    expect(board.requests.commentTotals).toEqual([]);

    board.document.visibilityState = 'visible';
    board.connection.value = 'connected';
    board.dispatch('visibilitychange');
    await board.flush();
    expect(board.requests.columns).toBe(1);

    board.restore();
    await board.flush();
    expect(board.requests.columns).toBe(2);
    expect(board.requests.openTasks).toBe(2);
  });

  it('retains online recovery and releases pending work when the page closes', async (): Promise<void> => {
    const board = boardHarness();
    await board.mount();
    board.dispatch('online');
    await board.flush();
    expect(board.requests.columns).toBe(1);

    board.connection.value = 'disconnected';
    board.tick();
    board.unmount();
    board.tick();
    board.dispatch('online');
    await board.flush();
    expect(board.requests.columns).toBe(1);
  });
});
