import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import type { DOMWrapper } from '@vue/test-utils';
import FileImageList from '@/components/FileBase/FileImageList.vue';
import type { IFileImageCardFile } from '@/components/FileBase/interfaces/file-image-card';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { FILE_CARD_DRAG_TYPE } from '@/components/FileBase/extenstions/file-drag';
import type { TFileDragTestTransfer } from './interface/file-drag';

enableAutoUnmount(afterEach);

const resizeCallbacks = new Map<Element, ResizeObserverCallback>();
let viewportWidth = 530;
let viewportHeight = 400;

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

/** Монтирует настоящие карточки и ScrollWrapper с управляемой геометрией jsdom. */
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

/** Прокручивает именно внутренний слот YUI, сохраняя исходное событие для пагинации. */
const scrollTo = async (
  wrapper: ReturnType<typeof mount>,
  top: number
): Promise<DOMWrapper<Element>> => {
  const slot = wrapper.get<HTMLElement>('.scroll-wrapper__slot');
  slot.element.scrollTop = top;
  await slot.trigger('scroll');
  await renderFrame();

  return slot;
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
  viewportWidth = 530;
  viewportHeight = 400;
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(
    function (this: HTMLElement): number {
      return this.matches('.file-image-list__grid, .scroll-wrapper__slot')
        ? viewportWidth
        : 0;
    }
  );
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(
    function (this: HTMLElement): number {
      return this.matches('.scroll-wrapper__slot') ? viewportHeight : 0;
    }
  );
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(
    function (this: HTMLElement): number {
      const canvas = this.querySelector<HTMLElement>(
        '.file-image-list__grid_virtual'
      );

      return canvas ? Number.parseFloat(canvas.style.height) : 0;
    }
  );
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement): DOMRect {
      return new DOMRect(
        0,
        0,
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
});

afterEach((): void => {
  vi.restoreAllMocks();
  vi.useRealTimers();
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

    await scrollTo(wrapper, 300000);
    expect(wrapper.find('[data-testid="FileImageList-Card1"]').exists()).toBe(
      false
    );
    expect(wrapper.findAll('.file-image-card').length).toBeLessThanOrEqual(21);
    expect(
      wrapper.find('[data-testid="FileImageList-Card4501"]').exists()
    ).toBe(true);

    await scrollTo(wrapper, 666388);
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
    await scrollTo(wrapper, 30000);

    expect(wrapper.find(checkbox).exists()).toBe(false);
    expect(wrapper.props('modelValue')).toEqual(new Set([1]));
    await scrollTo(wrapper, 0);
    expect(wrapper.get<HTMLInputElement>(checkbox).element.checked).toBe(true);

    await scrollTo(wrapper, 30000);
    await wrapper.setProps({ modelValue: new Set<number>() });
    await scrollTo(wrapper, 0);
    expect(wrapper.get<HTMLInputElement>(checkbox).element.checked).toBe(false);
  });

  it('keeps native scroll events and load-more actions for the existing pagination', async (): Promise<void> => {
    const wrapper = await grid(1000, true);
    const slot = await scrollTo(wrapper, 66388);

    expect(wrapper.emitted('scroll')?.at(-1)?.[0]).toMatchObject({
      target: slot.element
    });
    await wrapper
      .get('[data-testid="FileImageList-LoadMore"]')
      .trigger('click');
    expect(wrapper.emitted('loadMore')).toHaveLength(1);

    await wrapper.setProps({ files: files(1250), hasMore: false });
    await renderFrame();
    expect(
      wrapper.get<HTMLElement>('.scroll-wrapper__slot').element.scrollTop
    ).toBe(66388);
    expect(wrapper.findAll('.file-image-card').length).toBeLessThanOrEqual(21);
    expect(
      wrapper.find('[data-testid="FileImageList-LoadMore"]').exists()
    ).toBe(false);
    await scrollTo(wrapper, 82988);
    expect(
      wrapper.find('[data-testid="FileImageList-Card1250"]').exists()
    ).toBe(true);
  });

  it('reflows columns on resize without changing the set of available files', async (): Promise<void> => {
    const wrapper = await grid(1000);
    await scrollTo(wrapper, 10000);
    viewportWidth = 890;
    viewportHeight = 600;
    const canvas = wrapper.get('.file-image-list__grid_virtual').element;
    resizeCallbacks.get(canvas)?.([], new ResizeObserver((): void => {}));
    await renderFrame();

    expect(
      wrapper.get<HTMLElement>('.file-image-list__grid_virtual').element.style
        .height
    ).toBe('39988px');
    expect(wrapper.findAll('.file-image-card').length).toBeLessThanOrEqual(40);
    expect(wrapper.find('[data-testid="FileImageList-Card251"]').exists()).toBe(
      true
    );
    await scrollTo(wrapper, 39388);
    expect(
      wrapper.find('[data-testid="FileImageList-Card1000"]').exists()
    ).toBe(true);
  });

  it('shows a short replacement list and empty, error and loading states after a deep scroll', async (): Promise<void> => {
    const wrapper = await grid();
    await scrollTo(wrapper, 60000);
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
    await scrollTo(wrapper, 30000);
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
    await scrollTo(wrapper, 30000);

    expect(document.activeElement).toBe(name.element);
    expect(wrapper.findAll('.file-image-card').length).toBeLessThanOrEqual(24);

    name.element.blur();
    await renderFrame();
    expect(wrapper.find('[data-testid="FileImageList-Card1"]').exists()).toBe(
      false
    );
  });
});
