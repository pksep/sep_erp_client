import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import FileImageCard from '@/components/FileBase/FileImageCard.vue';
import FileImagePreview from '@/components/FileBase/FileImagePreview.vue';
import BaseImage from '@/UI/Files/BaseImage.vue';
import type { IFileImageCardFile } from '@/components/FileBase/interfaces/file-image-card';
import useFile from '@/extensions/file/use-file';
import { useAuthStore } from '@/stores/auth';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';

const api = vi.hoisted(() => ({ head: vi.fn(), get: vi.fn() }));

vi.mock('@/utils/api/image-api', () => ({ default: api }));
vi.mock('@/stores/auth', async () => {
  const { reactive } = await import('vue');
  const auth = reactive({ getAuth: { id: 17 }, _sessionRevision: 0 });

  return { useAuthStore: (): typeof auth => auth };
});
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
  useAuthStore()._sessionRevision = 0;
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
    expect(visibility.has(reopened.element)).toBe(false);
    await flushPromises();

    expect(reopened.get('[data-testid="FileSize-Size"]').text()).toBe('8.1 МБ');
    expect(api.head).toHaveBeenCalledTimes(1);
  });

  it('refreshes cached size after the document version changes at the same path', async (): Promise<void> => {
    const document = { ...file(), updatedAt: '2026-11-16T12:00:00Z' };
    const wrapper = card(document);
    visibility.get(wrapper.element)?.(true);
    await flushPromises();
    api.head.mockResolvedValueOnce(
      new Response(null, { headers: { 'Content-Length': '2048' } })
    );
    await wrapper.setProps({
      file: { ...document, updatedAt: '2026-11-17T12:00:00Z' }
    });
    await flushPromises();

    expect(api.head).toHaveBeenCalledTimes(2);
    expect(wrapper.get('[data-testid="FileSize-Size"]').text()).toBe('2 КБ');
  });

  it('does not reuse metadata from the previous session', async (): Promise<void> => {
    const document = file();
    const first = card(document);
    visibility.get(first.element)?.(true);
    await flushPromises();
    first.unmount();
    useAuthStore()._sessionRevision++;
    const second = card(document);

    expect(second.find('[data-testid="FileSize-Size"]').exists()).toBe(false);
    visibility.get(second.element)?.(true);
    await flushPromises();
    expect(api.head).toHaveBeenCalledTimes(2);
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
    visibility.get(wrapper.element)?.(true);
    await flushPromises();
    finishFirst?.(new Response(null, { headers: { 'Content-Length': '1' } }));
    await flushPromises();

    expect(api.head).toHaveBeenCalledTimes(2);
    expect(wrapper.get('[data-testid="FileSize-Size"]').text()).toBe('8.1 МБ');
  });

  it('clears the recycled file size until the new document is actually visible', async (): Promise<void> => {
    const wrapper = card(file());
    visibility.get(wrapper.element)?.(true);
    await flushPromises();
    expect(wrapper.get('[data-testid="FileSize-Size"]').text()).toBe('8.1 МБ');
    await wrapper.setProps({ file: file() });
    await flushPromises();

    expect(wrapper.find('[data-testid="FileSize-Size"]').exists()).toBe(false);
    expect(api.head).toHaveBeenCalledTimes(1);
    visibility.get(wrapper.element)?.(true);
    await flushPromises();
    expect(api.head).toHaveBeenCalledTimes(2);
    expect(wrapper.get('[data-testid="FileSize-Size"]').text()).toBe('8.1 МБ');
  });

  it('measures a truncated name on hover and focus instead of on every card mount', async (): Promise<void> => {
    const document = file(1024);
    const wrapper = card(document);
    const name = wrapper.get<HTMLElement>('[data-testid="FileSize-Name"]');
    Object.defineProperties(name.element, {
      scrollHeight: { configurable: true, get: (): number => 80 },
      clientHeight: { configurable: true, get: (): number => 36 }
    });
    expect(name.attributes('title')).toBeUndefined();
    await name.trigger('mouseenter');
    expect(name.attributes('title')).toBe(document.name);
    await wrapper.setProps({ file: file(1024) });
    expect(name.attributes('title')).toBeUndefined();
    name.element.focus();
    await flushPromises();
    expect(name.attributes('title')).toBe(wrapper.props('file').name);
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
  it('keeps successful sizes after more than 250 different files were viewed', async (): Promise<void> => {
    const { getFileSize, getCachedFileSize } = useFile();
    const first = file().path;
    await getFileSize(first);
    await Promise.all(
      Array.from({ length: 300 }, () => getFileSize(file().path))
    );

    expect(getCachedFileSize(first)).toBe(8493466);
    await getFileSize(first);
    expect(api.head).toHaveBeenCalledTimes(301);
  });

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

  it('loads only near the viewport and reuses the same image resource after remounting', async (): Promise<void> => {
    const path = file().path;
    const first = preview(path);
    await flushPromises();
    expect(api.get).not.toHaveBeenCalled();
    await reveal(first);
    const firstUrl = first.get('img').attributes('src');
    expect(firstUrl).toMatch(/^blob:cached-image-/);
    first.unmount();
    expect(URL.revokeObjectURL).not.toHaveBeenCalledWith(firstUrl);

    const second = preview(path);
    await flushPromises();
    expect(visibility.has(second.element)).toBe(false);
    expect(second.find('img').exists()).toBe(true);
    expect(api.get).toHaveBeenCalledTimes(1);
    expect(second.get('img').attributes('src')).toBe(firstUrl);
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
  });

  it('restores an image immediately after viewing more than 250 other files', async (): Promise<void> => {
    const path = file().path;
    const first = preview(path);
    await reveal(first);
    first.unmount();
    const { getImageBlob } = useFile();
    await Promise.all(
      Array.from({ length: 300 }, () => getImageBlob(file().path))
    );
    const reopened = preview(path);
    await flushPromises();

    expect(reopened.get('img').attributes('src')).toMatch(
      /^blob:cached-image-/
    );
    expect(visibility.has(reopened.element)).toBe(false);
    expect(api.get).toHaveBeenCalledTimes(301);
  });

  it('reloads the preview after a session change instead of using the old cached bytes', async (): Promise<void> => {
    const path = file().path;
    const first = preview(path);
    await reveal(first);
    first.unmount();
    useAuthStore()._sessionRevision++;
    const second = preview(path);
    await reveal(second);

    expect(api.get).toHaveBeenCalledTimes(2);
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
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(first.get('img').attributes('src')).toBe(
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
    expect(URL.revokeObjectURL).not.toHaveBeenCalledWith(previousUrl);
    expect(wrapper.get('img').attributes('src')).not.toBe(previousUrl);
  });

  it('keeps an evicted image alive for its remaining card and releases it after the last owner leaves', async (): Promise<void> => {
    const path = file().path;
    const blob = new Blob(['image'], { type: 'image/png' });
    // Вес записи проверяет вытеснение без выделения десятков мегабайт в тесте.
    Object.defineProperty(blob, 'size', { value: 33 * 1024 * 1024 });
    const response = new Response('image');
    vi.spyOn(response, 'blob').mockResolvedValue(blob);
    api.get.mockResolvedValueOnce(response);
    const first = preview(path);
    await reveal(first);
    const second = preview(path);
    await flushPromises();
    const url = first.get('img').attributes('src');
    first.unmount();

    const otherBlob = new Blob(['other-image'], { type: 'image/png' });
    Object.defineProperty(otherBlob, 'size', { value: 33 * 1024 * 1024 });
    const otherResponse = new Response('image');
    vi.spyOn(otherResponse, 'blob').mockResolvedValue(otherBlob);
    api.get.mockResolvedValueOnce(otherResponse);
    await useFile().getImageBlob(file().path);

    expect(URL.revokeObjectURL).not.toHaveBeenCalledWith(url);
    expect(second.get('img').attributes('src')).toBe(url);
    second.unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith(url);

    const reopened = preview(path);
    await reveal(reopened);
    expect(api.get).toHaveBeenCalledTimes(3);
    expect(reopened.get('img').attributes('src')).not.toBe(url);
  });

  it('releases cached URLs without owners when their bytes are evicted', async (): Promise<void> => {
    const first = preview(file().path);
    await reveal(first);
    const url = first.get('img').attributes('src');
    first.unmount();

    for (let index = 0; index < 2; index++) {
      const blob = new Blob(['image'], { type: 'image/png' });
      Object.defineProperty(blob, 'size', { value: 33 * 1024 * 1024 });
      const response = new Response('image');
      vi.spyOn(response, 'blob').mockResolvedValue(blob);
      api.get.mockResolvedValueOnce(response);
      await useFile().getImageBlob(file().path);
    }

    expect(URL.revokeObjectURL).toHaveBeenCalledWith(url);
  });

  it('releases an image larger than the cache limit as soon as its card unmounts', async (): Promise<void> => {
    const blob = new Blob(['image'], { type: 'image/png' });
    Object.defineProperty(blob, 'size', { value: 65 * 1024 * 1024 });
    const response = new Response('image');
    vi.spyOn(response, 'blob').mockResolvedValue(blob);
    api.get.mockResolvedValueOnce(response);
    const wrapper = preview(file().path);
    await reveal(wrapper);
    const url = wrapper.get('img').attributes('src');
    expect(URL.revokeObjectURL).not.toHaveBeenCalledWith(url);

    wrapper.unmount();

    expect(URL.revokeObjectURL).toHaveBeenCalledWith(url);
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

  /** Переиспользованное превью документа не должно сохранять фотографию прошлого файла. */
  it('clears a recycled photo for a document and restores the cached photo afterwards', async (): Promise<void> => {
    const path = file().path;
    const wrapper = preview(path);
    await reveal(wrapper);
    const photoUrl = wrapper.get('img').attributes('src');

    // Как и виртуальная сетка, меняем файл без пересоздания компонента изображения.
    await wrapper.setProps({ src: 'fixture/document.docx' });
    await flushPromises();

    expect(wrapper.get('img').attributes('src')).toContain('not_fount_img');
    expect(api.get).toHaveBeenCalledTimes(1);

    // Возврат к фотографии сохраняет прежний URL и не требует повторной загрузки.
    await wrapper.setProps({ src: path });
    await flushPromises();

    expect(wrapper.get('img').attributes('src')).toBe(photoUrl);
    expect(api.get).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).not.toHaveBeenCalledWith(photoUrl);
  });

  it('keeps a local blob when only its version changes and releases it when the preview leaves', async (): Promise<void> => {
    const wrapper = preview('blob:local-file-preview', 'first');
    await flushPromises();
    await wrapper.setProps({ version: 'second' });

    expect(wrapper.get('img').attributes('src')).toBe(
      'blob:local-file-preview'
    );
    expect(URL.revokeObjectURL).not.toHaveBeenCalledWith(
      'blob:local-file-preview'
    );
    wrapper.unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:local-file-preview');
  });

  it('preserves automatic URL cleanup for BaseImage consumers outside the preview cache', async (): Promise<void> => {
    const wrapper = mount(BaseImage, { props: { src: 'blob:uploaded-first' } });
    await flushPromises();
    await wrapper.setProps({ src: 'blob:uploaded-second' });

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:uploaded-first');
    wrapper.unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:uploaded-second');
  });
});
