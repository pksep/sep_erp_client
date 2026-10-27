import { z } from 'zod';
import type { IRangeForDatePicker } from '@pksep/yui';
import type {
  ITimeDay,
  ITimeEntry,
  ITimePeriod,
  ITimeRow,
  ITimeWeek
} from './interface/time-tracking';

/** Контракт существующих отметок: фактические минуты и дата исполнения. */
export const workTimePageSchema = z.object({
  count: z.number().int().nonnegative(),
  rows: z.array(
    z.object({
      id: z.number().int().positive(),
      user_id: z.number().int().positive().nullable(),
      date_build: z.string().datetime({ offset: true }),
      execution_time: z.number().nonnegative(),
      description: z.string().nullish(),
      user: z
        .object({
          id: z.number(),
          login: z.string(),
          tabel: z.string().nullish()
        })
        .nullish(),
      operation: z.object({ full_name: z.string().nullish() }).nullish(),
      entity: z
        .object({
          name: z.string().nullish(),
          designation: z.string().nullish()
        })
        .nullish()
    })
  )
});

/** Период чтения времени Board использует тот же контракт записи, что карточка задачи. */
export const taskTimePageSchema = z.object({
  nextCursor: z.number().int().positive().nullable(),
  items: z.array(
    z.object({
      id: z.number().int().positive(),
      userId: z.number().int().positive(),
      erpUserId: z.string().nullable(),
      serviceNumber: z.string(),
      createdAt: z.string().datetime({ offset: true }),
      durationMinutes: z.number().positive(),
      comment: z.string().nullable(),
      actor: z.object({ login: z.string() }),
      taskId: z.number().int().positive(),
      taskTitle: z.string(),
      taskNumber: z.number().int(),
      projectId: z.number().int().positive(),
      projectTitle: z.string(),
      projectPrefix: z.string()
    })
  )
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
export const buildTimeRows = (entries: ITimeEntry[]): ITimeRow[] => {
  const rows = new Map<string, ITimeRow>();
  const seen = new Set<string>();

  for (const entry of entries) {
    // Повтор страницы не должен повторно увеличивать время.
    if (seen.has(entry.key)) continue;
    seen.add(entry.key);
    const row = rows.get(entry.employeeKey) ?? {
      key: entry.employeeKey,
      employee: entry.employee,
      serviceNumber: entry.serviceNumber,
      total: 0,
      days: {}
    };
    row.days[entry.date] = (row.days[entry.date] ?? 0) + entry.minutes;
    row.total += entry.minutes;
    rows.set(entry.employeeKey, row);
  }

  return [...rows.values()].sort((left, right) =>
    left.employee.localeCompare(right.employee, 'ru')
  );
};

/** Краткие часы и минуты без округления каждой отдельной записи перед суммой. */
export const formatTrackedTime = (minutes: number): string => {
  if (!minutes) return '0';
  const rounded = Math.round(minutes * 100) / 100;
  const hours = Math.floor(rounded / 60);
  const rest = Math.round((rounded % 60) * 100) / 100;

  return `${hours ? `${hours}ч` : ''}${hours && rest ? ' ' : ''}${rest ? `${rest.toLocaleString('ru-RU')}м` : ''}`;
};
