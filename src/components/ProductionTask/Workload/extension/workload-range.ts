import type { IRangeForDatePicker } from '@pksep/yui';

/** Независимо очищает границы периода, которые предшествуют текущему дню. */
export function normalizeWorkloadRange(
  range: IRangeForDatePicker
): IRangeForDatePicker {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Копии календарных границ сохраняют внешние Date без изменения времени.
  const start = range.start ? new Date(range.start) : null;
  const end = range.end ? new Date(range.end) : null;
  start?.setHours(0, 0, 0, 0);
  end?.setHours(0, 0, 0, 0);

  // Актуальная граница сохраняется, даже когда другая дата уже прошла.
  return {
    start: start && start < today ? null : start,
    end: end && end < today ? null : end
  };
}
