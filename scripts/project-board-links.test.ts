import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import type { LocationQuery } from 'vue-router';
import type {
  IBoardLinkTestMethods,
  IBoardLinkTestRecord,
  IBoardLinkTestHarness
} from './interface/project-board-links';

// Выполняем реальные обработчики страницы; сеть и store заменены управляемым локальным окружением.
const { descriptor } = parse(
  readFileSync(
    new URL('../src/views/TaskBoard/ProjectPage.vue', import.meta.url),
    'utf8'
  )
);
const source = ts.createSourceFile(
  'ProjectPage.ts',
  descriptor.scriptSetup!.content,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TS
);
const names = ['getRouteBoardId', 'replaceBoardQuery', 'openBoardFromRoute'];
const statements = source.statements.filter(
  statement =>
    ts.isVariableStatement(statement) &&
    statement.declarationList.declarations.some(declaration =>
      names.includes(declaration.name.getText(source))
    )
);
expect(statements).toHaveLength(names.length);
const compiled = ts.transpileModule(
  statements.map(statement => statement.getText(source)).join('\n'),
  {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS
    }
  }
).outputText;

/** Подключает настоящие обработчики к списку доступных досок и маршруту. */
function createHarness(
  query: LocationQuery = { board: '70', title: 'Проект', view: 'list' },
  target: IBoardLinkTestRecord | null = { id: 70, projectId: 1 }
): IBoardLinkTestHarness {
  const route = { query };
  const projectId = { value: 1 };
  const selectedBoardId = { value: 9 as number | null };
  const boards = { value: [{ id: 9, projectId: 1 }] as IBoardLinkTestRecord[] };
  const props = { modalOnly: false };
  const state = { isInitialLoading: false };
  const isResolvingBoardLink = { value: false };
  const messages: string[] = [];
  const calls: string[] = [];
  const filterState = { archive: 'active' };
  const store = {
    boardArchiveMode: 'active',
    async setBoardArchiveMode(mode: string): Promise<{ ok: boolean }> {
      calls.push(`archive:${mode}`);
      store.boardArchiveMode = mode;

      return { ok: true };
    },
    async loadAllBoards(): Promise<{ ok: boolean }> {
      calls.push('loadAll');
      if (target) boards.value.push(target);

      return { ok: true };
    }
  };
  const api = {
    async fetchBoard(
      id: number
    ): Promise<{ ok: boolean; data: IBoardLinkTestRecord | null }> {
      calls.push(`fetch:${id}`);

      return { ok: target !== null, data: target };
    }
  };
  const methods: IBoardLinkTestMethods = runInNewContext(
    `${compiled}\n({${names.join(',')}})`,
    {
      route,
      projectId,
      selectedBoardId,
      isArchiveOverview: {
        get value(): boolean {
          return (
            store.boardArchiveMode === 'archived' &&
            selectedBoardId.value === null
          );
        }
      },
      toggleArchivedBoards: async (): Promise<void> => {
        await store.setBoardArchiveMode('archived');
        selectedBoardId.value = null;
      },
      boards,
      props,
      state,
      isResolvingBoardLink,
      filterState,
      boardLinkRequestId: 0,
      boardLinkApi: api,
      taskBoardStore: store,
      showWarning: (message: string): void => {
        messages.push(message);
      },
      showError: (message: string): void => {
        messages.push(message);
      },
      selectBoard: async (id: number): Promise<boolean> => {
        calls.push(`select:${id}`);
        selectedBoardId.value = id;

        return true;
      },
      router: {
        replace: async (next: { query: LocationQuery }): Promise<void> => {
          route.query = next.query;
        }
      }
    }
  );

  return {
    ...methods,
    route,
    projectId,
    selectedBoardId,
    boards,
    props,
    state,
    isResolvingBoardLink,
    messages,
    calls,
    filterState,
    api
  };
}

describe('project board links', () => {
  it('restores the project archive overview from its link without looking up a board ID', async (): Promise<void> => {
    const app = createHarness({ board: 'archive', task: '15' });
    await app.openBoardFromRoute();
    await app.replaceBoardQuery();

    expect(app.selectedBoardId.value).toBeNull();
    expect(app.calls).toEqual(['archive:archived']);
    expect(app.route.query).toEqual({ board: 'archive', task: '15' });
  });

  it('opens a board beyond the first page and preserves unrelated parameters', async () => {
    const app = createHarness();
    await app.openBoardFromRoute();
    await app.replaceBoardQuery();
    expect(app.selectedBoardId.value).toBe(70);
    expect(app.calls).toEqual(['fetch:70', 'loadAll', 'select:70']);
    expect(app.route.query).toEqual({
      board: '70',
      title: 'Проект',
      view: 'list'
    });
  });

  it('restores an archived board without restoring the board itself', async () => {
    const app = createHarness(
      { board: '80' },
      { id: 80, projectId: 1, deletedAt: '2026-01-01' }
    );
    await app.openBoardFromRoute();
    expect(app.calls).toEqual([
      'fetch:80',
      'archive:archived',
      'loadAll',
      'select:80'
    ]);
    expect(app.filterState.archive).toBe('archived');
  });

  it('does not select a board from a different project or without access', async () => {
    for (const target of [null, { id: 70, projectId: 2 }]) {
      const app = createHarness({ board: '70' }, target);
      await app.openBoardFromRoute();
      await app.replaceBoardQuery();
      expect(app.calls).toEqual(['fetch:70']);
      expect(app.messages).toHaveLength(1);
      expect(app.route.query.board).toBe('9');
    }
  });

  it('rejects malformed IDs without a request', async () => {
    for (const board of ['0', '-1', 'NaN', '1.5', '9e2', ['9', '70']]) {
      const app = createHarness({ board });
      await app.openBoardFromRoute();
      expect(app.calls).toEqual([]);
      expect(app.messages).toHaveLength(1);
    }
  });

  it('ignores a stale response after changing the target board', async () => {
    const app = createHarness();
    app.api.fetchBoard = async (): Promise<{
      ok: boolean;
      data: IBoardLinkTestRecord;
    }> => {
      app.route.query.board = '9';

      return { ok: true, data: { id: 70, projectId: 1 } };
    };
    await app.openBoardFromRoute();
    expect(app.selectedBoardId.value).toBe(9);
    expect(app.calls).toEqual([]);
  });

  it('does not replace the target with the temporary first board while loading', async () => {
    const app = createHarness();
    app.state.isInitialLoading = true;
    await app.replaceBoardQuery();
    expect(app.route.query.board).toBe('70');
    app.state.isInitialLoading = false;
    app.isResolvingBoardLink.value = true;
    await app.replaceBoardQuery();
    expect(app.route.query.board).toBe('70');
  });

  it('keeps task links and never adds board navigation to modal-only pages', async () => {
    const app = createHarness({ task: '63', view: 'gantt' });
    await app.replaceBoardQuery();
    expect(app.route.query).toEqual({ task: '63', view: 'gantt', board: '9' });
    app.props.modalOnly = true;
    app.route.query = { task: '63', board: '70' };
    await app.openBoardFromRoute();
    await app.replaceBoardQuery();
    expect(app.calls).toEqual([]);
    expect(app.route.query).toEqual({ task: '63', board: '70' });
  });
});
