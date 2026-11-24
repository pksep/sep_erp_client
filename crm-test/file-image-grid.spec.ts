import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import FileImageList from '@/components/FileBase/FileImageList.vue';
import type { IFileImageCardFile } from '@/components/FileBase/interfaces/file-image-card';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { FILE_CARD_DRAG_TYPE } from '@/components/FileBase/extenstions/file-drag';
import type { TFileDragTestTransfer } from './interface/file-drag';

enableAutoUnmount(afterEach);

const intersections = new Map<Element, (visible: boolean) => void>();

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
    ).toHaveLength(8);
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
