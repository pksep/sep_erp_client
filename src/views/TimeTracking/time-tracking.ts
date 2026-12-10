import {
  buildTimeTrackingRows,
  formatTimeTrackingMinutes,
  TimeTrackingTaskPageSchema,
  TimeTrackingWorkPageSchema
} from '@pksep/zod-shared';
import { z } from 'zod';
import type { IRangeForDatePicker } from '@pksep/yui';
import type {
  ITimeDay,
  ITimeEntry,
  ITimePeriod,
  ITimeRow,
  ITimeSelection,
  ITimeWeek
} from './interface/time-tracking';

// Старые ответы отметок могут не содержать дату создания; дата исполнения обязательна.
export const workTimePageSchema = TimeTrackingWorkPageSchema.extend({
  rows: TimeTrackingWorkPageSchema.shape.rows.element
    .extend({ createdAt: z.string().datetime({ offset: true }).nullish() })
    .array()
});

// Старый сервер сохраняет фактический отчёт, но без новых полей коэффициент неизвестен.
export const taskTimePageSchema = TimeTrackingTaskPageSchema.extend({
  items: TimeTrackingTaskPageSchema.shape.items.element
    .extend({
      timeNormMinutes: z.number().int().positive().nullish().catch(null),
      taskTotalMinutes: z.number().finite().positive().nullish().catch(null),
      columnStatus: z.string().nullish().catch(null)
    })
    .array()
});

/** Календарная дата в часовом поясе интерфейса, без сдвига дня через UTC. */
export const timeDateKey = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** Начинает неделю с понедельника и сбрасывает часы для обеих систем. */
export const timeWeekStart = (value: Date): Date => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));

  return date;
};

/** Сдвигает календарные дни, сохраняя границу суток при смене часового пояса. */
export const shiftTimeDate = (value: Date, days: number): Date => {
  const date = new Date(value);
  date.setDate(date.getDate() + days);

  return date;
};

/** По умолчанию календарь показывает текущий месяц целиком. */
export const getTimeMonthRange = (
  value: Date = new Date()
): IRangeForDatePicker => ({
  start: new Date(value.getFullYear(), value.getMonth(), 1),
  end: new Date(value.getFullYear(), value.getMonth() + 1, 0)
});

/** Переводит включённые дни штатного календаря в границы чтения обоих источников. */
export const getTimePeriod = (
  range: IRangeForDatePicker
): ITimePeriod | null => {
  if (!range.start || !range.end) return null;
  const start = new Date(range.start);
  const end = new Date(range.end);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  if (
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(end.getTime()) ||
    end < start
  )
    return null;

  return { start, end: shiftTimeDate(end, 1) };
};

/** Формирует столбцы только выбранных календарных дней, включая неполные недели. */
export const getTimeDays = (start: Date, end: Date): ITimeDay[] => {
  const days: ITimeDay[] = [];

  for (let date = new Date(start); date < end; date = shiftTimeDate(date, 1)) {
    days.push({
      key: timeDateKey(date),
      label: date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: '2-digit'
      }),
      weekday: date.toLocaleDateString('ru-RU', { weekday: 'short' }),
      weekend: date.getDay() === 0 || date.getDay() === 6
    });
  }

  return days;
};

/** Группирует шапку по неделям без добавления дней за пределами фильтра. */
export const getTimeWeeks = (days: ITimeDay[]): ITimeWeek[] => {
  const weeks: ITimeWeek[] = [];

  for (const [index, day] of days.entries()) {
    const key = timeDateKey(timeWeekStart(new Date(`${day.key}T12:00:00`)));
    const last = weeks[weeks.length - 1];

    if (last?.key === key) {
      last.span += 1;
      last.label = `${days[index - last.span + 1].label} – ${day.label}`;
    } else {
      weeks.push({ key, label: day.label, span: 1 });
    }
  }

  return weeks;
};

/** Объединяет сотрудников по ERP ID; одинаковые локальные ID систем не смешиваются. */
export const buildTimeRows = (entries: ITimeEntry[]): ITimeRow[] =>
  buildTimeTrackingRows(entries);

/** Единое представление времени на экране и в Excel. */
export const formatTrackedTime = (minutes: number): string =>
  formatTimeTrackingMinutes(minutes);

/** Расшифровывает ячейку или сегмент графика только среди доступных записей отчёта. */
export function filterTimeSelection(
  entries: ITimeEntry[],
  selection: ITimeSelection | null
): ITimeEntry[] {
  if (!selection) return [];

  return entries.filter(
    entry =>
      (!selection.employeeKey || entry.employeeKey === selection.employeeKey) &&
      (!selection.date || entry.date === selection.date) &&
      (!selection.source || entry.source === selection.source)
  );
}
