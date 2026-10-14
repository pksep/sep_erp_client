import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { compileTemplate, parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import { computed, effectScope, reactive, watch, nextTick } from 'vue';
import type {
  IBoardForm,
  IBoardModalProps
} from '../src/views/TaskBoard/interface/board-modal';
import type { IBoardUserOption } from '../src/stores/task-board-projects';
import type {
  IBoardMembersHarness,
  IBoardStoreHarness
} from './interface/board-members';
import type { IBoardActionResult } from '../src/api/board';

/** Читает проверяемый клиентский модуль, не обращаясь к работающему окружению. */
function source(path: string): string {
  return readFileSync(
    new URL(`../src/${path}`, import.meta.url),
    'utf8'
  ).replace(/\r\n/g, '\n');
}

/** Создаёт вариант, уже ограниченный участниками текущего проекта. */
function user(key: string): IBoardUserOption {
  return {
    key,
    value: `User ${key}`,
    fullName: key,
    hint: key,
    serviceNumber: key,
    image: null
  };
}

/** Исполняет настоящую логику окна с реактивными props и без сети/браузера. */
function modal(
  board: IBoardModalProps['board'] = null,
  options = [user('1'), user('2')]
): IBoardMembersHarness {
  const props = reactive<IBoardModalProps>({
    open: true,
    board,
    usersOptions: options
  });
  const saved: IBoardForm[] = [];
  const scope = effectScope();
  const script = parse(source('views/TaskBoard/ModalBoard.vue')).descriptor
    .scriptSetup!.content;
  const start = script.indexOf('const isEditMode =');
  const end = script.indexOf('const { startThisTour', start);
  expect(start).toBeGreaterThan(0);
  const code = ts.transpileModule(
    `${script.slice(start, end)}\n({ state, boardMembers, handleSave });`,
    {
      compilerOptions: { target: ts.ScriptTarget.ES2022 }
    }
  );
  const result = scope.run(() =>
    runInNewContext(code.outputText, {
      props,
      computed,
      reactive,
      watch,
      PROJECTS_PERMISSIONS: {},
      emit: (event: string, form: IBoardForm): void => {
        if (event === 'unmount-save') saved.push(form);
      }
    })
  );

  return { ...result, props, saved, stop: (): void => scope.stop() };
}

describe('board participants form', () => {
  it('uses the same member filter as project settings and passes only project users in both modes', (): void => {
    const text = source('views/TaskBoard/ModalBoard.vue');
    const { descriptor } = parse(text);
    expect(
      compileTemplate({
        filename: 'ModalBoard.vue',
        id: 'members',
        source: descriptor.template!.content
      }).errors
    ).toEqual([]);
    expect(text).toContain('<BoardUserFilter');
    expect(text).toContain(':options="props.usersOptions"');
    const page = source('views/TaskBoard/ProjectPage.vue');
    for (const block of page.match(/<ModalBoard[\s\S]*?\/>/g) || []) {
      expect(block).toContain(':users-options="taskUsersOptions"');
    }
    expect(page).toContain(
      'usersOptions.value.filter(user => memberIds.has(user.key))'
    );
  });

  it('selects all project users at creation and lets the server resolve the current default', (): void => {
    const harness = modal();
    expect(harness.boardMembers.value).toEqual(['1', '2']);
    harness.state.form.name = 'New';
    harness.handleSave();
    expect(harness.saved[0].membersIds).toBeUndefined();
    harness.stop();
  });

  it('edits a subset, filters foreign IDs and saves only on the save action', (): void => {
    const harness = modal({
      id: 7,
      title: 'Board',
      createdAt: '2026-10-01',
      startDate: null,
      endDate: null,
      membersIds: ['2']
    });
    expect(harness.boardMembers.value).toEqual(['2']);
    harness.boardMembers.value = ['1', '1', '99'];
    expect(harness.boardMembers.value).toEqual(['1']);
    expect(harness.saved).toHaveLength(0);
    harness.handleSave();
    expect(harness.saved[0].membersIds).toEqual(['1']);
    harness.boardMembers.value = [];
    expect(harness.saved[0].membersIds).toEqual(['1']);
    harness.handleSave();
    expect(harness.saved[1].membersIds).toEqual([]);
    harness.stop();
  });

  it('does not confuse a legacy inherited membership with an explicitly empty board', (): void => {
    for (const membersIds of [undefined, null, []]) {
      const harness = modal({
        id: 7,
        title: 'Board',
        createdAt: '2026-10-01',
        startDate: null,
        endDate: null,
        membersIds
      });
      expect(harness.boardMembers.value).toEqual(
        membersIds == null ? ['1', '2'] : []
      );
      harness.handleSave();
      expect(harness.saved[0].membersIds).toBeUndefined();
      harness.stop();
    }
  });

  it('resolves late users without restoring a manually cleared selection', async (): Promise<void> => {
    const harness = modal(null, []);
    harness.props.usersOptions = [user('1'), user('2')];
    await nextTick();
    expect(harness.boardMembers.value).toEqual(['1', '2']);
    harness.boardMembers.value = [];
    harness.props.usersOptions = [user('1'), user('2'), user('3')];
    await nextTick();
    expect(harness.boardMembers.value).toEqual([]);
    harness.props.open = false;
    await nextTick();
    harness.props.open = true;
    await nextTick();
    expect(harness.boardMembers.value).toEqual(['1', '2', '3']);
    harness.stop();
  });
});

describe('canonical board save transport', () => {
  it('keeps column copying and optional member semantics in existing create/update actions', async (): Promise<void> => {
    const text = source('stores/task-board.ts');
    const mapStart = text.indexOf('function mapBoard(');
    const mapEnd = text.indexOf('function toColumnOrder(', mapStart);
    const actionStart = text.indexOf('async createBoard(');
    const actionEnd = text.indexOf('async deleteBoard(', actionStart);
    const calls: Record<string, unknown>[] = [];
    let responseMembers: number[] | null = [1, 2];
    const boardApi = {
      createBoard: async (
        _id: number,
        body: Record<string, unknown>
      ): Promise<unknown> => {
        calls.push(body);
        return {
          ok: true,
          data: { id: 9, title: 'New', membersIds: responseMembers }
        };
      },
      updateBoard: async (
        _id: number,
        body: Record<string, unknown>
      ): Promise<unknown> => {
        calls.push(body);
        return { ok: true };
      }
    };
    const actions = runInNewContext(
      ts.transpileModule(
        `${text.slice(mapStart, mapEnd)}\n({${text.slice(actionStart, actionEnd)}});`,
        { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
      ).outputText,
      { boardApi }
    );
    const store: IBoardStoreHarness = {
      ...actions,
      currentProjectId: 7,
      selectedBoardId: 3,
      boards: [],
      boardsTotal: 0,
      loadBoardData: async (): Promise<IBoardActionResult> => ({
        ok: true,
        message: ''
      }),
      reloadLoadedBoards: async (): Promise<IBoardActionResult> => ({
        ok: true,
        message: ''
      })
    };
    const form: IBoardForm = { name: 'New', startDate: null, endDate: null };
    await store.createBoard(form);
    expect(calls[0].sourceBoardId).toBe(3);
    expect(calls[0]).not.toHaveProperty('membersIds');
    expect(store.boards[0].membersIds).toEqual(['1', '2']);
    await store.updateBoard(9, { ...form, membersIds: ['2'] });
    expect(calls[1].membersIds).toEqual([2]);
    await store.updateBoard(9, { ...form, membersIds: [] });
    expect(calls[2].membersIds).toEqual([]);
    await store.updateBoard(9, form);
    expect(calls[3]).not.toHaveProperty('membersIds');
    responseMembers = null;
    await store.createBoard(form);
    expect(store.boards[1].membersIds).toBeNull();
    responseMembers = [];
    await store.createBoard(form);
    expect(store.boards[2].membersIds).toEqual([]);
  });
});
