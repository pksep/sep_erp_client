import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { defineComponent, h, type VNode } from 'vue';
import { useKanbanDragScroll } from '@pksep/erp-widgets';

enableAutoUnmount(afterEach);

afterEach((): void => {
  vi.unstubAllGlobals();
});

describe('Shared project kanban scrolling', (): void => {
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
