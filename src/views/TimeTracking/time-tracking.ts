import { z } from 'zod';
import type { ITimeDay, ITimeEntry, ITimeRow } from './interface/time-tracking';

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

/** Формирует плотные столбцы выбранных недель. */
export const getTimeDays = (start: Date, weeks: number): ITimeDay[] =>
  Array.from({ length: weeks * 7 }, (_, index) => {
    const date = shiftTimeDate(start, index);

    return {
      key: timeDateKey(date),
      label: date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: '2-digit'
      }),
      weekday: date.toLocaleDateString('ru-RU', { weekday: 'short' }),
      weekend: date.getDay() === 0 || date.getDay() === 6
    };
  });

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
  if (!minutes) return '·';
  const rounded = Math.round(minutes * 100) / 100;
  const hours = Math.floor(rounded / 60);
  const rest = Math.round((rounded % 60) * 100) / 100;

  return `${hours ? `${hours}ч` : ''}${hours && rest ? ' ' : ''}${rest ? `${rest.toLocaleString('ru-RU')}м` : ''}`;
};
