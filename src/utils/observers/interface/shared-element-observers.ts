/** Подписка однократного уведомления о видимости с собственной очисткой. */
export interface IElementVisibilitySubscription {
  notify: () => void;
  stop: () => void;
}

/** Один наблюдатель обслуживает элементы с одинаковой областью видимости. */
export interface IElementVisibilityGroup {
  observer: IntersectionObserver;
  elements: Map<Element, Set<IElementVisibilitySubscription>>;
}
