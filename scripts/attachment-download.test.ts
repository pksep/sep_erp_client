import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

describe('attachment download transport', () => {
  it('shows pending downloads, prevents repeated requests and allows retry after failure', async (): Promise<void> => {
    const source = readFileSync(
      'src/components/TiptapEditor/FileAttachmentView.vue',
      'utf8'
    );
    const start = source.indexOf('const downloadAttachment =');
    const end = source.indexOf('const formatSize =', start);
    const busy = { value: false };
    let complete: () => void = (): void => {};
    let fail = false;
    let requests = 0;
    let errors = 0;
    const download: () => Promise<void> = runInNewContext(
      ts.transpileModule(`${source.slice(start, end)}\ndownloadAttachment;`, {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }).outputText,
      {
        isDownloading: busy,
        props: {
          node: {
            attrs: {
              src: 'https://example.invalid/file',
              fileName: 'document.txt'
            }
          }
        },
        downloadFile: (): Promise<void> => {
          requests++;
          return fail
            ? Promise.reject(new Error('offline'))
            : new Promise(resolve => {
                complete = resolve;
              });
        },
        showMessage: (): void => {
          errors++;
        }
      }
    );

    const pending = download();
    expect(busy.value).toBe(true);
    await download();
    expect(requests).toBe(1);
    complete();
    await pending;
    expect(busy.value).toBe(false);
    fail = true;
    await download();
    expect(errors).toBe(1);
    expect(busy.value).toBe(false);
    fail = false;
    const retry = download();
    complete();
    await retry;
    expect(requests).toBe(3);
  });

  it('downloads public files with original names, reports HTTP errors and releases the actual blob URL after browser handoff', async (): Promise<void> => {
    const source = readFileSync('src/extensions/file/use-file.ts', 'utf8');
    const code = source.slice(
      source.indexOf('const useFile ='),
      source.indexOf('export default useFile')
    );
    const events: string[] = [];
    let status = 200;
    let savedName = '';
    let release: (() => void) | undefined;
    const downloader: {
      downloadFile: (url: string, name: string) => Promise<void>;
    } = runInNewContext(
      ts.transpileModule(`${code}\nuseFile();`, {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }).outputText,
      {
        fetch: async (
          url: string,
          options: { credentials: string }
        ): Promise<object> => {
          expect(url).toBe('http://127.0.0.1:9006/comments-prod/file.txt');
          expect(options.credentials).toBe('omit');
          return {
            ok: status === 200,
            status,
            blob: async (): Promise<object> => ({})
          };
        },
        imageApi: {
          get: (): never => {
            throw new Error('Public file must not pass through the ERP CDN');
          }
        },
        document: {
          createElement: (): object => ({
            href: '',
            set download(name: string) {
              savedName = name;
            },
            click: (): void => {
              events.push('click');
            },
            remove: (): void => {
              events.push('remove');
            }
          }),
          body: {
            appendChild: (): void => {
              events.push('append');
            }
          }
        },
        URL: {
          createObjectURL: (): string => 'blob:attachment',
          revokeObjectURL: (url: string): void => {
            events.push(url);
          }
        },
        setTimeout: (callback: () => void, delay: number): number => {
          expect(delay).toBe(60000);
          release = callback;
          return 1;
        }
      }
    );

    await downloader.downloadFile(
      'http://127.0.0.1:9006/comments-prod/file.txt',
      'Тестовый файл.txt'
    );
    expect(savedName).toBe('Тестовый файл.txt');
    expect(events).toEqual(['append', 'click', 'remove']);
    release?.();
    expect(events.at(-1)).toBe('blob:attachment');
    status = 404;
    await expect(
      downloader.downloadFile(
        'http://127.0.0.1:9006/comments-prod/file.txt',
        'Тестовый файл.txt'
      )
    ).rejects.toThrow('404');
    expect(events.filter(event => event === 'click')).toHaveLength(1);
  });
});
