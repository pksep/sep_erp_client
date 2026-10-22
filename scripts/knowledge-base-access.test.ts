import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import { JSDOM } from 'jsdom';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';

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
      (ts.isFunctionDeclaration(statement) && statement.name?.text === name) ||
      (ts.isVariableStatement(statement) &&
        statement.declarationList.declarations.some(
          declaration => declaration.name.getText(source) === name
        ))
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

  it('does not send an update when saving is unavailable', async () => {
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
      title: 'Название',
      inheritedFromId: null,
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
        members: mode === 'all' ? [] : ['001', '002']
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

const editorPath = '../src/components/TiptapEditor/TiptapEditor.vue';

describe('Knowledge Base editor file drops', () => {
  it('uploads every dropped file from the editor wrapper', () => {
    const batches: unknown[] = [];
    let prevented = false;
    const onDrop = componentFunction(editorPath, 'onDrop', {
      props: { editable: true },
      isDragOver: { value: true },
      handleFiles: (files: File[]): void => {
        batches.push(files);
      }
    });
    const files = [
      new File(['one'], 'one.png'),
      new File(['two'], 'two.png'),
      new File(['file'], 'note.txt')
    ];
    onDrop({
      dataTransfer: { files },
      defaultPrevented: false,
      preventDefault: (): void => {
        prevented = true;
      }
    });
    expect(batches).toEqual([files]);
    expect(prevented).toBe(true);
  });

  it('does not upload a drop twice when the text editor already handled it', () => {
    const batches: unknown[] = [];
    const onDrop = componentFunction(editorPath, 'onDrop', {
      props: { editable: true },
      isDragOver: { value: true },
      handleFiles: (files: File[]): void => {
        batches.push(files);
      }
    });
    onDrop({
      dataTransfer: { files: [new File(['one'], 'one.png')] },
      defaultPrevented: true
    });
    expect(batches).toEqual([]);
  });

  it('prevents browser navigation when files are dropped on a read-only editor', () => {
    let prevented = false;
    const onDrop = componentFunction(editorPath, 'onDrop', {
      props: { editable: false },
      isDragOver: { value: true },
      handleFiles: (): never => {
        throw new Error('Read-only upload');
      }
    });
    onDrop({
      dataTransfer: { files: [new File(['one'], 'one.png')] },
      defaultPrevented: false,
      preventDefault: (): void => {
        prevented = true;
      }
    });
    expect(prevented).toBe(true);
  });

  it('does not upload files in a read-only editor', async () => {
    const handleFiles = componentFunction(editorPath, 'handleFiles', {
      props: { editable: false }
    });
    await handleFiles([new File(['one'], 'one.png')]);
  });

  it('preserves both images in the real editor document', async () => {
    const dom = new JSDOM('<!doctype html><body></body>');
    const replacements: Record<string, unknown> = {
      window: dom.window,
      document: dom.window.document,
      navigator: dom.window.navigator,
      Node: dom.window.Node,
      HTMLElement: dom.window.HTMLElement,
      Element: dom.window.Element,
      getComputedStyle: dom.window.getComputedStyle,
      requestAnimationFrame: (): number => 0,
      cancelAnimationFrame: (): void => {}
    };
    const previous = new Map(
      Object.keys(replacements).map(key => [
        key,
        Object.getOwnPropertyDescriptor(globalThis, key)
      ])
    );
    for (const [key, value] of Object.entries(replacements))
      Object.defineProperty(globalThis, key, {
        configurable: true,
        writable: true,
        value
      });
    const editor = new Editor({
      extensions: [StarterKit, Image],
      content: '<p></p>'
    });
    try {
      const handleFiles = componentFunction(editorPath, 'handleFiles', {
        props: { editable: true },
        editor: { value: editor },
        activeUploadBatches: 0,
        emit: (): void => {},
        isImageType: (type: string): boolean => type.startsWith('image/'),
        getFileUrl: async (file: File): Promise<string> => '/files/' + file.name
      });
      await handleFiles([
        new File(['a'], 'one.png', { type: 'image/png' }),
        new File(['b'], 'two.png', { type: 'image/png' })
      ]);
      expect(
        editor
          .getJSON()
          .content?.filter(node => node.type === 'image')
          .map(node => node.attrs?.alt)
      ).toEqual(['one.png', 'two.png']);
    } finally {
      editor.destroy();
      dom.window.close();
      for (const [key, descriptor] of previous) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor);
        else Reflect.deleteProperty(globalThis, key);
      }
    }
  });

  it('inserts multiple images and an attachment, continuing after one failed upload', async () => {
    const inserted: unknown[] = [];
    const activity: boolean[] = [];
    const chain = {
      focus: (): typeof chain => chain,
      setImage: (attrs: object): typeof chain => {
        inserted.push(['image', attrs]);
        return chain;
      },
      setFileAttachment: (attrs: object): typeof chain => {
        inserted.push(['attachment', attrs]);
        return chain;
      },
      createParagraphNear: (): typeof chain => chain,
      run: (): boolean => true
    };
    const handleFiles = componentFunction(editorPath, 'handleFiles', {
      props: { editable: true },
      editor: { value: { chain: (): typeof chain => chain } },
      activeUploadBatches: 0,
      emit: (_event: string, value: boolean): void => {
        activity.push(value);
      },
      isImageType: (type: string): boolean => type.startsWith('image/'),
      getFileUrl: async (file: File): Promise<string> => {
        if (file.name === 'failed.png') throw new Error('Upload failed');
        return '/files/' + file.name;
      }
    });
    const attachment = new File(['c'], 'note.txt', { type: 'text/plain' });
    await handleFiles([
      new File(['a'], 'one.png', { type: 'image/png' }),
      new File(['x'], 'failed.png', { type: 'image/png' }),
      new File(['b'], 'two.png', { type: 'image/png' }),
      attachment
    ]);
    expect(inserted).toEqual([
      ['image', { src: '/files/one.png', alt: 'one.png' }],
      ['image', { src: '/files/two.png', alt: 'two.png' }],
      [
        'attachment',
        {
          src: '/files/note.txt',
          fileName: 'note.txt',
          fileSize: 1,
          mimeType: attachment.type
        }
      ]
    ]);
    expect(activity).toEqual([true, false]);
  });
});
