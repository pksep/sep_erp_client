/** Возвращает видимую шапку/итоги для геометрии переноса строк и линии начала работ. */
export const getVisibleTablePart = (
  viewport: HTMLElement,
  part: 'head' | 'result'
): HTMLElement | null => {
  const selector = part === 'head' ? 'thead' : '.executive-table__row_result';
  const owner = viewport.closest<HTMLElement>('[data-viewport-table-owner]');
  const layers = owner
    ?.closest('main')
    ?.querySelectorAll<HTMLElement>(':scope > .production-task-viewport-layer');
  const layer = Array.from(layers ?? []).find(
    candidate =>
      candidate.dataset.viewportTableOwner === owner?.dataset.viewportTableOwner
  );
  const region = part === 'head' ? 'head' : 'bottom';
  const copy = layer?.querySelector<HTMLElement>(
    `.production-task-viewport-${region} .production-task-viewport-copy[data-visible="true"] ${selector}`
  );

  // Остальные экраны и модальные окна продолжают использовать исходную таблицу.
  return copy ?? viewport.querySelector<HTMLElement>(selector);
};
