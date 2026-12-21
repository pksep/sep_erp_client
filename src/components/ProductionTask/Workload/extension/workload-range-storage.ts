import { getFormatedDate } from '@/utils/date/default-date';
import type { IRangeForDatePicker } from '@pksep/yui';
import { normalizeWorkloadRange } from './workload-range';

const STORAGE_KEY = 'production-workload-range';

/** Восстанавливает календарный день без смещения часового пояса. */
export function readWorkloadCalendarDate(value: unknown): Date | null {
  // Проверяем и формат, и существование дня, исключая нормализацию вроде 31 февраля.
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return null;

  const date = new Date(`${value}T00:00:00`);

  return getFormatedDate(date).slice(0, 10) === value ? date : null;
}

/** Читает последний период таблицы; при первом открытии календарь пустой. */
export function readWorkloadRange(): IRangeForDatePicker {
  const emptyRange: IRangeForDatePicker = { start: null, end: null };

  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || 'null'
    );

    // Повреждённые настройки не должны блокировать открытие таблицы.
    if (
      typeof stored !== 'object' ||
      stored === null ||
      !('start' in stored) ||
      !('end' in stored)
    )
      return emptyRange;

    const start = readWorkloadCalendarDate(stored.start);
    const end = readWorkloadCalendarDate(stored.end);

    if ((stored.start !== null && !start) || (stored.end !== null && !end))
      return emptyRange;

    const range = normalizeWorkloadRange({ start, end });

    // Проверяем порядок после очистки, сохраняя актуальную одиночную границу.
    if (range.start && range.end && range.start > range.end) return emptyRange;

    // При новом открытии прошедшие даты больше не подставляются и не запрашиваются.
    if (
      range.start?.getTime() !== start?.getTime() ||
      range.end?.getTime() !== end?.getTime()
    )
      rememberWorkloadRange(range);

    return range;
  } catch {
    // Недоступный localStorage оставляет обычную загрузку без периода.
    return emptyRange;
  }
}

/** Сохраняет выбранные дни, удаляя настройку при полной очистке календаря. */
export function rememberWorkloadRange(range: IRangeForDatePicker): void {
  try {
    // Храним календарные даты: повторное открытие не сдвинет их через UTC.
    if (!range.start && !range.end) {
      localStorage.removeItem(STORAGE_KEY);

      return;
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        start: range.start ? getFormatedDate(range.start).slice(0, 10) : null,
        end: range.end ? getFormatedDate(range.end).slice(0, 10) : null
      })
    );
  } catch {
    // Ошибка сохранения предпочтений не мешает применить фильтр в текущем окне.
  }
}
