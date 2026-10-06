import { describe, expect, it } from 'bun:test';
import { createRenderer, ref } from 'vue';
import { useGanttPan } from '../src/views/TaskBoard/composables/useGanttPan';
import type { IGanttPanControls } from '../src/views/TaskBoard/interface/gantt-pan';

/** Создаёт изолированный указатель без браузера и рабочих данных. */
function pointer(
  type: string,
  overrides: Partial<PointerEvent> = {}
): PointerEvent {
  return Object.assign(new Event(type, { cancelable: true }), {
    pointerId: 1,
    pointerType: 'mouse',
    isPrimary: true,
    button: 0,
    buttons: 1,
    clientX: 100,
    clientY: 100,
    ...overrides
  }) as PointerEvent;
}

/** Монтирует composable с настоящим жизненным циклом Vue, но без DOM и API. */
function withPan(
  check: (
    controls: IGanttPanControls,
    viewport: HTMLElement,
    events: EventTarget
  ) => void,
  scale = 1
): void {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const events = new EventTarget();
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: events
  });
  const viewport = {
    scrollLeft: 200,
    scrollTop: 150,
    offsetWidth: 400,
    clientWidth: 392,
    clientHeight: 300,
    getBoundingClientRect: (): DOMRect =>
      ({ left: 0, top: 0, width: 400 * scale, height: 308 * scale }) as DOMRect
  } as HTMLElement;
  const renderer = createRenderer<object, object>({
    patchProp: (): void => {},
    insert: (): void => {},
    remove: (): void => {},
    createElement: (): object => ({}),
    createText: (): object => ({}),
    createComment: (): object => ({}),
    setText: (): void => {},
    setElementText: (): void => {},
    parentNode: (): object | null => null,
    nextSibling: (): object | null => null
  });
  let controls: IGanttPanControls | null = null;
  const app = renderer.createApp({
    setup(): () => null {
      controls = useGanttPan(ref(viewport));

      return (): null => null;
    }
  });

  try {
    app.mount({});
    if (!controls) throw new Error('Pan controls were not mounted');

    check(controls, viewport, events);
    app.unmount();
    const left = viewport.scrollLeft;
    events.dispatchEvent(pointer('pointermove', { clientX: 10 }));
    expect(viewport.scrollLeft).toBe(left);
  } finally {
    if (previousWindow)
      Object.defineProperty(globalThis, 'window', previousWindow);
    else Reflect.deleteProperty(globalThis, 'window');
  }
}

describe('Gantt mouse panning', () => {
  it('keeps ordinary clicks below the movement threshold', (): void => {
    withPan((controls, viewport, events) => {
      controls.start(pointer('pointerdown'));
      events.dispatchEvent(
        pointer('pointermove', { clientX: 103, clientY: 102 })
      );
      events.dispatchEvent(pointer('pointerup', { buttons: 0 }));
      const click = Object.assign(new Event('click', { cancelable: true }), {
        detail: 1
      });
      controls.suppressClick(click as MouseEvent);
      expect(viewport.scrollLeft).toBe(200);
      expect(viewport.scrollTop).toBe(150);
      expect(click.defaultPrevented).toBe(false);
      expect(controls.isPanning.value).toBe(false);
    });
  });

  it('pans both axes and suppresses only the completing mouse click', (): void => {
    withPan((controls, viewport, events) => {
      controls.start(pointer('pointerdown'));
      const move = pointer('pointermove', { clientX: 60, clientY: 75 });
      events.dispatchEvent(move);
      expect(viewport.scrollLeft).toBe(240);
      expect(viewport.scrollTop).toBe(175);
      expect(move.defaultPrevented).toBe(true);
      expect(controls.isPanning.value).toBe(true);
      events.dispatchEvent(pointer('pointerup', { buttons: 0 }));
      const keyboardClick = Object.assign(
        new Event('click', { cancelable: true }),
        { detail: 0 }
      );
      controls.suppressClick(keyboardClick as MouseEvent);
      expect(keyboardClick.defaultPrevented).toBe(false);
      const click = Object.assign(new Event('click', { cancelable: true }), {
        detail: 1
      });
      controls.suppressClick(click as MouseEvent);
      expect(click.defaultPrevented).toBe(true);
      expect(controls.isPanning.value).toBe(false);
      controls.start(pointer('pointerdown'));
      const nextClick = Object.assign(
        new Event('click', { cancelable: true }),
        {
          detail: 1
        }
      );
      controls.suppressClick(nextClick as MouseEvent);
      expect(nextClick.defaultPrevented).toBe(false);
    });
  });

  it('converts scaled screen movement into CSS scroll pixels', (): void => {
    withPan((controls, viewport, events) => {
      controls.start(pointer('pointerdown'));
      events.dispatchEvent(
        pointer('pointermove', { clientX: 60, clientY: 80 })
      );
      expect(viewport.scrollLeft).toBe(250);
      expect(viewport.scrollTop).toBe(175);
    }, 0.8);
  });

  it('leaves touch, other buttons, non-primary pointers and scrollbars native', (): void => {
    for (const overrides of [
      { pointerType: 'touch' },
      { button: 1 },
      { isPrimary: false },
      { clientX: 397 },
      { clientY: 303 }
    ]) {
      withPan((controls, viewport, events) => {
        controls.start(pointer('pointerdown', overrides));
        events.dispatchEvent(pointer('pointermove', { clientX: 60 }));
        expect(viewport.scrollLeft).toBe(200);
        expect(controls.isPanning.value).toBe(false);
      });
    }
  });

  it('ignores other pointers and cleans up after cancellation or window blur', (): void => {
    withPan((controls, viewport, events) => {
      controls.start(pointer('pointerdown'));
      events.dispatchEvent(
        pointer('pointermove', { pointerId: 2, clientX: 60 })
      );
      events.dispatchEvent(pointer('pointerup', { pointerId: 2 }));
      expect(viewport.scrollLeft).toBe(200);
      events.dispatchEvent(pointer('pointermove', { clientX: 60 }));
      expect(viewport.scrollLeft).toBe(240);
      events.dispatchEvent(new Event('blur'));
      events.dispatchEvent(pointer('pointermove', { clientX: 10 }));
      expect(viewport.scrollLeft).toBe(240);
      expect(controls.isPanning.value).toBe(false);
      controls.start(pointer('pointerdown'));
      events.dispatchEvent(pointer('pointercancel'));
      events.dispatchEvent(pointer('pointermove', { clientX: 10 }));
      expect(viewport.scrollLeft).toBe(240);
    });
  });
});
