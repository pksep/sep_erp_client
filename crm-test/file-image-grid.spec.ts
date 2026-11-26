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

/** Позволяет менять ширину CSS-сетки без отсутствующего в jsdom layout. */
const trackGridResizes = (): Map<Element, () => void> => {
  const callbacks = new Map<Element, () => void>();

  vi.spyOn(elementObservers, 'observeElementResize').mockImplementation(
    (element, callback): (() => void) => {
      // Карточки и их сетка сохраняют независимые подписки на размер.
      callbacks.set(element, callback);

      return (): void => {
        callbacks.delete(element);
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
});

describe('File image grid', (): void => {
  it('keeps the entire loaded page mounted and does not subscribe to scroll', async (): Promise<void> => {
    const addListener = vi.spyOn(window, 'addEventListener');
    const wrapper = await grid(250);
    const first = wrapper.get('[data-testid="FileImageList-Card1"]').element;
    const last = wrapper.get('[data-testid="FileImageList-Card250"]').element;

    window.dispatchEvent(new Event('scroll'));
    await flushPromises();

    expect(wrapper.findAll('.file-image-card')).toHaveLength(250);
    expect(wrapper.get('[data-testid="FileImageList-Card1"]').element).toBe(
      first
    );
    expect(wrapper.get('[data-testid="FileImageList-Card250"]').element).toBe(
      last
    );
    expect(wrapper.find('.scroll-wrapper__slot').exists()).toBe(false);
    expect(
      addListener.mock.calls.filter(([type]) => type === 'scroll')
    ).toHaveLength(0);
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
    ).toHaveLength(1);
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
