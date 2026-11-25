import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import FileImageCard from '@/components/FileBase/FileImageCard.vue';
import FileImagePreview from '@/components/FileBase/FileImagePreview.vue';
import type { IFileImageCardFile } from '@/components/FileBase/interfaces/file-image-card';
import useFile from '@/extensions/file/use-file';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';

const api = vi.hoisted(() => ({ head: vi.fn(), get: vi.fn() }));

vi.mock('@/utils/api/image-api', () => ({ default: api }));
vi.mock('@/utils/development-services', async importOriginal => ({
  ...(await importOriginal<typeof import('@/utils/development-services')>()),
  IS_FILE_SERVICE_ENABLED: true
}));

enableAutoUnmount(afterEach);

const visibility = new Map<Element, (visible: boolean) => void>();
let fileId = 0;

/** Создаёт уникальный путь, чтобы успешный кеш одного теста не влиял на другой. */
function file(size?: number | null): IFileImageCardFile {
  const id = ++fileId;

  return {
    id,
    name: `Изображение ${id}.jpg`,
    path: `fixture/size/${id}.jpg`,
    size,
    createdAt: '2026-11-16T12:00:00.000Z'
  };
}

/** Монтирует настоящую карточку с YUI и штатной директивой прав. */
function card(document: IFileImageCardFile = file()): ReturnType<typeof mount> {
  return mount(FileImageCard, {
    props: { file: document, dataTestid: 'FileSize' },
    attachTo: globalThis.document.body,
    global: {
      directives: { permissionDisabled: vPermissionDisabled },
      stubs: { teleport: true }
    }
  });
}

beforeEach((): void => {
  vi.clearAllMocks();
  visibility.clear();
  api.head.mockResolvedValue(
    new Response(null, { headers: { 'Content-Length': '8493466' } })
  );
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    value: vi.fn()
  });
  vi.spyOn(globalThis, 'IntersectionObserver').mockImplementation(callback => {
    const targets = new Set<Element>();
    const observer: IntersectionObserver = {
      root: null,
      rootMargin: '0px',
      thresholds: [0],
      /** Регистрирует управляемое событие появления элемента на экране. */
      observe(target): void {
        targets.add(target);
        visibility.set(target, (visible): void => {
          const bounds = target.getBoundingClientRect();

          callback(
            [
              {
                target,
                isIntersecting: visible,
                intersectionRatio: visible ? 1 : 0,
                boundingClientRect: bounds,
                intersectionRect: bounds,
                rootBounds: null,
                time: 0
              }
            ],
            observer
          );
        });
      },
      /** Убирает элемент из наблюдения. */
      unobserve(target): void {
        targets.delete(target);
        visibility.delete(target);
      },
      /** Освобождает все элементы этого наблюдателя. */
      disconnect(): void {
        targets.forEach(target => visibility.delete(target));
        targets.clear();
      },
      /** Среда без layout не создаёт дополнительных событий. */
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    };

    return observer;
  });
});

afterEach((): void => {
  vi.restoreAllMocks();
});

describe('File image card size', (): void => {
  it.each(['jpg', 'pdf'])(
    'uses the server thumbnail for %s while keeping original metadata and open actions',
    async (extension): Promise<void> => {
      const profile =
        extension === 'pdf' ? 'pdf-first-page-webp-480-v1' : 'webp-480-v1';
      const document = {
        ...file(1024),
        name: `Документ.${extension}`,
        path: `fixture/original-${fileId}.${extension}`,
        thumbnail_path: `/api/s3/erp/thumbnails/${profile}/photo-${fileId}.webp`
      };
      const wrapper = card(document);
      await flushPromises();

      expect(wrapper.getComponent(FileImagePreview).props('src')).toBe(
        document.thumbnail_path
      );
      Object.defineProperty(URL, 'createObjectURL', {
        configurable: true,
        value: vi.fn((): string => 'blob:server-thumbnail')
      });
      api.get.mockResolvedValueOnce(
        new Response('thumbnail', {
          headers: { 'Content-Type': 'image/webp' }
        })
      );
      const placeholder = wrapper.get('[data-testid="FileSize-Image"]').element;
      visibility.get(placeholder)!(true);
      await flushPromises();

      expect(api.get).toHaveBeenCalledWith(
        expect.stringContaining(document.thumbnail_path)
      );
      expect(
        wrapper.get('[data-testid="FileSize-Image"]').attributes('src')
      ).toBe('blob:server-thumbnail');
      expect(wrapper.get('[data-testid="FileSize-Size"]').text()).toBe('1 КБ');
      await wrapper.get('[data-testid="FileSize-Open"]').trigger('click');
      expect(wrapper.emitted('open')?.[0]?.[0]).toEqual(document);
      expect(document.path).not.toBe(document.thumbnail_path);
      expect(wrapper.find('[data-testid="FileSize-Pdf"]').exists()).toBe(false);
    }
  );

  it('keeps PDF rendering until a server thumbnail arrives', async (): Promise<void> => {
    const document = {
      ...file(1024),
      name: 'Документ.pdf',
      path: 'fixture/drawing.pdf'
    };
    const wrapper = mount(FileImageCard, {
      props: { file: document, dataTestid: 'FileSize' },
      global: {
        directives: { permissionDisabled: vPermissionDisabled },
        stubs: { teleport: true, YPdfPreview: true }
      }
    });

    expect(wrapper.get('[data-testid="FileSize-Pdf"]').attributes('page')).toBe(
      '1'
    );
    expect(
      wrapper.get('[data-testid="FileSize-Pdf"]').attributes('src')
    ).toContain(document.path);
    expect(wrapper.findComponent(FileImagePreview).exists()).toBe(false);
    const thumbnail =
      '/api/s3/erp/thumbnails/pdf-first-page-webp-480-v1/page.webp';
    await wrapper.setProps({
      file: { ...document, thumbnail_path: thumbnail }
    });

    expect(wrapper.find('[data-testid="FileSize-Pdf"]').exists()).toBe(false);
    expect(wrapper.getComponent(FileImagePreview).props('src')).toBe(thumbnail);
    await wrapper.setProps({ file: document });
    expect(wrapper.find('[data-testid="FileSize-Pdf"]').exists()).toBe(true);
  });

  it('keeps the original image source when a thumbnail is not ready', (): void => {
    const document = file(1024);
    const wrapper = card(document);

    expect(wrapper.getComponent(FileImagePreview).props('src')).toBe(
      document.path
    );
  });

  it('loads the real size only after the card becomes visible', async (): Promise<void> => {
    const document = file();
    const wrapper = card(document);
    await flushPromises();
    visibility.get(wrapper.element)?.(false);
    await flushPromises();

    expect(api.head).not.toHaveBeenCalled();
    expect(wrapper.find('[data-testid="FileSize-Size"]').exists()).toBe(false);

    visibility.get(wrapper.element)?.(true);
    await flushPromises();

    expect(api.head).toHaveBeenCalledTimes(1);
    expect(api.head).toHaveBeenCalledWith(document.path);
    expect(wrapper.get('[data-testid="FileSize-Size"]').text()).toBe('8.1 МБ');
    expect(wrapper.get('[data-testid="FileSize-Date"]').text()).toBe(
      '16.11.2026'
    );
    expect(api.get).not.toHaveBeenCalled();
  });

  it.each([
    { bytes: 0, text: '0 Б' },
    { bytes: 1024, text: '1 КБ' },
    { bytes: 8493466, text: '8.1 МБ' }
  ])(
    'uses supplied size $bytes without a request',
    async ({ bytes, text }): Promise<void> => {
      const wrapper = card(file(bytes));
      expect(visibility.has(wrapper.element)).toBe(false);
      visibility.get(wrapper.element)?.(true);
      await flushPromises();

      expect(wrapper.get('[data-testid="FileSize-Size"]').text()).toBe(text);
      expect(api.head).not.toHaveBeenCalled();
    }
  );

  it.each([null, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    'loads the size when the supplied value is %s',
    async (bytes): Promise<void> => {
      const wrapper = card(file(bytes));
      visibility.get(wrapper.element)?.(true);
      await flushPromises();

      expect(wrapper.get('[data-testid="FileSize-Size"]').text()).toBe(
        '8.1 МБ'
      );
    }
  );

  it('deduplicates requests and reuses the size after remounting', async (): Promise<void> => {
    const document = file();
    const first = card(document);
    const second = card(document);
    visibility.get(first.element)?.(true);
    visibility.get(second.element)?.(true);
    await flushPromises();

    expect(api.head).toHaveBeenCalledTimes(1);
    expect(first.get('[data-testid="FileSize-Size"]').text()).toBe('8.1 МБ');
    expect(second.get('[data-testid="FileSize-Size"]').text()).toBe('8.1 МБ');
    first.unmount();
    second.unmount();

    const reopened = card(document);
    visibility.get(reopened.element)?.(true);
    await flushPromises();

    expect(reopened.get('[data-testid="FileSize-Size"]').text()).toBe('8.1 МБ');
    expect(api.head).toHaveBeenCalledTimes(1);
  });

  it('ignores an old response after the card changes to another file', async (): Promise<void> => {
    let finishFirst: ((response: Response) => void) | undefined;
    api.head.mockImplementationOnce(
      (): Promise<Response> =>
        new Promise(resolve => {
          finishFirst = resolve;
        })
    );
    const wrapper = card();
    visibility.get(wrapper.element)?.(true);
    await flushPromises();
    await wrapper.setProps({ file: file() });
    await flushPromises();
    finishFirst?.(new Response(null, { headers: { 'Content-Length': '1' } }));
    await flushPromises();

    expect(api.head).toHaveBeenCalledTimes(2);
    expect(wrapper.get('[data-testid="FileSize-Size"]').text()).toBe('8.1 МБ');
  });

  it('stops observing an unmounted card', async (): Promise<void> => {
    const wrapper = card();
    const element = wrapper.element;
    expect(visibility.has(element)).toBe(true);
    wrapper.unmount();
    await flushPromises();

    expect(visibility.has(element)).toBe(false);
    expect(api.head).not.toHaveBeenCalled();
  });
});

describe('File size metadata', (): void => {
  it('caches an actual zero byte file', async (): Promise<void> => {
    api.head.mockResolvedValue(
      new Response(null, { headers: { 'Content-Length': '0' } })
    );
    const { path } = file();
    const { getFileSize } = useFile();

    await expect(getFileSize(path)).resolves.toBe(0);
    await expect(getFileSize(path)).resolves.toBe(0);
    expect(api.head).toHaveBeenCalledTimes(1);
  });

  it.each([null, '', '-1', '1.5', '1KB', '9007199254740992'])(
    'does not substitute zero for invalid Content-Length %s',
    async (length): Promise<void> => {
      api.head.mockResolvedValue(
        new Response(null, {
          headers: length === null ? {} : { 'Content-Length': length }
        })
      );
      const { path } = file();

      await expect(useFile().getFileSize(path)).resolves.toBeNull();
    }
  );

  it('ignores error response lengths and allows retrying failed requests', async (): Promise<void> => {
    api.head
      .mockResolvedValueOnce(
        new Response(null, { status: 404, headers: { 'Content-Length': '24' } })
      )
      .mockRejectedValueOnce(new Error('Network error'));
    const { path } = file();
    const { getFileSize } = useFile();

    await expect(getFileSize(path)).resolves.toBeNull();
    await expect(getFileSize(path)).resolves.toBeNull();
    await expect(getFileSize(path)).resolves.toBe(8493466);
    expect(api.head).toHaveBeenCalledTimes(3);
  });

  it.each(['', 'blob:fixture', 'data:image/png;base64,AA=='])(
    'skips local or absent path %s',
    async (path): Promise<void> => {
      await expect(useFile().getFileSize(path)).resolves.toBeNull();
      expect(api.head).not.toHaveBeenCalled();
    }
  );
});

describe('Cached file image preview', (): void => {
  let objectUrlId = 0;

  beforeEach((): void => {
    api.get.mockImplementation(
      async (): Promise<Response> =>
        new Response('image', { headers: { 'Content-Type': 'image/png' } })
    );
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: vi.fn((): string => `blob:cached-image-${++objectUrlId}`)
    });
  });

  /** Монтирует превью с отдельным путём, чтобы кеш соседних тестов не влиял на него. */
  const preview = (src: string, version = ''): ReturnType<typeof mount> =>
    mount(FileImagePreview, {
      attachTo: document.body,
      props: { src, version, dataTestid: 'CachedImage' }
    });

  /** Делает превью видимым через настоящий обработчик IntersectionObserver. */
  const reveal = async (wrapper: ReturnType<typeof mount>): Promise<void> => {
    await flushPromises();
    const target = wrapper.get('[data-testid="CachedImage"]').element;
    const intersect = visibility.get(target);

    expect(intersect).toBeTypeOf('function');
    intersect!(true);
    await flushPromises();
  };

  it('loads only near the viewport and reuses image bytes after remounting', async (): Promise<void> => {
    const path = file().path;
    const first = preview(path);
    await flushPromises();
    expect(api.get).not.toHaveBeenCalled();
    await reveal(first);
    const firstUrl = first.get('img').attributes('src');
    expect(firstUrl).toMatch(/^blob:cached-image-/);
    first.unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith(firstUrl);

    const second = preview(path);
    await reveal(second);
    expect(api.get).toHaveBeenCalledTimes(1);
    expect(second.get('img').attributes('src')).not.toBe(firstUrl);
  });

  it('shares one request between previews and ignores repeated visibility callbacks', async (): Promise<void> => {
    let complete!: (response: Response) => void;
    api.get.mockImplementationOnce(
      () =>
        new Promise<Response>(resolve => {
          complete = resolve;
        })
    );
    const path = file().path;
    const first = preview(path);
    const second = preview(path);
    await flushPromises();
    const firstIntersect = visibility.get(
      first.get('[data-testid="CachedImage"]').element
    )!;
    firstIntersect(true);
    firstIntersect(true);
    visibility.get(second.get('[data-testid="CachedImage"]').element)!(true);
    expect(api.get).toHaveBeenCalledTimes(1);

    complete(
      new Response('image', { headers: { 'Content-Type': 'image/png' } })
    );
    await flushPromises();
    expect(URL.createObjectURL).toHaveBeenCalledTimes(2);
    expect(first.get('img').attributes('src')).not.toBe(
      second.get('img').attributes('src')
    );
  });

  it('reloads a changed document version without using the old image bytes', async (): Promise<void> => {
    const wrapper = preview(file().path, 'first-version');
    await reveal(wrapper);
    const previousUrl = wrapper.get('img').attributes('src');
    await wrapper.setProps({ version: 'second-version' });
    await reveal(wrapper);

    expect(api.get).toHaveBeenCalledTimes(2);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith(previousUrl);
    expect(wrapper.get('img').attributes('src')).not.toBe(previousUrl);
  });

  it('does not create an object URL for a response received after unmounting', async (): Promise<void> => {
    let complete!: (response: Response) => void;
    api.get.mockImplementationOnce(
      () =>
        new Promise<Response>(resolve => {
          complete = resolve;
        })
    );
    const wrapper = preview(file().path);
    await reveal(wrapper);
    wrapper.unmount();
    complete(
      new Response('image', { headers: { 'Content-Type': 'image/png' } })
    );
    await flushPromises();

    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it('does not cache failed responses and keeps the native image fallback', async (): Promise<void> => {
    const path = file().path;
    api.get.mockResolvedValueOnce(new Response(null, { status: 404 }));
    const first = preview(path);
    await reveal(first);
    expect(first.get('img').attributes('src')).toContain(path);
    first.unmount();
    const second = preview(path);
    await reveal(second);

    expect(api.get).toHaveBeenCalledTimes(2);
    expect(second.get('img').attributes('src')).toMatch(/^blob:/);
  });

  it('keeps local images and unsupported file fallbacks without cached requests', async (): Promise<void> => {
    const local = preview('data:image/png;base64,AA==');
    const unsupported = preview('drawing.txt');
    await flushPromises();

    expect(local.get('img').attributes('src')).toBe(
      'data:image/png;base64,AA=='
    );
    expect(unsupported.get('img').attributes('src')).toContain('not_fount_img');
    expect(api.get).not.toHaveBeenCalled();
  });
});
