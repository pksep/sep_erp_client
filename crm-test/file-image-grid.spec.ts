import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import FileImageList from '@/components/FileBase/FileImageList.vue';
import FileFolderList from '@/components/FileBase/FileFolderList.vue';
import * as elementObservers from '@/utils/observers/shared-element-observers';
import type { IFileImageCardFile } from '@/components/FileBase/interfaces/file-image-card';
import type { IFileFolder } from '@/components/FileBase/interfaces/file-folder';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { FILE_CARD_DRAG_TYPE } from '@/components/FileBase/extenstions/file-drag';
import type { TFileDragTestTransfer } from './interface/file-drag';

enableAutoUnmount(afterEach);

const intersections = new Map<Element, (visible: boolean) => void>();
const originalStyle = window.getComputedStyle;
const originalBounds = HTMLElement.prototype.getBoundingClientRect;
const originalViewport = Object.getOwnPropertyDescriptor(window, 'innerHeight');
const originalScrollY = Object.getOwnPropertyDescriptor(window, 'scrollY');
let scrollPosition = 0;
let gridOffsetTop = 200;

/** Дожидается одного объединённого обновления окна карточек и отрисовки Vue. */
const scrollGrid = async (position: number): Promise<void> => {
  scrollPosition = position;
  window.dispatchEvent(new Event('scroll'));
  await new Promise<void>(resolve =>
    window.requestAnimationFrame(() => resolve())
  );
  await flushPromises();
};

/** Позволяет менять ширину CSS-сетки без отсутствующего в jsdom layout. */
const trackGridResizes = (): Map<Element, () => void> => {
  const callbacks = new Map<Element, () => void>();
  const subscriptions = new Map<Element, Set<() => void>>();

  vi.spyOn(elementObservers, 'observeElementResize').mockImplementation(
    (element, callback): (() => void) => {
      // Карточки и их сетка сохраняют независимые подписки на размер.
      const listeners = subscriptions.get(element) ?? new Set<() => void>();
      listeners.add(callback);
      subscriptions.set(element, listeners);
      callbacks.set(element, (): void => {
        for (const listener of [...listeners]) listener();
      });

      return (): void => {
        listeners.delete(callback);
        if (!listeners.size) {
          callbacks.delete(element);
          subscriptions.delete(element);
        }
      };
    }
  );

  return callbacks;
};

/** Создаёт загруженную страницу документов с готовыми метаданными. */
const files = (count: number): IFileImageCardFile[] =>
  Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Изображение ${index + 1}.png`,
    path: `fixture/grid/${index + 1}.png`,
    size: 1024,
    createdAt: '2026-11-16T12:00:00.000Z'
  }));

/** Монтирует настоящие карточки и обработчик пагинации сетки. */
const grid = async (
  count = 32,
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
  await flushPromises();

  return wrapper;
};

beforeEach((): void => {
  intersections.clear();
  scrollPosition = 0;
  gridOffsetTop = 200;
  Object.defineProperty(document, 'elementFromPoint', {
    configurable: true,
    value: (): Element | null => null
  });
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: 600
  });
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    get: (): number => scrollPosition
  });
  vi.spyOn(window, 'scrollTo').mockImplementation(
    (options?: ScrollToOptions | number, top?: number): void => {
      // jsdom не прокручивает документ: моделируем фактическую координату окна.
      scrollPosition =
        typeof options === 'number' ? top ?? 0 : options?.top ?? scrollPosition;
      window.dispatchEvent(new Event('scroll'));
    }
  );
  vi.spyOn(window, 'getComputedStyle').mockImplementation(
    (element, pseudo): CSSStyleDeclaration => {
      const style = originalStyle(element, pseudo);

      if (element.classList.contains('file-image-list__grid')) {
        if (!style.gridTemplateColumns)
          Object.defineProperty(style, 'gridTemplateColumns', {
            value: '170px 170px 170px 170px'
          });
        if (!style.rowGap)
          Object.defineProperty(style, 'rowGap', { value: '10px' });
      }

      return style;
    }
  );
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement): DOMRect {
      if (this.classList.contains('file-image-list__grid'))
        return new DOMRect(
          0,
          gridOffsetTop - scrollPosition,
          710,
          Number.parseFloat(this.style.height) || 190
        );
      if (this.classList.contains('file-image-card'))
        return new DOMRect(0, 0, 170, 190);

      return originalBounds.call(this);
    }
  );
  vi.spyOn(globalThis, 'IntersectionObserver').mockImplementation(
    (callback, options) => {
      const targets = new Set<Element>();
      const observer: IntersectionObserver = {
        root: options?.root ?? null,
        rootMargin: options?.rootMargin ?? '0px',
        thresholds: [0],
        /** Регистрирует управляемое появление элемента на странице. */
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
        /** jsdom не добавляет события видимости самостоятельно. */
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
  if (originalViewport)
    Object.defineProperty(window, 'innerHeight', originalViewport);
  if (originalScrollY)
    Object.defineProperty(window, 'scrollY', originalScrollY);
});

describe('File image grid', (): void => {
  it('renders the visible rows and one screen above and below while reserving the full height', async (): Promise<void> => {
    const wrapper = await grid(250);
    const height = wrapper.get<HTMLElement>('.file-image-list__grid').element
      .style.height;

    expect(wrapper.findAll('.file-image-card')).toHaveLength(24);
    expect(height).toBe('12590px');
    await scrollGrid(3000);

    expect(wrapper.findAll('.file-image-card')).toHaveLength(40);
    expect(
      wrapper.get('[data-testid="FileImageList-Card45"]').attributes('style')
    ).toContain('top: 2200px');
    expect(wrapper.find('[data-testid="FileImageList-Card44"]').exists()).toBe(
      false
    );
    expect(wrapper.find('[data-testid="FileImageList-Card84"]').exists()).toBe(
      true
    );
    expect(wrapper.find('[data-testid="FileImageList-Card85"]').exists()).toBe(
      false
    );
    expect(wrapper.find('[data-testid="FileImageList-Card1"]').exists()).toBe(
      false
    );
    expect(
      wrapper.get<HTMLElement>('.file-image-list__grid').element.style.height
    ).toBe(height);
    expect(wrapper.find('.scroll-wrapper__slot').exists()).toBe(false);
  });

  it('reuses the existing card elements without carrying selection or actions to another file', async (): Promise<void> => {
    const wrapper = await grid(250);
    await scrollGrid(3000);
    await wrapper
      .get('[data-testid="FileImageList-Card45-Checkbox"]')
      .setValue(true);
    const elements = new Set(
      wrapper.findAll('.file-image-card').map(card => card.element)
    );
    // Частичные сдвиги строки не должны поочерёдно создавать и удалять её карточки.
    for (const position of [3050, 3100, 3150, 3200]) {
      await scrollGrid(position);
      expect(
        wrapper
          .findAll('.file-image-card')
          .every(card => elements.has(card.element))
      ).toBe(true);
    }
    for (const id of [85, 86, 87, 88]) {
      expect(
        wrapper.get<HTMLInputElement>(
          `[data-testid="FileImageList-Card${id}-Checkbox"]`
        ).element.checked
      ).toBe(false);
    }
    await wrapper
      .get('[data-testid="FileImageList-Card85-Open"]')
      .trigger('click');
    expect(wrapper.emitted('action')?.at(-1)).toEqual([
      'open',
      expect.objectContaining({ id: 85 })
    ]);
    await scrollGrid(3000);
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="FileImageList-Card45-Checkbox"]'
      ).element.checked
    ).toBe(true);
  });

  it('restores checked files after their cards leave the DOM and return', async (): Promise<void> => {
    const wrapper = await grid(250);
    await wrapper
      .get('[data-testid="FileImageList-Card1-Checkbox"]')
      .setValue(true);
    await scrollGrid(3000);
    expect(wrapper.find('[data-testid="FileImageList-Card1"]').exists()).toBe(
      false
    );
    await scrollGrid(0);

    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="FileImageList-Card1-Checkbox"]'
      ).element.checked
    ).toBe(true);
  });

  it('scrolls through reused rows without layout reads, menu scans or renewed resize subscriptions', async (): Promise<void> => {
    trackGridResizes();
    const wrapper = await grid(250);
    await scrollGrid(3000);
    const element = wrapper.get<HTMLElement>('.file-image-list__grid').element;
    const query = vi.spyOn(element, 'querySelector');
    const bounds = vi.mocked(HTMLElement.prototype.getBoundingClientRect);
    bounds.mockClear();
    vi.mocked(elementObservers.observeElementResize).mockClear();

    await scrollGrid(3200);

    expect(bounds).not.toHaveBeenCalled();
    expect(query).not.toHaveBeenCalled();
    expect(elementObservers.observeElementResize).not.toHaveBeenCalled();
    expect(wrapper.find('[data-testid="FileImageList-Card85"]').exists()).toBe(
      true
    );
  });

  it('updates the cached grid position when folders above it change the page layout', async (): Promise<void> => {
    const callbacks = trackGridResizes();
    const wrapper = await grid(250);
    await scrollGrid(3000);
    gridOffsetTop += 400;
    callbacks.get(document.body)!();
    await scrollGrid(3000);

    expect(wrapper.find('[data-testid="FileImageList-Card37"]').exists()).toBe(
      true
    );
    expect(
      wrapper
        .get('[data-testid="FileImageList-Card37"]')
        .attributes('data-file-virtual-index')
    ).toBe('36');
  });

  it('keeps a focused drag source mounted outside the window until the interaction ends', async (): Promise<void> => {
    const wrapper = await grid(250);
    const card = wrapper.get('[data-testid="FileImageList-Card1"]');
    const name = wrapper.get<HTMLElement>(
      '[data-testid="FileImageList-Card1-Name"]'
    );
    name.element.focus();
    await card.trigger('dragstart', {
      dataTransfer: {
        clearData: vi.fn(),
        setData: vi.fn(),
        setDragImage: vi.fn(),
        effectAllowed: 'none'
      }
    });
    await scrollGrid(3000);

    expect(wrapper.get('[data-testid="FileImageList-Card1"]').element).toBe(
      card.element
    );
    expect(document.activeElement).toBe(name.element);
    expect(wrapper.findAll('.file-image-card')).toHaveLength(41);
    name.element.blur();
    await card.trigger('dragend');
    await scrollGrid(3000);
    expect(wrapper.find('[data-testid="FileImageList-Card1"]').exists()).toBe(
      false
    );
  });

  it('preserves the focused document when a preceding file is removed outside the window', async (): Promise<void> => {
    const wrapper = await grid(250);
    const name = wrapper.get<HTMLElement>(
      '[data-testid="FileImageList-Card5-Name"]'
    );
    name.element.focus();
    await scrollGrid(3000);
    await wrapper.setProps({ files: files(250).slice(1) });

    expect(
      wrapper.get('[data-testid="FileImageList-Card5-Name"]').element
    ).toBe(name.element);
    expect(document.activeElement).toBe(name.element);
    expect(
      wrapper
        .get('[data-testid="FileImageList-Card5"]')
        .attributes('data-file-virtual-index')
    ).toBe('3');
  });

  it('does not pass focus to a different file when its focused document is removed', async (): Promise<void> => {
    const wrapper = await grid(250);
    await scrollGrid(3000);
    const name = wrapper.get<HTMLElement>(
      '[data-testid="FileImageList-Card49-Name"]'
    );
    name.element.focus();
    await wrapper.setProps({
      files: files(250).filter(file => file.id !== 49)
    });

    expect(document.activeElement).not.toBe(name.element);
    expect(wrapper.find('[data-testid="FileImageList-Card49"]').exists()).toBe(
      false
    );
  });

  it('keeps an open menu owner mounted while the viewport moves away', async (): Promise<void> => {
    const wrapper = await grid(250);
    // YUI закрывает перекрытый trigger; здесь проверяем только удержание открытого меню.
    const trigger = wrapper.get<HTMLElement>(
      '[data-testid="FileImageList-Card1-MenuButton"]'
    ).element;
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: (): Element => trigger
    });
    await wrapper
      .get('[data-testid="FileImageList-Card1-MenuButton"]')
      .trigger('click');
    await flushPromises();
    await scrollGrid(3000);

    expect(
      wrapper
        .get('[data-testid="FileImageList-Card1-MenuButton"]')
        .attributes('aria-expanded')
    ).toBe('true');
    expect(wrapper.findAll('.file-image-card').length).toBeLessThanOrEqual(41);
  });

  it('recalculates the window and reserved height after column and viewport changes', async (): Promise<void> => {
    const callbacks = trackGridResizes();
    const wrapper = await grid(250);
    await scrollGrid(3000);
    const element = wrapper.get<HTMLElement>('.file-image-list__grid').element;
    element.style.gridTemplateColumns = '170px 170px';
    callbacks.get(element)!();
    await flushPromises();

    expect(element.style.height).toBe('24990px');
    expect(wrapper.findAll('.file-image-card')).toHaveLength(20);
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 900
    });
    window.dispatchEvent(new Event('resize'));
    await scrollGrid(3000);
    expect(wrapper.findAll('.file-image-card')).toHaveLength(30);
  });

  it('cancels pending viewport work and releases scroll and resize subscriptions on unmount', async (): Promise<void> => {
    const callbacks = trackGridResizes();
    const removeListener = vi.spyOn(window, 'removeEventListener');
    const cancelFrame = vi.spyOn(window, 'cancelAnimationFrame');
    const wrapper = await grid(250);
    window.dispatchEvent(new Event('scroll'));
    wrapper.unmount();

    expect(removeListener).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(removeListener).toHaveBeenCalledWith('resize', expect.any(Function));
    expect(cancelFrame).toHaveBeenCalled();
    expect(callbacks.size).toBe(0);
  });

  it('appends cards without remounting existing images and preserves checked files', async (): Promise<void> => {
    const wrapper = await grid(2);
    const first = wrapper.get('[data-testid="FileImageList-Card1"]').element;
    await wrapper
      .get('[data-testid="FileImageList-Card1-Checkbox"]')
      .setValue(true);
    await wrapper.setProps({ files: files(4) });

    expect(wrapper.findAll('.file-image-card')).toHaveLength(4);
    expect(wrapper.get('[data-testid="FileImageList-Card1"]').element).toBe(
      first
    );
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="FileImageList-Card1-Checkbox"]'
      ).element.checked
    ).toBe(true);
    await wrapper.setProps({ modelValue: new Set<number>() });
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="FileImageList-Card1-Checkbox"]'
      ).element.checked
    ).toBe(false);
  });

  it('loads through the viewport observer once per page and stops at the end', async (): Promise<void> => {
    const wrapper = await grid(2, true);
    const sentinel = wrapper.get(
      '[data-testid="FileImageList-PaginationSentinel"]'
    ).element;
    const intersect = intersections.get(sentinel)!;

    intersect(false);
    expect(wrapper.emitted('loadMore')).toBeUndefined();
    intersect(true);
    intersect(true);
    expect(wrapper.emitted('loadMore')).toHaveLength(1);
    await wrapper.setProps({ isPaginating: true });
    expect(intersections.has(sentinel)).toBe(false);
    await wrapper.setProps({ files: files(4), isPaginating: false });
    intersections.get(sentinel)!(true);
    expect(wrapper.emitted('loadMore')).toHaveLength(2);
    expect(IntersectionObserver).toHaveBeenCalledWith(expect.any(Function), {
      root: null,
      rootMargin: '0px 0px 200px 0px'
    });
    await wrapper.setProps({ hasMore: false });
    expect(
      wrapper.find('[data-testid="FileImageList-PaginationSentinel"]').exists()
    ).toBe(false);
  });

  it('keeps the exact scroll position when appending files and ignores stale bottom intersections', async (): Promise<void> => {
    const wrapper = await grid(250, true);
    await scrollGrid(12300);
    const sentinel = wrapper.get(
      '[data-testid="FileImageList-PaginationSentinel"]'
    ).element;
    const oldIntersection = intersections.get(sentinel)!;
    oldIntersection(true);
    await wrapper.setProps({ isPaginating: true });
    expect(window.scrollTo).not.toHaveBeenCalled();

    const append = wrapper.setProps({ files: files(500), isPaginating: false });
    // Браузер переносит якорь после изменения DOM, а не до получения новых props.
    queueMicrotask((): void => {
      scrollPosition = 24800;
    });
    await append;
    await flushPromises();
    oldIntersection(true);

    // Не выравниваем новую строку: сохраняем точную координату прежнего экрана.
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 12300,
      behavior: 'instant'
    });
    expect(scrollPosition).toBe(12300);
    expect(wrapper.find('[data-testid="FileImageList-Card251"]').exists()).toBe(
      true
    );
    expect(wrapper.emitted('loadMore')).toHaveLength(1);
  });

  it.each([12280, 3000])(
    'keeps position %i chosen by the user while loading',
    async (position): Promise<void> => {
      const wrapper = await grid(250, true);
      await scrollGrid(12300);
      await wrapper.setProps({ isPaginating: true });
      await scrollGrid(position);
      await wrapper.setProps({ files: files(500), isPaginating: false });

      expect(window.scrollTo).not.toHaveBeenCalled();
      expect(scrollPosition).toBe(position);
    }
  );

  it('does not move the page on a failed batch or after retrying', async (): Promise<void> => {
    const wrapper = await grid(250, true);
    await scrollGrid(12300);
    await wrapper.setProps({ isPaginating: true });
    await wrapper.setProps({ isPaginating: false, isErrorFetch: true });
    expect(window.scrollTo).not.toHaveBeenCalled();
    await wrapper.setProps({ isPaginating: true, isErrorFetch: false });
    await wrapper.setProps({ files: files(500), isPaginating: false });

    expect(window.scrollTo).not.toHaveBeenCalled();
    expect(scrollPosition).toBe(12300);
  });

  it('does not move the page when a batch adds no new files or a filter replaces the list', async (): Promise<void> => {
    const wrapper = await grid(250, true);
    await scrollGrid(12300);
    await wrapper.setProps({ isPaginating: true });
    await wrapper.setProps({ files: files(250), isPaginating: false });
    expect(window.scrollTo).not.toHaveBeenCalled();
    await wrapper.setProps({ isPaginating: true });
    await wrapper.setProps({ isLoading: true });
    await wrapper.setProps({
      files: files(500),
      isLoading: false,
      isPaginating: false
    });

    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('stops observing after an error and resumes after a manual retry', async (): Promise<void> => {
    const wrapper = await grid(1, true);
    const sentinel = wrapper.get(
      '[data-testid="FileImageList-PaginationSentinel"]'
    ).element;
    const staleIntersection = intersections.get(sentinel)!;
    await wrapper.setProps({ isErrorFetch: true });
    staleIntersection(true);
    expect(wrapper.emitted('loadMore')).toBeUndefined();
    await wrapper.get('[data-testid="FileImageList-Refresh"]').trigger('click');
    expect(wrapper.emitted('refresh')).toHaveLength(1);
    await wrapper.setProps({ isLoading: true });
    expect(
      wrapper.find('[data-testid="FileImageList-PaginationSentinel"]').exists()
    ).toBe(false);
    await wrapper.setProps({ isLoading: false, isErrorFetch: false });
    const restored = wrapper.get(
      '[data-testid="FileImageList-PaginationSentinel"]'
    ).element;
    intersections.get(restored)!(true);
    expect(wrapper.emitted('loadMore')).toHaveLength(1);
  });

  it('disconnects pagination on unmount and ignores queued intersections', async (): Promise<void> => {
    const wrapper = await grid(1, true);
    const sentinel = wrapper.get(
      '[data-testid="FileImageList-PaginationSentinel"]'
    ).element;
    const staleIntersection = intersections.get(sentinel)!;
    wrapper.unmount();
    staleIntersection(true);

    expect(wrapper.emitted('loadMore')).toBeUndefined();
    expect(intersections.has(sentinel)).toBe(false);
  });

  it('keeps empty, error and loading states when replacing a loaded list', async (): Promise<void> => {
    const wrapper = await grid();
    await wrapper.setProps({ files: files(2) });
    expect(wrapper.findAll('.file-image-card')).toHaveLength(2);
    await wrapper.setProps({ isLoading: true });
    expect(
      wrapper.findAll('[data-testid="FileImageList-Skeleton"]')
    ).toHaveLength(4);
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

  it('matches skeletons to grid capacity and updates after resizing or replacing the grid', async (): Promise<void> => {
    const callbacks = trackGridResizes();
    // Даже одна карточка должна оставлять заглушки для полной строки сетки.
    const wrapper = await grid(1, true);
    const loadedGrid = wrapper.get<HTMLElement>(
      '.file-image-list__grid'
    ).element;

    loadedGrid.style.gridTemplateColumns = '170px 170px 170px 170px';
    callbacks.get(loadedGrid)!();
    await flushPromises();

    expect(
      wrapper.findAll('[data-testid="FileImageList-PaginationSkeleton"]')
    ).toHaveLength(4);
    expect(
      wrapper.get<HTMLElement>(
        '[data-testid="FileImageList-PaginationSentinel"]'
      ).element.style.gridTemplateColumns
    ).toBe('repeat(4, minmax(0, 1fr))');
    expect(wrapper.emitted('loadMore')).toBeUndefined();

    loadedGrid.style.gridTemplateColumns = '170px 170px';
    callbacks.get(loadedGrid)!();
    await flushPromises();

    expect(
      wrapper.findAll('[data-testid="FileImageList-PaginationSkeleton"]')
    ).toHaveLength(2);
    expect(
      wrapper.get<HTMLElement>(
        '[data-testid="FileImageList-PaginationSentinel"]'
      ).element.style.gridTemplateColumns
    ).toBe('repeat(2, minmax(0, 1fr))');

    await wrapper.setProps({ isLoading: true });
    const loadingGrid = wrapper.get<HTMLElement>(
      '.file-image-list__grid'
    ).element;

    expect(callbacks.has(loadedGrid)).toBe(false);
    loadingGrid.style.gridTemplateColumns = '170px 170px 170px';
    callbacks.get(loadingGrid)!();
    await flushPromises();

    expect(
      wrapper.findAll('[data-testid="FileImageList-Skeleton"]')
    ).toHaveLength(3);

    wrapper.unmount();
    expect(callbacks.has(loadingGrid)).toBe(false);
  });

  it('fills one folder loading row and adapts when its grid is resized', async (): Promise<void> => {
    const callbacks = trackGridResizes();
    const wrapper = mount(FileFolderList, {
      attachTo: document.body,
      props: { folders: [], isLoading: true }
    });
    await flushPromises();
    const folderGrid = wrapper.get<HTMLElement>(
      '.file-folder-list__items'
    ).element;

    folderGrid.style.gridTemplateColumns = '140px 140px 140px 140px 140px';
    callbacks.get(folderGrid)!();
    await flushPromises();

    expect(
      wrapper.findAll('[data-testid="FileFolderList-Skeleton"]')
    ).toHaveLength(5);

    folderGrid.style.gridTemplateColumns = '140px';
    callbacks.get(folderGrid)!();
    await flushPromises();

    expect(
      wrapper.findAll('[data-testid="FileFolderList-Skeleton"]')
    ).toHaveLength(1);
  });

  it('preserves the drag source and keyboard focus while the page scrolls', async (): Promise<void> => {
    const wrapper = await grid(2);
    const card = wrapper.get('[data-testid="FileImageList-Card1"]');
    const name = wrapper.get<HTMLElement>(
      '[data-testid="FileImageList-Card1-Name"]'
    );
    name.element.focus();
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
    window.dispatchEvent(new Event('scroll'));
    await flushPromises();

    expect(values.get(FILE_CARD_DRAG_TYPE)).toBe('1');
    expect(wrapper.get('[data-testid="FileImageList-Card1"]').element).toBe(
      card.element
    );
    expect(document.activeElement).toBe(name.element);
    await card.trigger('dragend');
    expect(wrapper.get('[data-testid="FileImageList-Card1"]').element).toBe(
      card.element
    );
  });
});

describe('Collapsible folder grid', (): void => {
  let callbacks: Map<Element, () => void>;

  beforeEach((): void => {
    callbacks = trackGridResizes();
  });

  /** Создаёт реальные карточки папок с управляемой вместимостью строки jsdom. */
  const folderGrid = async (
    count: number,
    columns: number
  ): Promise<ReturnType<typeof mount>> => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { template: '<div />' } }]
    });
    await router.push('/');
    await router.isReady();
    const folders: IFileFolder[] = Array.from(
      { length: count },
      (_, index) => ({
        id: index + 1,
        name: `Папка ${index + 1}`,
        parent_id: null,
        owner_id: 17,
        ban: false,
        files_count: index,
        access_user_ids: [],
        can_edit: true
      })
    );
    const wrapper = mount(FileFolderList, {
      attachTo: document.body,
      props: { folders },
      global: {
        plugins: [router],
        directives: { permissionDisabled: vPermissionDisabled },
        stubs: { teleport: true }
      }
    });
    await flushPromises();
    const grid = wrapper.find<HTMLElement>('.file-folder-list__items');

    if (grid.exists()) {
      grid.element.style.gridTemplateColumns = Array(columns)
        .fill('140px')
        .join(' ');
      callbacks.get(grid.element)!();
      await flushPromises();
    }

    return wrapper;
  };

  it.each([0, 1, 3])(
    'omits the toggle when %s folders fit in one row',
    async (count): Promise<void> => {
      const wrapper = await folderGrid(count, 3);

      expect(wrapper.findAll('.file-folder-card')).toHaveLength(count);
      expect(
        wrapper.find('[data-testid="FileFolderList-Toggle"]').exists()
      ).toBe(false);
    }
  );

  it('expands all folders and collapses back without replacing the first row', async (): Promise<void> => {
    const wrapper = await folderGrid(7, 3);
    const first = wrapper.get('[data-testid="FileFolderList-Card1"]').element;
    const toggle = wrapper.get<HTMLButtonElement>(
      '[data-testid="FileFolderList-Toggle"]'
    );

    expect(wrapper.findAll('.file-folder-card')).toHaveLength(3);
    expect(wrapper.find('[data-testid="FileFolderList-Card4"]').exists()).toBe(
      false
    );
    expect(toggle.attributes('aria-expanded')).toBe('false');
    expect(toggle.attributes('aria-controls')).toBe(
      wrapper.get('.file-folder-list__items').attributes('id')
    );
    expect(toggle.get('svg').attributes('style')).toContain('width: 18px');
    toggle.element.focus();
    await toggle.trigger('click');

    expect(toggle.attributes('aria-expanded')).toBe('true');
    expect(toggle.attributes('aria-label')).toBe('Свернуть папки');
    expect(wrapper.findAll('.file-folder-card')).toHaveLength(7);
    expect(document.activeElement).toBe(toggle.element);
    expect(wrapper.get('[data-testid="FileFolderList-Card1"]').element).toBe(
      first
    );
    await wrapper
      .get('[data-testid="FileFolderList-Card7-Open"]')
      .trigger('click');
    expect(wrapper.emitted('open')?.[0]).toEqual([wrapper.props('folders')[6]]);
    await toggle.trigger('click');

    expect(wrapper.findAll('.file-folder-card')).toHaveLength(3);
    expect(toggle.attributes('aria-expanded')).toBe('false');
    expect(wrapper.get('[data-testid="FileFolderList-Card1"]').element).toBe(
      first
    );
  });

  it('recalculates the row after resizing and hides the toggle when all folders fit', async (): Promise<void> => {
    const wrapper = await folderGrid(7, 4);
    const grid = wrapper.get<HTMLElement>('.file-folder-list__items').element;
    grid.style.gridTemplateColumns = '140px 140px';
    callbacks.get(grid)!();
    await flushPromises();
    expect(wrapper.findAll('.file-folder-card')).toHaveLength(2);
    await wrapper.get('[data-testid="FileFolderList-Toggle"]').trigger('click');
    expect(wrapper.findAll('.file-folder-card')).toHaveLength(7);
    grid.style.gridTemplateColumns = Array(8).fill('140px').join(' ');
    callbacks.get(grid)!();
    await flushPromises();
    expect(wrapper.find('[data-testid="FileFolderList-Toggle"]').exists()).toBe(
      false
    );
    expect(wrapper.findAll('.file-folder-card')).toHaveLength(7);
    grid.style.gridTemplateColumns = '140px 140px';
    callbacks.get(grid)!();
    await flushPromises();
    expect(wrapper.findAll('.file-folder-card')).toHaveLength(2);
    expect(
      wrapper
        .get('[data-testid="FileFolderList-Toggle"]')
        .attributes('aria-expanded')
    ).toBe('false');
  });

  it('starts a new folder level collapsed and preserves filtering by parent', async (): Promise<void> => {
    const wrapper = await folderGrid(6, 2);
    await wrapper.get('[data-testid="FileFolderList-Toggle"]').trigger('click');
    const children = wrapper
      .props('folders')
      .map(folder => ({ ...folder, id: folder.id + 10, parent_id: 1 }));
    await wrapper.setProps({
      parentId: 1,
      folders: [...wrapper.props('folders'), ...children]
    });

    expect(wrapper.findAll('.file-folder-card')).toHaveLength(2);
    expect(
      wrapper
        .get('[data-testid="FileFolderList-Toggle"]')
        .attributes('aria-expanded')
    ).toBe('false');
    expect(wrapper.find('[data-testid="FileFolderList-Card1"]').exists()).toBe(
      false
    );
    expect(wrapper.find('[data-testid="FileFolderList-Card11"]').exists()).toBe(
      true
    );
    await wrapper.get('[data-testid="FileFolderList-Toggle"]').trigger('click');
    expect(wrapper.findAll('.file-folder-card')).toHaveLength(6);
    expect(wrapper.find('[data-testid="FileFolderList-Card16"]').exists()).toBe(
      true
    );
  });

  it('shows a skeleton row without a toggle during loading and updates the folder count', async (): Promise<void> => {
    const wrapper = await folderGrid(7, 3);
    await wrapper.setProps({ isLoading: true });

    expect(wrapper.find('[data-testid="FileFolderList-Toggle"]').exists()).toBe(
      false
    );
    expect(
      wrapper.findAll('[data-testid="FileFolderList-Skeleton"]')
    ).toHaveLength(3);
    expect(wrapper.findAll('.file-folder-card')).toHaveLength(0);
    await wrapper.setProps({
      isLoading: false,
      folders: wrapper.props('folders').slice(0, 2)
    });
    expect(wrapper.findAll('.file-folder-card')).toHaveLength(2);
    expect(wrapper.find('[data-testid="FileFolderList-Toggle"]').exists()).toBe(
      false
    );
  });
});
