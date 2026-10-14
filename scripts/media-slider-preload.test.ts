import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import type {
  IMediaSliderPreparedFile,
  IMediaSliderPreloadResult
} from '../src/components/FileBase/interfaces/interfaces';

const script = parse(
  readFileSync('src/components/FileBase/MediaSlider.vue', 'utf8')
).descriptor.scriptSetup!.content;
const fragment = script.slice(
  script.indexOf('const getExpectedFileType ='),
  script.indexOf('defineExpose(')
);

describe('information window file previews', (): void => {
  it.each(['network', 'forbidden', 'missing', 'wrong-content-type'])(
    'finishes an unavailable avatar (%s) and still loads the next attachment',
    async (failure): Promise<void> => {
      const state = { show: false, files: [] as IMediaSliderPreparedFile[] };
      const files = [
        { id: 1, path: '/avatar.png', name: 'avatar.png', ava: true },
        { id: 2, path: '/drawing.pdf', name: 'drawing.pdf', ava: false }
      ];
      const callbackResults: Promise<void>[] = [];
      const calls: string[] = [];
      const runtime: { setFiles: () => Promise<void> } = runInNewContext(
        ts.transpileModule(`${fragment}\n({ setFiles });`, {
          compilerOptions: { target: ts.ScriptTarget.ES2022 }
        }).outputText,
        {
          state,
          props: { data: files },
          nextTick: async (): Promise<void> => {},
          changeSlide: (): void => {},
          photoPreloadUrl: (
            file: IMediaSliderPreparedFile,
            callback: (result: IMediaSliderPreloadResult) => Promise<void>
          ): void => {
            // Track the real async callback as well as the outer loading promise.
            callbackResults.push(
              callback({ type: 'img', typename: file.id === 1 ? 'png' : 'pdf' })
            );
          },
          getLoadFile: async (url: string): Promise<string | null> => {
            calls.push(url);

            if (url === '/avatar.png') {
              if (failure === 'network') throw new TypeError('Failed to fetch');
              if (failure === 'forbidden') throw new Error('Forbidden');

              return null;
            }

            return url;
          }
        }
      );

      await runtime.setFiles();
      await expect(Promise.all(callbackResults)).resolves.toHaveLength(2);
      expect(state.show).toBe(true);
      expect(state.files.map(file => file.path)).toEqual([
        'error',
        '/drawing.pdf'
      ]);
      expect(calls).toEqual(['/avatar.png', '/drawing.pdf']);
    }
  );
});
