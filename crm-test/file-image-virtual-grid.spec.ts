import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import FileImageList from '@/components/FileBase/FileImageList.vue';
import type { IFileImageCardFile } from '@/components/FileBase/interfaces/file-image-card';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { FILE_CARD_DRAG_TYPE } from '@/components/FileBase/extenstions/file-drag';
import type { TFileDragTestTransfer } from './interface/file-drag';

enableAutoUnmount(afterEach);

const resizeCallbacks = new Map<Element, ResizeObserverCallback>();
const intersections = new Map<Element, (visible: boolean) => void>();
const originalViewportHeight = window.innerHeight;
let viewportWidth = 530;
let viewportHeight = 400;
let pageScrollTop = 0;
let gridOffsetTop = 0;

/** Создаёт документы с сохранённым размером, не требующие сетевых проверок. */
const files = (count: number): IFileImageCardFile[] =>
  Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Изображение ${index + 1}.png`,
    path: `fixture/virtual/${index + 1}.png`,
    size: 1024,
    createdAt: '2026-11-16T12:00:00.000Z'
  }));

/** Пропускает кадр браузера, измерение сетки и последующее обновление Vue. */
const renderFrame = async (): Promise<void> => {
  await vi.advanceTimersByTimeAsync(32);
  await flushPromises();
};

/** Монтирует настоящие карточки с управляемой геометрией страницы в jsdom. */
const grid = async (
  count = 1000,
  hasMore = false
): Promise<ReturnType<typeof mount>> => {
  const wrapper: ReturnType<typeof mount> = mount(FileImageList, {
    attachTo: document.body,
    props: {
      files: files(count),
      modelValue: new Set<number>(),
      canMoveFiles: true,
      hasMore,
      'onUpdate:modelValue': (ids: Set<number>): void => {
        void wrapper.setProps({ modelValue: ids });
      }
    },
    global: {
      directives: { permissionDisabled: vPermissionDisabled },
      stubs: { teleport: true }
    }
  });
  await renderFrame();

  return wrapper;
};

/** Сдвигает сетку относительно окна и отправляет событие прокрутки страницы. */
const scrollTo = async (top: number): Promise<void> => {
  pageScrollTop = top;
  window.dispatchEvent(new Event('scroll'));
  await renderFrame();
};

beforeEach((): void => {
  vi.useFakeTimers({
    toFake: ['requestAnimationFrame', 'cancelAnimationFrame']
  });
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    value: vi.fn()
  });
  resizeCallbacks.clear();
  intersections.clear();
  viewportWidth = 530;
  viewportHeight = 400;
  window.innerHeight = viewportHeight;
  pageScrollTop = 0;
  gridOffsetTop = 0;
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(
    function (this: HTMLElement): number {
      return this.matches('.file-image-list__grid') ? viewportWidth : 0;
    }
  );
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement): DOMRect {
      return new DOMRect(
        0,
        this.matches('.file-image-list__grid_virtual')
          ? gridOffsetTop - pageScrollTop
          : 0,
        viewportWidth,
        this.matches('.file-image-card') ? 188 : viewportHeight
      );
    }
  );
  vi.spyOn(globalThis, 'ResizeObserver').mockImplementation(callback => {
    const observer: ResizeObserver = {
      /** Сохраняет обработчик изменения размеров конкретного элемента. */
      observe(target): void {
        resizeCallbacks.set(target, callback);
      },
      /** Завершает наблюдение конкретного элемента. */
      unobserve(target): void {
        resizeCallbacks.delete(target);
      },
      /** Удаляет все регистрации этого наблюдателя. */
      disconnect(): void {
        for (const [target, handler] of resizeCallbacks) {
          if (handler === callback) resizeCallbacks.delete(target);
        }
      }
    };

    return observer;
  });
  vi.spyOn(globalThis, 'IntersectionObserver').mockImplementation(
    (callback, options) => {
      const targets = new Set<Element>();
      const observer: IntersectionObserver = {
        root: options?.root ?? null,
        rootMargin: options?.rootMargin ?? '0px',
        thresholds: [0],
        /** Регистрирует управляемое появление конца сетки на странице. */
        observe(target): void {
          targets.add(target);
          intersections.set(target, (visible): void => {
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
        /** Убирает отдельный элемент из наблюдения. */
        unobserve(target): void {
          targets.delete(target);
          intersections.delete(target);
        },
        /** Освобождает все регистрации этого наблюдателя. */
        disconnect(): void {
          targets.forEach(target => intersections.delete(target));
          targets.clear();
        },
        /** jsdom не добавляет событий видимости самостоятельно. */
        takeRecords(): IntersectionObserverEntry[] {
          return [];
        }
      };

      return observer;
    }
  );
});

afterEach((): void => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  window.innerHeight = originalViewportHeight;
});

describe('Virtual file image grid', (): void => {
  it('bounds the DOM for 10,000 files while preserving scroll length and the last partial row', async (): Promise<void> => {
    const wrapper = await grid(10000);

    expect(wrapper.findAll('.file-image-card').length).toBeLessThanOrEqual(18);
    expect(wrapper.find('[data-testid="FileImageList-Card1"]').exists()).toBe(
      true
    );
    expect(
      wrapper.find('[data-testid="FileImageList-Card10000"]').exists()
    ).toBe(false);
    expect(
      wrapper.get<HTMLElement>('.file-image-list__grid_virtual').element.style
        .height
    ).toBe('666788px');

    expect(wrapper.find('.scroll-wrapper').exists()).toBe(false);
    await scrollTo(300000);
    expect(wrapper.find('[data-testid="FileImageList-Card1"]').exists()).toBe(
      false
    );
    expect(wrapper.findAll('.file-image-card').length).toBeLessThanOrEqual(21);
    expect(
      wrapper.find('[data-testid="FileImageList-Card4501"]').exists()
    ).toBe(true);

    await scrollTo(666388);
    expect(
      wrapper.find('[data-testid="FileImageList-Card10000"]').exists()
    ).toBe(true);
    expect(wrapper.findAll('.file-image-card').length).toBeLessThanOrEqual(18);
  });

  it('restores a checked card after unmounting and can clear offscreen selections', async (): Promise<void> => {
    const wrapper = await grid();
    const checkbox = '[data-testid="FileImageList-Card1-Checkbox"]';
    await wrapper.get(checkbox).setValue(true);
    await flushPromises();
    await scrollTo(30000);

    expect(wrapper.find(checkbox).exists()).toBe(false);
    expect(wrapper.props('modelValue')).toEqual(new Set([1]));
    await scrollTo(0);
    expect(wrapper.get<HTMLInputElement>(checkbox).element.checked).toBe(true);

    await scrollTo(30000);
    await wrapper.setProps({ modelValue: new Set<number>() });
    await scrollTo(0);
    expect(wrapper.get<HTMLInputElement>(checkbox).element.checked).toBe(false);
  });

  it('loads more through the viewport observer once per page and preserves the page position', async (): Promise<void> => {
    const wrapper = await grid(1000, true);
    await scrollTo(66388);
    const sentinel = wrapper.get(
      '[data-testid="FileImageList-PaginationSentinel"]'
    ).element;
    const intersect = intersections.get(sentinel)!;

    intersect(false);
    expect(wrapper.emitted('loadMore')).toBeUndefined();
    intersect(true);
    intersect(true);
    expect(wrapper.emitted('loadMore')).toHaveLength(1);
    expect(intersections.has(sentinel)).toBe(false);

    await wrapper.setProps({ isPaginating: true });
    expect(intersections.has(sentinel)).toBe(false);
    await wrapper.setProps({ files: files(1250), isPaginating: false });
    await renderFrame();
    expect(pageScrollTop).toBe(66388);
    expect(wrapper.findAll('.file-image-card').length).toBeLessThanOrEqual(21);
    expect(IntersectionObserver).toHaveBeenCalledWith(expect.any(Function), {
      root: null,
      rootMargin: '0px 0px 200px 0px'
    });
    intersections.get(sentinel)!(true);
    expect(wrapper.emitted('loadMore')).toHaveLength(2);

    await wrapper.setProps({ hasMore: false });
    expect(
      wrapper.find('[data-testid="FileImageList-PaginationSentinel"]').exists()
    ).toBe(false);
    await scrollTo(82988);
    expect(
      wrapper.find('[data-testid="FileImageList-Card1250"]').exists()
    ).toBe(true);
  });

  it('accounts for the grid offset and folder height changes during page scrolling', async (): Promise<void> => {
    gridOffsetTop = 1200;
    const wrapper = await grid();
    await scrollTo(11200);

    expect(wrapper.find('[data-testid="FileImageList-Card145"]').exists()).toBe(
      true
    );
    gridOffsetTop += 2000;
    resizeCallbacks.get(document.body)?.(
      [],
      new ResizeObserver((): void => {})
    );
    await renderFrame();

    expect(wrapper.find('[data-testid="FileImageList-Card115"]').exists()).toBe(
      true
    );
    expect(wrapper.find('[data-testid="FileImageList-Card145"]').exists()).toBe(
      false
    );
    expect(pageScrollTop).toBe(11200);
  });

  it('stops observing after an error and resumes after a successful manual retry', async (): Promise<void> => {
    const wrapper = await grid(1, true);
    const sentinel = wrapper.get(
      '[data-testid="FileImageList-PaginationSentinel"]'
    ).element;
    const staleIntersection = intersections.get(sentinel)!;
    await wrapper.setProps({ isErrorFetch: true });

    staleIntersection(true);
    expect(wrapper.emitted('loadMore')).toBeUndefined();
    expect(intersections.has(sentinel)).toBe(false);
    await wrapper.get('[data-testid="FileImageList-Refresh"]').trigger('click');
    expect(wrapper.emitted('refresh')).toHaveLength(1);
    await wrapper.setProps({ isLoading: true });
    expect(
      wrapper.find('[data-testid="FileImageList-PaginationSentinel"]').exists()
    ).toBe(false);
    await wrapper.setProps({ isLoading: false, isErrorFetch: false });
    const restoredSentinel = wrapper.get(
      '[data-testid="FileImageList-PaginationSentinel"]'
    ).element;

    intersections.get(restoredSentinel)!(true);
    expect(wrapper.emitted('loadMore')).toHaveLength(1);
  });

  it('disconnects observers and page listeners on unmount and ignores queued intersections', async (): Promise<void> => {
    const removeListener = vi.spyOn(window, 'removeEventListener');
    const wrapper = await grid(1, true);
    const sentinel = wrapper.get(
      '[data-testid="FileImageList-PaginationSentinel"]'
    ).element;
    const staleIntersection = intersections.get(sentinel)!;
    wrapper.unmount();
    staleIntersection(true);

    expect(wrapper.emitted('loadMore')).toBeUndefined();
    expect(intersections.has(sentinel)).toBe(false);
    expect(resizeCallbacks.size).toBe(0);
    expect(removeListener).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(removeListener).toHaveBeenCalledWith('resize', expect.any(Function));
  });

  it('reflows columns on resize without changing the set of available files', async (): Promise<void> => {
    const wrapper = await grid(1000);
    await scrollTo(10000);
    viewportWidth = 890;
    viewportHeight = 600;
    window.innerHeight = viewportHeight;
    window.dispatchEvent(new Event('resize'));
    await renderFrame();

    expect(
      wrapper.get<HTMLElement>('.file-image-list__grid_virtual').element.style
        .height
    ).toBe('39988px');
    expect(wrapper.findAll('.file-image-card').length).toBeLessThanOrEqual(40);
    expect(wrapper.find('[data-testid="FileImageList-Card251"]').exists()).toBe(
      true
    );
    await scrollTo(39388);
    expect(
      wrapper.find('[data-testid="FileImageList-Card1000"]').exists()
    ).toBe(true);
  });

  it('shows a short replacement list and empty, error and loading states after a deep scroll', async (): Promise<void> => {
    const wrapper = await grid();
    await scrollTo(60000);
    await wrapper.setProps({ files: files(2) });
    await renderFrame();
    expect(wrapper.findAll('.file-image-card')).toHaveLength(2);

    await wrapper.setProps({ isLoading: true });
    expect(
      wrapper.findAll('[data-testid="FileImageList-Skeleton"]')
    ).toHaveLength(8);
    expect(wrapper.findAll('.file-image-card')).toHaveLength(0);
    await wrapper.setProps({ isLoading: false, files: [] });
    expect(wrapper.get('[data-testid="FileImageList-Empty"]').text()).toContain(
      'Создать'
    );
    await wrapper.setProps({ isErrorFetch: true });
    expect(wrapper.find('[data-testid="FileImageList-Empty"]').exists()).toBe(
      false
    );
    expect(wrapper.find('[data-testid="FileImageList-Error"]').exists()).toBe(
      true
    );
  });

  it('retains the native drag source across scroll and releases it after dragend', async (): Promise<void> => {
    const wrapper = await grid();
    const card = wrapper.get('[data-testid="FileImageList-Card1"]');
    const values = new Map<string, string>();
    const transfer: TFileDragTestTransfer = {
      types: [],
      effectAllowed: 'none',
      dropEffect: 'none',
      getData: (type: string): string => values.get(type) ?? '',
      setData: (type: string, value: string): void => {
        values.set(type, value);
      },
      clearData: (): void => values.clear(),
      setDragImage: (): void => {}
    };
    await card.trigger('dragstart', { dataTransfer: transfer });
    expect(values.get(FILE_CARD_DRAG_TYPE)).toBe('1');
    await scrollTo(30000);
    expect(wrapper.get('[data-testid="FileImageList-Card1"]').element).toBe(
      card.element
    );
    expect(wrapper.findAll('.file-image-card').length).toBeLessThanOrEqual(24);

    await card.trigger('dragend');
    await renderFrame();
    expect(wrapper.find('[data-testid="FileImageList-Card1"]').exists()).toBe(
      false
    );
  });

  it('keeps a focused card mounted while other rows leave the viewport', async (): Promise<void> => {
    const wrapper = await grid();
    const name = wrapper.get<HTMLElement>(
      '[data-testid="FileImageList-Card1-Name"]'
    );
    name.element.focus();
    await scrollTo(30000);

    expect(document.activeElement).toBe(name.element);
    expect(wrapper.findAll('.file-image-card').length).toBeLessThanOrEqual(24);

    name.element.blur();
    await renderFrame();
    expect(wrapper.find('[data-testid="FileImageList-Card1"]').exists()).toBe(
      false
    );
  });
});
