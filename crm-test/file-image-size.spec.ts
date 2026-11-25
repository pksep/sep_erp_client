import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import FileImageCard from '@/components/FileBase/FileImageCard.vue';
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
