import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';

/** Извлекает настоящую функцию компонента для исполнения с управляемым окружением. */
function componentFunction(
  path: string,
  name: string,
  context: Record<string, unknown>
): (...args: unknown[]) => unknown {
  const { descriptor } = parse(
    readFileSync(new URL(path, import.meta.url), 'utf8')
  );
  const source = ts.createSourceFile(
    'component.ts',
    descriptor.scriptSetup!.content,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  );
  const declaration = source.statements.find(
    statement =>
      ts.isFunctionDeclaration(statement) && statement.name?.text === name
  );
  if (!declaration) throw new Error(`Missing component function: ${name}`);
  const code = ts.transpileModule(declaration.getText(source), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS
    }
  }).outputText;

  return new Function(...Object.keys(context), `${code}; return ${name};`)(
    ...Object.values(context)
  );
}

const pagePath = '../src/views/KnowledgeBase/KnowledgeBasePage.vue';
const settingsPath =
  '../src/views/KnowledgeBase/KnowledgeBaseAccessSettings.vue';

describe('Knowledge Base collapsed navigation', () => {
  const items = [
    { id: 'folder', depth: 0 },
    { id: 'child', depth: 1 },
    { id: 'grandchild', depth: 2 },
    { id: 'sibling', depth: 0 }
  ];

  it('shows all nested elements when the whole navigation is collapsed', () => {
    const fn = componentFunction(pagePath, 'getVisibleNavigationItems', {
      state: {
        isNavigationCollapsed: true,
        search: '',
        collapsedItemIds: new Set(['folder'])
      },
      getSearchFilteredNavigationItems: (): typeof items => items,
      normalizeNavigationSearch: (value: string): string => value.trim()
    });
    expect(fn()).toEqual(items);
  });

  it('retains folder expansion rules in the expanded navigation', () => {
    const fn = componentFunction(pagePath, 'getVisibleNavigationItems', {
      state: {
        isNavigationCollapsed: false,
        search: '',
        collapsedItemIds: new Set(['folder'])
      },
      getSearchFilteredNavigationItems: (): typeof items => items,
      normalizeNavigationSearch: (value: string): string => value.trim()
    });
    expect(fn()).toEqual([items[0], items[3]]);
  });

  it('uses the same padding at every depth only in collapsed mode', () => {
    const source = readFileSync(new URL(pagePath, import.meta.url), 'utf8');
    const expression = source.match(/paddingLeft:\s*(`[^`]+`)/)?.[1];
    expect(expression).toBeDefined();
    const padding = new Function('state', 'item', `return ${expression};`);
    expect(padding({ isNavigationCollapsed: true }, { depth: 20 })).toBe('5px');
    expect(padding({ isNavigationCollapsed: false }, { depth: 2 })).toBe(
      '37px'
    );
  });
});

describe('Knowledge Base access settings', () => {
  it('loads the effective inherited list rather than enabling a child override', async () => {
    const state = {
      loading: false,
      loaded: false,
      error: '',
      mode: 'all',
      members: [] as string[],
      inheritedFromId: null as number | null
    };
    const load = componentFunction(settingsPath, 'load', {
      state,
      requestSequence: 0,
      props: {
        open: true,
        documentId: 5,
        loadUsers: async (): Promise<boolean> => true
      },
      knowledgeBaseApi: {
        getDocument: async (): Promise<object> => ({
          ok: true,
          data: {
            access: { allowedServiceNumbers: ['001'], inheritedFromId: 1 }
          }
        })
      }
    });
    await load();
    expect(state.loaded).toBe(true);
    expect(state.members).toEqual(['001']);
    expect(state.inheritedFromId).toBe(1);
    expect(state.mode).toBe('selected');
    expect(state.loading).toBe(false);
  });

  it('keeps configuration unavailable when the shared user directory fails to load', async () => {
    const state = { loading: false, loaded: false, error: '' };
    const load = componentFunction(settingsPath, 'load', {
      state,
      requestSequence: 0,
      props: {
        open: true,
        documentId: 5,
        loadUsers: async (): Promise<boolean> => false
      },
      knowledgeBaseApi: {
        getDocument: async (): Promise<object> => ({
          ok: true,
          data: {
            access: { allowedServiceNumbers: null, inheritedFromId: null }
          }
        })
      }
    });
    await load();
    expect(state.loaded).toBe(false);
    expect(state.error).not.toBe('');
    expect(state.loading).toBe(false);
  });

  it('does not send an update when inherited settings are disabled', async () => {
    let writes = 0;
    const save = componentFunction(settingsPath, 'save', {
      props: { documentId: 5 },
      canSave: { value: false },
      knowledgeBaseApi: {
        updateDocument: async (): Promise<void> => {
          writes += 1;
        }
      }
    });
    await save();
    expect(writes).toBe(0);
  });

  it('keeps the window open and selection intact after a server rejection', async () => {
    const state = {
      saving: false,
      error: '',
      mode: 'selected',
      members: ['001']
    };
    const events: unknown[] = [];
    const save = componentFunction(settingsPath, 'save', {
      state,
      props: { documentId: 5 },
      canSave: { value: true },
      emit: (event: string): void => {
        events.push(event);
      },
      knowledgeBaseApi: {
        updateDocument: async (): Promise<{ ok: boolean }> => ({ ok: false })
      }
    });
    await save();
    expect(events).toEqual([]);
    expect(state.members).toEqual(['001']);
    expect(state.error).not.toBe('');
    expect(state.saving).toBe(false);
  });

  it('saves a child name without overriding inherited access', async () => {
    const writes: unknown[] = [];
    const save = componentFunction(settingsPath, 'save', {
      state: {
        saving: false,
        error: '',
        title: ' Дочерний документ ',
        inheritedFromId: 1,
        mode: 'selected',
        members: ['001']
      },
      props: { documentId: 5 },
      canSave: { value: true },
      emit: (): void => {},
      knowledgeBaseApi: {
        updateDocument: async (
          ...args: unknown[]
        ): Promise<{ ok: boolean }> => {
          writes.push(args);
          return { ok: true };
        }
      }
    });
    await save();
    expect(writes).toEqual([[5, { title: 'Дочерний документ' }]]);
  });

  it.each(['all', 'selected'])(
    'saves %s through the canonical document update',
    async mode => {
      const state = {
        saving: false,
        error: '',
        title: 'Название',
        inheritedFromId: null,
        mode,
        members: ['001', '002']
      };
      const writes: unknown[] = [];
      const events: unknown[] = [];
      const save = componentFunction(settingsPath, 'save', {
        state,
        props: { documentId: 5 },
        canSave: { value: true },
        emit: (event: string): void => {
          events.push(event);
        },
        knowledgeBaseApi: {
          updateDocument: async (
            ...args: unknown[]
          ): Promise<{ ok: boolean }> => {
            writes.push(args);
            return { ok: true };
          }
        }
      });
      await save();
      expect(writes).toEqual([
        [
          5,
          {
            title: 'Название',
            allowedServiceNumbers: mode === 'all' ? null : ['001', '002']
          }
        ]
      ]);
      expect(events).toEqual(['saved', 'close']);
    }
  );
});
