import type { ObjectDirective } from 'vue';

/** Возвращает промежуток между видимыми строками, соответствующий началу очереди. */
export const getQueueStartSlot = (
  queueStart: Date,
  starts: readonly (Date | string | null | undefined)[],
  descending: boolean,
  hasMore = false,
  beforeIndex?: number,
  fixedPosition = false
): number | null => {
  const boundary = queueStart.getTime();
  if (!Number.isFinite(boundary)) return null;

  // После правки календаря связанная строка может сохранить собственную дату.
  // В остальных сценариях привязка учитывается при совпадающем начале.
  if (
    beforeIndex !== undefined &&
    beforeIndex >= 0 &&
    beforeIndex < starts.length &&
    (fixedPosition ||
      (starts[beforeIndex] &&
        new Date(starts[beforeIndex]).getTime() === boundary))
  )
    return beforeIndex;

  if (fixedPosition && hasMore && beforeIndex === -1) return null;

  let firstRegular = -1;
  let earliestRegularTime = Infinity;
  let lastEarly = -1;
  let latestEarlyTime = -Infinity;

  // В том числе при сортировке по другой колонке находим ближайшую работу по времени.
  starts.forEach((start, index) => {
    if (!start) return;
    const time = new Date(start).getTime();
    if (!Number.isFinite(time)) return;

    if (time >= boundary) {
      if (
        time < earliestRegularTime ||
        (descending && time === earliestRegularTime)
      ) {
        earliestRegularTime = time;
        firstRegular = index;
      }
    } else if (
      time > latestEarlyTime ||
      (!descending && time === latestEarlyTime)
    ) {
      latestEarlyTime = time;
      lastEarly = index;
    }
  });

  // Край загруженной страницы ещё не означает конец соответствующей части очереди.
  if (hasMore && (descending ? lastEarly < 0 : firstRegular < 0)) return null;
  if (firstRegular >= 0) return descending ? firstRegular + 1 : firstRegular;

  return lastEarly < 0 ? null : lastEarly + (descending ? 0 : 1);
};

const cleanups = new WeakMap<HTMLTableSectionElement, () => void>();

/** Отмечает границу по месту в tbody, пока Sortable перемещает DOM-строки до события drop. */
const bindBoundary = (
  body: HTMLTableSectionElement,
  slot: number | null
): void => {
  cleanups.get(body)?.();
  if (slot === null) return;

  let marked: HTMLTableRowElement | undefined;
  const beforeStart = new Set<HTMLTableRowElement>();

  /** Возвращает строке обычный вид перед переносом отметки или размонтированием. */
  const unmark = (): void => {
    marked?.removeAttribute('data-queue-start-edge');
    marked?.removeAttribute('aria-description');

    // Удалённая или перенесённая строка не сохраняет отметку прежней границы.
    beforeStart.forEach(row => row.removeAttribute('data-before-queue-start'));
    beforeStart.clear();
  };

  /** Рисует границу у следующей строки или под последней, не добавляя строк в Sortable. */
  const paint = (): void => {
    unmark();
    const next = body.rows[slot];
    const row = next ?? body.rows[slot - 1];
    marked = row;
    if (!row) return;

    // Та же позиция линии определяет крестики независимо от сортировки по датам.
    Array.from(body.rows)
      .slice(0, slot)
      .forEach(row => {
        row.setAttribute('data-before-queue-start', '');
        beforeStart.add(row);
      });

    row.dataset.queueStartEdge = next ? 'before' : 'after';
    row.setAttribute('aria-description', 'Начало текущего распределения работ');
  };

  const observer = new MutationObserver(paint);
  observer.observe(body, { childList: true });
  paint();
  cleanups.set(body, (): void => {
    observer.disconnect();
    unmark();
    cleanups.delete(body);
  });
};

/** Реагирует на пересчёт дат, подгрузку страниц и перестановку строк мышью. */
export const vQueueStartBoundary: ObjectDirective<
  HTMLTableSectionElement,
  number | null
> = {
  mounted: (body, binding): void => bindBoundary(body, binding.value),
  updated(body, { value, oldValue }): void {
    if (value !== oldValue) bindBoundary(body, value);
  },
  beforeUnmount: (body): void => cleanups.get(body)?.()
};
