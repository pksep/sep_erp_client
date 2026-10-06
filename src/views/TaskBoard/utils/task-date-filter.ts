import type { IRangeForDatePicker } from '@pksep/yui';

/** Восстанавливает календарный диапазон из JSON, не передавая невалидные даты в YCalendar. */
export function normalizeTaskDateRange(value: unknown): IRangeForDatePicker {
  /** Читает сохранённую ISO-строку или копирует выбранную календарём дату. */
  const readDate = (date: unknown): Date | null => {
    if (!(date instanceof Date) && typeof date !== 'string') return null;

    const parsed =
      date instanceof Date ? new Date(date.getTime()) : new Date(date);

    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  if (!value || typeof value !== 'object') return { start: null, end: null };

  return {
    start: readDate('start' in value ? value.start : null),
    end: readDate('end' in value ? value.end : null)
  };
}

/** Переносит выбранные границы прежних двух календарей в один видимый период. */
export function restoreTaskDateRange(
  value: unknown,
  legacyStartRange?: unknown,
  legacyDueRange?: unknown
): IRangeForDatePicker {
  // Новый формат, включая явно очищенный период, имеет приоритет над старым.
  if (value !== undefined) return normalizeTaskDateRange(value);

  const startRange = normalizeTaskDateRange(legacyStartRange);
  const dueRange = normalizeTaskDateRange(legacyDueRange);
  const start = startRange.start ?? dueRange.start;
  const end = dueRange.end ?? startRange.end;

  // Два независимых старых фильтра могли иметь границы в обратном порядке.
  if (start && end && start.getTime() > end.getTime()) {
    return { start: end, end: start };
  }

  return { start, end };
}

/** Проверяет карточку по тем же включительным границам, которые отправлены серверу. */
export function matchesTaskDateRange(
  date: Date | null | undefined,
  from?: string,
  to?: string
): boolean {
  if (!from && !to) return true;
  if (!date || Number.isNaN(date.getTime())) return false;

  const timestamp = date.getTime();

  return (
    (!from || timestamp >= Date.parse(from)) &&
    (!to || timestamp <= Date.parse(to))
  );
}
