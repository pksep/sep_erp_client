import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { defineComponent, h, type VNode } from 'vue';
import { useKanbanDragScroll, useKanbanPointerDrag } from '@pksep/erp-widgets';

enableAutoUnmount(afterEach);

afterEach((): void => {
  vi.unstubAllGlobals();
});

describe('Shared project kanban scrolling', (): void => {
  it('uses viewport edges when dragging across the entire scrollable page', (): void => {
    const page = document.documentElement;
    const descriptor = Object.getOwnPropertyDescriptor(
      document,
      'scrollingElement'
    );
    Object.defineProperty(document, 'scrollingElement', {
      configurable: true,
      value: page
    });
    const frames = new Map<number, FrameRequestCallback>();
    let nextFrame = 0;
    vi.stubGlobal(
      'requestAnimationFrame',
      (callback: FrameRequestCallback): number => {
        const id = ++nextFrame;
        frames.set(id, callback);

        return id;
      }
    );
    vi.stubGlobal('cancelAnimationFrame', (id: number): void => {
      frames.delete(id);
    });

    try {
      let scroll: ReturnType<typeof useKanbanDragScroll> | undefined;
      const wrapper = mount(
        defineComponent({
          setup(): () => VNode {
            scroll = useKanbanDragScroll({
              getColumns: (): HTMLElement => page,
              isDragging: (): boolean => true,
              isWheelDragging: (): boolean => true,
              isHorizontal: (): boolean => false,
              getViewport: (): HTMLElement => page
            });

            return (): VNode => h('div');
          }
        })
      );
      if (!scroll) throw new Error('Scroll handle was not mounted');

      page.scrollTop = 500;
      scroll.update(100, window.innerHeight - 1);
      const down = [...frames.values()][0];
      frames.clear();
      down(16);
      expect(page.scrollTop).toBeGreaterThan(500);

      scroll.stop();
      page.scrollTop = 500;
      scroll.update(100, 1);
      const up = [...frames.values()][0];
      frames.clear();
      up(32);
      expect(page.scrollTop).toBeLessThan(500);
      wrapper.unmount();
      expect(frames.size).toBe(0);
    } finally {
      page.scrollTop = 0;
      if (descriptor)
        Object.defineProperty(document, 'scrollingElement', descriptor);
      else Reflect.deleteProperty(document, 'scrollingElement');
    }
  });

  it.each(['section', 'dialog'])('drags in %s', (container): void => {
    const started = vi.fn();
    const ended = vi.fn();
    const moved = vi.fn();
    const wrapper = mount(
      defineComponent({
        setup(): () => VNode {
          const pointerDrag = useKanbanPointerDrag({
            getSource: (event): HTMLElement | null =>
              event.target instanceof Element && event.target.closest('button')
                ? event.target.closest<HTMLElement>('article')
                : null,
            onMove: moved,
            onDrop: vi.fn(),
            onEnd: ended
          });

          return (): VNode =>
            h(
              container,
              {
                open: container === 'dialog' || undefined,
                onPointerdown: (event: PointerEvent): void =>
                  pointerDrag.start(event, started)
              },
              [h('article', [h('button', 'Preview')])]
            );
        }
      }),
      { attachTo: document.body }
    );
    const down = new MouseEvent('pointerdown', {
      bubbles: true,
      cancelable: true,
      button: 0,
      clientX: 100,
      clientY: 100
    });
    Object.defineProperties(down, {
      pointerId: { value: 1 },
      pointerType: { value: 'mouse' },
      isPrimary: { value: true }
    });
    wrapper.get('button').element.dispatchEvent(down);
    expect(started).not.toHaveBeenCalled();

    const move = new MouseEvent('pointermove', {
      bubbles: true,
      cancelable: true,
      buttons: 1,
      clientX: 120,
      clientY: 100
    });
    Object.defineProperty(move, 'pointerId', { value: 1 });
    document.dispatchEvent(move);
    expect(started).toHaveBeenCalledTimes(1);
    expect(moved).toHaveBeenCalledWith(120, 100);
    const preview = document.querySelector('article[aria-hidden="true"]');
    expect(preview?.parentElement).toBe(
      container === 'dialog' ? wrapper.element : document.body
    );
    expect(preview?.textContent).toBe('Preview');

    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    expect(ended).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it('scrolls at an edge, yields to wheel input, resumes on movement and stops on unmount', (): void => {
    const columns = document.createElement('div');
    const viewport = document.createElement('div');
    Object.defineProperties(columns, {
      offsetWidth: { value: 300 },
      clientWidth: { value: 300 },
      scrollWidth: { value: 900 }
    });
    columns.getBoundingClientRect = (): DOMRect => new DOMRect(0, 0, 300, 300);
    viewport.getBoundingClientRect = (): DOMRect => new DOMRect(0, 0, 300, 300);
    const frames = new Map<number, FrameRequestCallback>();
    let nextFrame = 0;
    vi.stubGlobal(
      'requestAnimationFrame',
      (callback: FrameRequestCallback): number => {
        const id = ++nextFrame;
        frames.set(id, callback);

        return id;
      }
    );
    vi.stubGlobal('cancelAnimationFrame', (id: number): void => {
      frames.delete(id);
    });
    let scroll: ReturnType<typeof useKanbanDragScroll> | undefined;
    const wrapper = mount(
      defineComponent({
        setup(): () => VNode {
          scroll = useKanbanDragScroll({
            getColumns: (): HTMLElement => columns,
            isDragging: (): boolean => true,
            isWheelDragging: (): boolean => true,
            isHorizontal: (): boolean => true,
            getViewport: (): HTMLElement => viewport
          });

          return (): VNode => h('div');
        }
      })
    );
    if (!scroll) throw new Error('Scroll handle was not mounted');

    scroll.update(299, 150);
    const first = [...frames.values()][0];
    frames.clear();
    first(16);
    expect(columns.scrollLeft).toBeGreaterThan(0);
    expect(viewport.scrollTop).toBe(0);
    scroll.handleWheel(new WheelEvent('wheel', { deltaY: 40 }));
    expect(frames.size).toBe(0);
    scroll.update(299, 150);
    expect(frames.size).toBe(0);
    scroll.update(297, 150);
    expect(frames.size).toBe(1);
    wrapper.unmount();
    expect(frames.size).toBe(0);

    scroll.handleWheel(
      new WheelEvent('wheel', {
        deltaY: 10000,
        shiftKey: true,
        cancelable: true
      })
    );
    expect(columns.scrollLeft).toBe(600);
    scroll.handleWheel(
      new WheelEvent('wheel', {
        deltaY: -10000,
        shiftKey: true,
        cancelable: true
      })
    );
    expect(columns.scrollLeft).toBe(0);
    scroll.handleWheel(
      new WheelEvent('wheel', {
        deltaY: 10,
        deltaMode: 1,
        shiftKey: true,
        cancelable: true
      })
    );
    expect(columns.scrollLeft).toBe(160);
  });
});
