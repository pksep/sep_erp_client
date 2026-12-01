import type {
  IElementVisibilityGroup,
  IElementVisibilitySubscription
} from './interface/shared-element-observers';

const visibilityGroups = new Map<
  Element | Document | null,
  Map<string, IElementVisibilityGroup>
>();
const resizeCallbacks = new Map<Element, Map<symbol, () => void>>();
let resizeObserver: ResizeObserver | null = null;

/** Однократно сообщает о видимости, разделяя observer для одинаковых root и rootMargin. */
export const observeElementVisibility = (
  element: Element,
  onVisible: () => void,
  options: Pick<IntersectionObserverInit, 'root' | 'rootMargin'> = {}
): (() => void) => {
  const root = options.root ?? null;
  const rootMargin = options.rootMargin ?? '0px';
  let rootGroups = visibilityGroups.get(root);

  if (!rootGroups) {
    rootGroups = new Map();
    visibilityGroups.set(root, rootGroups);
  }

  let group = rootGroups.get(rootMargin);

  if (!group) {
    const elements = new Map<Element, Set<IElementVisibilitySubscription>>();
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;

          const subscriptions = elements.get(entry.target);

          if (!subscriptions) continue;

          for (const subscription of [...subscriptions]) {
            // Соседний обработчик мог отменить эту подписку в той же доставке.
            if (!subscriptions.has(subscription)) continue;

            subscription.stop();
            subscription.notify();
          }
        }
      },
      { root, rootMargin }
    );

    group = { observer, elements };
    rootGroups.set(rootMargin, group);
  }

  const currentGroup = group;
  let subscriptions = currentGroup.elements.get(element);

  if (!subscriptions) {
    subscriptions = new Set();
    currentGroup.elements.set(element, subscriptions);
  }

  const currentSubscriptions = subscriptions;

  /** Удаляет только свою регистрацию; последний элемент освобождает observer. */
  const stop = (): void => {
    if (!currentSubscriptions.delete(subscription)) return;

    if (!currentSubscriptions.size) {
      currentGroup.observer.unobserve(element);
      currentGroup.elements.delete(element);
    }

    if (!currentGroup.elements.size) {
      currentGroup.observer.disconnect();
      rootGroups.delete(rootMargin);

      if (!rootGroups.size) visibilityGroups.delete(root);
    }
  };

  const subscription: IElementVisibilitySubscription = {
    notify: onVisible,
    stop
  };
  currentSubscriptions.add(subscription);

  // Повторный подписчик того же элемента не создаёт повторное observe.
  if (currentSubscriptions.size === 1) currentGroup.observer.observe(element);

  return stop;
};

/** Разделяет один ResizeObserver между элементами и возвращает независимую очистку. */
export const observeElementResize = (
  element: Element,
  onResize: () => void
): (() => void) => {
  if (!resizeObserver) {
    const observer = new ResizeObserver(entries => {
      // Запоздалое уведомление отключённого observer не относится к новым подпискам.
      if (resizeObserver !== observer) return;

      for (const entry of entries) {
        const callbacks = resizeCallbacks.get(entry.target);

        if (!callbacks) continue;

        for (const [id, callback] of [...callbacks]) {
          if (callbacks.has(id)) callback();
        }
      }
    });

    resizeObserver = observer;
  }

  let callbacks = resizeCallbacks.get(element);

  if (!callbacks) {
    callbacks = new Map();
    resizeCallbacks.set(element, callbacks);
    resizeObserver.observe(element);
  }

  const currentCallbacks = callbacks;
  const id = Symbol();
  currentCallbacks.set(id, onResize);

  /** Не затрагивает соседние элементы и отключает observer после последнего удаления. */
  const stop = (): void => {
    if (!currentCallbacks.delete(id)) return;

    if (!currentCallbacks.size) {
      resizeObserver?.unobserve(element);
      resizeCallbacks.delete(element);
    }

    if (!resizeCallbacks.size) {
      resizeObserver?.disconnect();
      resizeObserver = null;
    }
  };

  return stop;
};
