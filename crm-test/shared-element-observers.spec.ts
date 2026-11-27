import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  observeElementResize,
  observeElementVisibility
} from '@/utils/observers/shared-element-observers';

const visibilityCallbacks = new Map<
  IntersectionObserver,
  IntersectionObserverCallback
>();
const visibilityTargets = new Map<IntersectionObserver, Set<Element>>();
const resizeCallbacks = new Map<ResizeObserver, ResizeObserverCallback>();
const resizeTargets = new Map<ResizeObserver, Set<Element>>();
const stops: Array<() => void> = [];

/** Доставляет событие видимости, включая запоздалые уведомления после disconnect. */
const intersect = (observer: IntersectionObserver, target: Element): void => {
  const bounds = target.getBoundingClientRect();
  visibilityCallbacks.get(observer)!(
    [
      {
        target,
        isIntersecting: true,
        intersectionRatio: 1,
        boundingClientRect: bounds,
        intersectionRect: bounds,
        rootBounds: null,
        time: 0
      }
    ],
    observer
  );
};

/** Доставляет размеры только указанного элемента общего наблюдателя. */
const resize = (observer: ResizeObserver, target: Element): void => {
  resizeCallbacks.get(observer)!(
    [
      {
        target,
        contentRect: target.getBoundingClientRect(),
        borderBoxSize: [],
        contentBoxSize: [],
        devicePixelContentBoxSize: []
      }
    ],
    observer
  );
};

beforeEach((): void => {
  visibilityCallbacks.clear();
  visibilityTargets.clear();
  resizeCallbacks.clear();
  resizeTargets.clear();
  vi.spyOn(globalThis, 'IntersectionObserver').mockImplementation(
    (callback, options) => {
      const targets = new Set<Element>();
      const observer: IntersectionObserver = {
        root: options?.root ?? null,
        rootMargin: options?.rootMargin ?? '0px',
        thresholds: [0],
        observe: vi.fn((target: Element): void => {
          targets.add(target);
        }),
        unobserve: vi.fn((target: Element): void => {
          targets.delete(target);
        }),
        disconnect: vi.fn((): void => {
          targets.clear();
        }),
        takeRecords: (): IntersectionObserverEntry[] => []
      };
      visibilityCallbacks.set(observer, callback);
      visibilityTargets.set(observer, targets);

      return observer;
    }
  );
  vi.spyOn(globalThis, 'ResizeObserver').mockImplementation(callback => {
    const targets = new Set<Element>();
    const observer: ResizeObserver = {
      observe: vi.fn((target: Element): void => {
        targets.add(target);
      }),
      unobserve: vi.fn((target: Element): void => {
        targets.delete(target);
      }),
      disconnect: vi.fn((): void => {
        targets.clear();
      })
    };
    resizeCallbacks.set(observer, callback);
    resizeTargets.set(observer, targets);

    return observer;
  });
});

afterEach((): void => {
  // Очистка должна быть безопасной и после автоматического завершения подписки.
  stops.splice(0).forEach(stop => stop());
  vi.restoreAllMocks();
});

describe('Shared element observers', (): void => {
  it('shares one visibility observer across 250 elements and removes each after its first intersection', (): void => {
    const callbacks = Array.from({ length: 250 }, () => vi.fn());
    const elements = callbacks.map(callback => {
      const element = document.createElement('div');
      stops.push(observeElementVisibility(element, callback));

      return element;
    });
    expect(IntersectionObserver).toHaveBeenCalledTimes(1);
    const observer = [...visibilityCallbacks.keys()][0];
    expect(visibilityTargets.get(observer)?.size).toBe(250);
    intersect(observer, elements[0]);
    intersect(observer, elements[0]);

    expect(callbacks[0]).toHaveBeenCalledTimes(1);
    expect(callbacks[1]).not.toHaveBeenCalled();
    expect(visibilityTargets.get(observer)?.size).toBe(249);
    expect(observer.disconnect).not.toHaveBeenCalled();
    for (const element of elements.slice(1)) intersect(observer, element);
    expect(observer.disconnect).toHaveBeenCalledTimes(1);
  });

  it('keeps independent subscribers on the same element without repeated observe calls', (): void => {
    const element = document.createElement('div');
    const first = vi.fn();
    const second = vi.fn();
    const stopFirst = observeElementVisibility(element, first);
    stops.push(stopFirst, observeElementVisibility(element, second));
    const observer = [...visibilityCallbacks.keys()][0];
    expect(observer.observe).toHaveBeenCalledTimes(1);
    stopFirst();
    stopFirst();
    expect(observer.unobserve).not.toHaveBeenCalled();
    intersect(observer, element);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('separates roots and margins and releases every group after its last subscriber', (): void => {
    const element = document.createElement('div');
    const root = document.createElement('section');
    stops.push(observeElementVisibility(element, vi.fn()));
    stops.push(
      observeElementVisibility(element, vi.fn(), { rootMargin: '300px' })
    );
    stops.push(
      observeElementVisibility(element, vi.fn(), { root, rootMargin: '300px' })
    );
    expect(IntersectionObserver).toHaveBeenCalledTimes(3);
    stops.forEach(stop => stop());
    for (const observer of visibilityCallbacks.keys())
      expect(observer.disconnect).toHaveBeenCalledTimes(1);

    const callback = vi.fn();
    stops.push(observeElementVisibility(element, callback));
    expect(IntersectionObserver).toHaveBeenCalledTimes(4);
    intersect([...visibilityCallbacks.keys()][0], element);
    expect(callback).not.toHaveBeenCalled();
  });

  it('shares resize observation and cleans up only the removed subscriber', (): void => {
    const first = document.createElement('div');
    const second = document.createElement('div');
    const firstCallback = vi.fn();
    const siblingCallback = vi.fn();
    const secondCallback = vi.fn();
    const stopFirst = observeElementResize(first, firstCallback);
    const stopSibling = observeElementResize(first, siblingCallback);
    stops.push(
      stopFirst,
      stopSibling,
      observeElementResize(second, secondCallback)
    );
    const observer = [...resizeCallbacks.keys()][0];
    expect(ResizeObserver).toHaveBeenCalledTimes(1);
    expect(observer.observe).toHaveBeenCalledTimes(2);
    resize(observer, first);

    expect(firstCallback).toHaveBeenCalledTimes(1);
    expect(siblingCallback).toHaveBeenCalledTimes(1);
    expect(secondCallback).not.toHaveBeenCalled();
    stopFirst();
    expect(observer.unobserve).not.toHaveBeenCalled();
    stopSibling();
    expect(resizeTargets.get(observer)?.has(first)).toBe(false);
    resize(observer, first);
    resize(observer, second);
    expect(firstCallback).toHaveBeenCalledTimes(1);
    expect(secondCallback).toHaveBeenCalledTimes(1);
    expect(observer.disconnect).not.toHaveBeenCalled();
  });

  it('ignores queued resize events from a released observer after new subscriptions appear', (): void => {
    const element = document.createElement('div');
    const stopFirst = observeElementResize(element, vi.fn());
    const previous = [...resizeCallbacks.keys()][0];
    stops.push(stopFirst);
    stopFirst();
    expect(previous.disconnect).toHaveBeenCalledTimes(1);
    const callback = vi.fn();
    stops.push(observeElementResize(element, callback));
    stopFirst();
    resize(previous, element);
    expect(callback).not.toHaveBeenCalled();
    const current = [...resizeCallbacks.keys()][1];
    resize(current, element);
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
