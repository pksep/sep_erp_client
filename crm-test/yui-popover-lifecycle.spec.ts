import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DOMWrapper, flushPromises, mount } from '@vue/test-utils';
import { Popover } from '@pksep/yui';

const scrollListeners = new Set<EventListenerOrEventListenerObject>();
const resizeListeners = new Set<EventListenerOrEventListenerObject>();
const observe = vi.fn();
const disconnect = vi.fn();
const createObserver = vi.fn();
const action = vi.fn();
let wrapper: ReturnType<typeof mount> | undefined;

/** Монтирует установленный пакет YUI, проверяя также применение Bun patch. */
const menu = (): ReturnType<typeof mount> => {
  wrapper = mount(Popover, {
    attachTo: document.body,
    props: {
      dataTestid: 'LifecycleMenu',
      options: [{ value: 'Выполнить', function: action }]
    }
  });

  return wrapper;
};

/** Переключает меню штатной кнопкой и ожидает подключения или очистки ресурсов. */
const toggle = async (): Promise<void> => {
  await wrapper
    ?.get('[data-testid="LifecycleMenu-PopoverShow"]')
    .trigger('click');
  await flushPromises();
};

beforeEach((): void => {
  vi.useFakeTimers({
    toFake: ['requestAnimationFrame', 'cancelAnimationFrame']
  });
  scrollListeners.clear();
  resizeListeners.clear();
  observe.mockClear();
  disconnect.mockClear();
  createObserver.mockClear();
  action.mockClear();

  const add = window.addEventListener.bind(window);
  const remove = window.removeEventListener.bind(window);

  // Учитываем реальные подписки, сохраняя доставку событий браузером.
  vi.spyOn(window, 'addEventListener').mockImplementation(
    (type, listener, options): void => {
      if (type === 'scroll') scrollListeners.add(listener);
      if (type === 'resize') resizeListeners.add(listener);
      add(type, listener, options);
    }
  );
  vi.spyOn(window, 'removeEventListener').mockImplementation(
    (type, listener, options): void => {
      if (type === 'scroll') scrollListeners.delete(listener);
      if (type === 'resize') resizeListeners.delete(listener);
      remove(type, listener, options);
    }
  );
  vi.spyOn(globalThis, 'IntersectionObserver').mockImplementation(() => {
    createObserver();

    return {
      root: null,
      rootMargin: '0px',
      thresholds: [0],
      observe,
      disconnect,
      unobserve: vi.fn(),
      takeRecords: (): IntersectionObserverEntry[] => []
    };
  });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(50, 50, 32, 32)
  );
  Object.defineProperty(document, 'elementFromPoint', {
    configurable: true,
    value: vi.fn(() =>
      document.querySelector('[data-testid="LifecycleMenu-PopoverShow"]')
    )
  });
});

afterEach((): void => {
  // Размонтирование проходит до восстановления spies, чтобы проверять очистку refs.
  wrapper?.unmount();
  wrapper = undefined;
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe.each([true, false])(
  'Popover lifecycle with CSS anchors: %s',
  anchor => {
    beforeEach((): void => {
      vi.spyOn(CSS, 'supports').mockReturnValue(anchor);
    });

    it('does not observe or schedule layout for a closed menu', (): void => {
      menu();

      expect(createObserver).not.toHaveBeenCalled();
      expect(scrollListeners.size).toBe(0);
      expect(resizeListeners.size).toBe(0);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('releases every listener and observer after repeated opening', async (): Promise<void> => {
      menu();

      for (let cycle = 0; cycle < 20; cycle++) {
        await toggle();
        expect(scrollListeners.size).toBe(1);
        expect(resizeListeners.size).toBe(1);
        await toggle();
        expect(scrollListeners.size).toBe(0);
        expect(resizeListeners.size).toBe(0);
        expect(vi.getTimerCount()).toBe(0);
      }

      expect(observe).toHaveBeenCalledTimes(20);
      expect(disconnect).toHaveBeenCalledTimes(20);
    });

    it('coalesces nested scroll and resize events into one layout read per frame', async (): Promise<void> => {
      const mounted = menu();
      await toggle();
      await vi.advanceTimersByTimeAsync(32);
      const reference = mounted.get<HTMLElement>(
        '[data-testid="LifecycleMenu-PopoverShow"]'
      ).element;
      const measure = vi.spyOn(reference, 'getBoundingClientRect');
      const floating = new DOMWrapper(document.body).get<HTMLElement>(
        '.popover-yui-kit__content'
      ).element;
      const measureFloating = vi.spyOn(floating, 'getBoundingClientRect');

      // События не всплывают: обработчик должен видеть их в capture-фазе.
      for (let event = 0; event < 100; event++) {
        reference.dispatchEvent(new Event('scroll'));
        window.dispatchEvent(new Event('resize'));
      }

      expect(measure).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(32);
      expect(measure).toHaveBeenCalledTimes(1);
      expect(measureFloating).toHaveBeenCalledTimes(1);
      expect(mounted.emitted('close')).toBeUndefined();
    });

    it.each([
      { triggerTop: 40, menuHeight: 160, above: false },
      { triggerTop: 700, menuHeight: 160, above: true },
      { triggerTop: 500, menuHeight: 900, above: true },
      { triggerTop: 200, menuHeight: 900, above: false }
    ])(
      'fits a menu of $menuHeight px around a trigger at $triggerTop px',
      async ({ triggerTop, menuHeight, above }): Promise<void> => {
        const mounted = menu();
        const reference = mounted.get<HTMLElement>(
          '[data-testid="LifecycleMenu-PopoverShow"]'
        ).element;
        vi.spyOn(reference, 'getBoundingClientRect').mockReturnValue(
          new DOMRect(50, triggerTop, 32, 32)
        );
        await toggle();
        const floating = new DOMWrapper(document.body).get<HTMLElement>(
          '.popover-yui-kit__content'
        ).element;
        vi.spyOn(floating, 'getBoundingClientRect').mockReturnValue(
          new DOMRect(50, triggerTop + 42, 160, menuHeight)
        );
        await vi.advanceTimersByTimeAsync(32);
        const available = above
          ? triggerTop - 18
          : window.innerHeight - triggerTop - 50;

        expect(floating.style.getPropertyValue('--popover-max-height')).toBe(
          `${available}px`
        );
        expect(floating.style.getPropertyValue('--popover-top')).toBe(
          anchor
            ? above
              ? 'auto'
              : 'calc(anchor(bottom) + 10px)'
            : `${above ? triggerTop - 10 - Math.min(menuHeight, available) : triggerTop + 42}px`
        );
        if (anchor) {
          expect(floating.style.getPropertyValue('--popover-bottom')).toBe(
            above ? 'calc(anchor(top) + 10px)' : 'auto'
          );
        }

        // Повторное открытие после перемещения кнопки должно вернуть нижнее размещение.
        await toggle();
        vi.mocked(reference.getBoundingClientRect).mockReturnValue(
          new DOMRect(50, 40, 32, 32)
        );
        await toggle();
        await vi.advanceTimersByTimeAsync(32);
        expect(floating.style.getPropertyValue('--popover-top')).toBe(
          anchor ? 'calc(anchor(bottom) + 10px)' : '82px'
        );
      }
    );

    it('keeps its own menu open while changing sides but closes under an external overlay', async (): Promise<void> => {
      menu();
      await toggle();
      await vi.advanceTimersByTimeAsync(32);
      const floating = document.querySelector('.popover-yui-kit__content');
      vi.mocked(document.elementFromPoint).mockReturnValue(floating);

      window.dispatchEvent(new Event('scroll'));
      await vi.advanceTimersByTimeAsync(32);
      expect(wrapper?.emitted('close')).toBeUndefined();

      vi.mocked(document.elementFromPoint).mockReturnValue(document.body);
      window.dispatchEvent(new Event('scroll'));
      await vi.advanceTimersByTimeAsync(32);
      expect(wrapper?.emitted('close')).toHaveLength(1);
      expect(scrollListeners.size).toBe(0);
      expect(resizeListeners.size).toBe(0);
    });

    it('cancels pending measurements on close and on unmount with cleared refs', async (): Promise<void> => {
      const mounted = menu();
      const cancel = vi.spyOn(window, 'cancelAnimationFrame');
      await toggle();
      await toggle();
      expect(cancel).toHaveBeenCalledTimes(1);
      expect(vi.getTimerCount()).toBe(0);

      await toggle();
      mounted.unmount();
      wrapper = undefined;
      expect(cancel).toHaveBeenCalledTimes(2);
      expect(scrollListeners.size).toBe(0);
      expect(resizeListeners.size).toBe(0);
      expect(disconnect).toHaveBeenCalledTimes(2);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('preserves actions and cleanup when visibility is controlled by a parent', async (): Promise<void> => {
      const mounted = menu();
      await mounted.setProps({ isShow: true });
      await flushPromises();
      expect(scrollListeners.size).toBe(1);

      await mounted.setProps({ isShow: false });
      await flushPromises();
      expect(scrollListeners.size).toBe(0);

      await toggle();
      // Меню телепортируется в body и находится вне корневого элемента компонента.
      await new DOMWrapper(document.body)
        .get('[data-testid="LifecycleMenu-Item0"]')
        .trigger('click');
      await flushPromises();
      expect(action).toHaveBeenCalledTimes(1);
      expect(mounted.emitted('close')).toHaveLength(1);
      expect(scrollListeners.size).toBe(0);
      expect(resizeListeners.size).toBe(0);
    });
  }
);
