import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { computed, effectScope, nextTick, reactive, watch } from 'vue';
import ts from 'typescript';
import { parse } from '@vue/compiler-sfc';
import type { ModelDocuments } from '@pksep/zod-shared';

/** Исполняет настоящий setup таблицы с реактивными props без загрузки файлов. */
const createTable = (
  documents: Partial<ModelDocuments>[],
  enableChange = true
): ReturnType<typeof runInNewContext> => {
  const source = readFileSync(
    'src/components/FileBase/TableDocument.vue',
    'utf8'
  );
  const { descriptor, errors } = parse(source);
  expect(errors).toEqual([]);
  const script = descriptor.scriptSetup!.content;
  const setup = script.slice(script.indexOf('const { getLoadFile }'));
  const props = reactive({ documents, enableChange });
  const events: unknown[][] = [];
  const loadedPaths: string[] = [];
  const scope = effectScope();
  const controls = scope.run(() =>
    runInNewContext(
      ts.transpileModule(
        `${setup}\n({state, activeDocuments, checkAll, deleteDoc, printDocuments});`,
        { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
      ).outputText,
      {
        computed,
        reactive,
        watch,
        defineProps: (): typeof props => props,
        withDefaults: (value: typeof props): typeof props => value,
        defineEmits:
          (): ((...args: unknown[]) => void) =>
          (...args: unknown[]): void => {
            events.push(args);
          },
        useFile: (): {
          getLoadFile: (path: string) => Promise<false>;
        } => ({
          getLoadFile: async (path: string): Promise<false> => {
            loadedPaths.push(path);
            return false;
          }
        }),
        ImageExtenstionsEnum: { png: 'png', webp: 'webp' },
        showMessage: (): void => {}
      }
    )
  );

  return {
    ...controls,
    props,
    events,
    loadedPaths,
    stop: (): void => scope.stop()
  };
};

describe('attachment table selection', () => {
  it('selects and deletes only the visible file when a legacy archived link remains', (): void => {
    const table = createTable([
      { id: 1, name: 'active.webp', ban: false },
      { id: 2, name: 'archived.webp', ban: true }
    ]);

    expect(table.activeDocuments.value.map(file => file.id)).toEqual([1]);
    expect(Object.keys(table.state.checked)).toEqual(['1']);
    table.checkAll(true);
    table.deleteDoc();

    expect(table.events).toEqual([
      ['unmount', [{ id: 2, name: 'archived.webp', ban: true }], [1]]
    ]);
    table.stop();
  });

  it('ignores a stale checked state for an archived file in delete and print', async (): Promise<void> => {
    const table = createTable([
      { id: 1, name: 'active.webp', path: 'active.webp', ban: false },
      { id: 2, name: 'archived.webp', path: 'archived.webp', ban: true }
    ]);
    table.checkAll(true);
    table.state.checked[2] = true;

    table.deleteDoc();
    await table.printDocuments();

    expect(table.events[0][2]).toEqual([1]);
    expect(table.events[0][1].map(file => file.id)).toEqual([2]);
    expect(table.loadedPaths).toEqual(['active.webp']);
    table.stop();
  });

  it('removes archived checkboxes when a document changes in place', async (): Promise<void> => {
    const table = createTable([
      { id: 1, name: 'first.webp', ban: false },
      { id: 2, name: 'second.webp', ban: false }
    ]);
    table.checkAll(true);
    table.props.documents[1].ban = true;

    // Даже до следующего tick обработчик удаления проверяет актуальный статус.
    table.deleteDoc();
    expect(table.events[0][2]).toEqual([1]);
    await nextTick();
    expect(Object.keys(table.state.checked)).toEqual(['1']);

    table.props.documents.push({ id: 3, name: 'third.webp', ban: false });
    await nextTick();
    expect(Object.keys(table.state.checked)).toEqual(['1', '3']);
    table.stop();
  });

  it('keeps extension restrictions in viewing mode and allows all active files in editing mode', (): void => {
    const files = [
      { id: 1, name: 'drawing.pdf', ban: false },
      { id: 2, name: 'source.zip', ban: false },
      { id: 3, name: 'archive.pdf', ban: true }
    ];
    const viewer = createTable(files, false);
    const editor = createTable(files);

    expect(Object.keys(viewer.state.checked)).toEqual(['1']);
    expect(Object.keys(editor.state.checked)).toEqual(['1', '2']);
    editor.checkAll(true);
    editor.checkAll(false);
    expect(Object.values(editor.state.checked)).toEqual([false, false]);
    viewer.stop();
    editor.stop();
  });

  it('has no selectable files when every attachment is archived', (): void => {
    const table = createTable([{ id: 1, name: 'archive.pdf', ban: true }]);

    expect(table.activeDocuments.value).toEqual([]);
    table.checkAll(true);
    table.deleteDoc();
    expect(table.state.checked).toEqual({});
    expect(table.events[0][2]).toEqual([]);
    expect(table.events[0][1]).toHaveLength(1);
    table.stop();
  });
});
