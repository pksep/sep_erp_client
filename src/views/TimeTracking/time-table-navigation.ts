/** Показывает дату по центру области дней, учитывая закреплённые столбцы таблицы. */
export function scrollTimeDayIntoView(
  wrapper: HTMLElement | null,
  dayKey: string,
  behavior: ScrollBehavior
): void {
  const viewport = wrapper?.querySelector<HTMLElement>('.scroll-wrapper__slot');
  const day = wrapper?.querySelector<HTMLElement>(
    `.time-sheet__days-header [data-excel-column="day:${dayKey}"]`
  );

  if (!viewport || !day || !viewport.clientWidth) return;

  const personWidth =
    wrapper?.querySelector<HTMLElement>('th.time-sheet__person')?.offsetWidth ??
    0;
  const totalWidth =
    wrapper?.querySelector<HTMLElement>('th.time-sheet__total')?.offsetWidth ??
    0;
  const viewportLeft =
    viewport.getBoundingClientRect().left + viewport.clientLeft;
  const dayRect = day.getBoundingClientRect();
  const visibleCenter = (viewport.clientWidth + personWidth - totalWidth) / 2;
  const target =
    viewport.scrollLeft +
    dayRect.left +
    dayRect.width / 2 -
    viewportLeft -
    visibleCenter;
  const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  // Прокручиваем только таблицу. На границе периода не создаём фиктивные дни для отступа.
  viewport.scrollTo({
    left: Math.min(maxScroll, Math.max(0, target)),
    behavior: reduceMotion ? 'instant' : behavior
  });
}
