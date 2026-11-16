import { onScopeDispose, watch } from 'vue';

let routeTitle = 'NPO Автоматив';

const openedTitles = new Map<symbol, string>();

/** Верхнее открытое окно имеет приоритет над страницей и её маршрутом. */
function renderPageTitle(): void {
  const titles = [...openedTitles.values()];

  document.title = titles.at(-1) || routeTitle;
}

/** Сохраняет обычное название страницы, не стирая название открытой задачи. */
export function setRoutePageTitle(title: string): void {
  routeTitle = title.trim() || 'NPO Автоматив';
  renderPageTitle();
}

/** Возвращает название предыдущего окна при закрытии задачи или подзадачи. */
export function usePageTitle(title: () => string | null): void {
  const owner = Symbol('page-title');

  watch(
    title,
    value => {
      if (value?.trim()) openedTitles.set(owner, value.trim());
      else openedTitles.delete(owner);

      renderPageTitle();
    },
    { immediate: true, flush: 'sync' }
  );

  onScopeDispose(() => {
    openedTitles.delete(owner);
    renderPageTitle();
  });
}
