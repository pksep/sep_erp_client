import { calculateEndDate, DateMethods } from '@pksep/zod-shared';
import { getTimeHoursFromMinutes } from '@/utils/time';

const workCalendar = new DateMethods();

/** Прибавляет норму задачи с учётом рабочего календаря. */
export function getTaskCalculatedFinish(
  start: Date | null,
  normMinutes: number | null | undefined,
  dailyWorkMinutes?: Record<string, number>
): Date | null {
  if (
    !start ||
    !Number.isFinite(start.getTime()) ||
    !normMinutes ||
    !Number.isFinite(normMinutes) ||
    normMinutes <= 0
  )
    return null;

  return calculateEndDate(start, normMinutes, { dailyWorkMinutes });
}

/** Сохраняет знак рабочего отклонения для сравнения чисел, не строк. */
export function getTaskProductionDelayMinutes(
  finish: Date | null,
  due: Date | null
): number | null {
  if (
    !finish ||
    !due ||
    !Number.isFinite(finish.getTime()) ||
    !Number.isFinite(due.getTime())
  )
    return null;

  // Отрицательное значение означает, что расчётное окончание позже срока.
  return workCalendar.calculateDeltaTime(finish, due);
}

/** Форматирует вычисленное отклонение в часах, не заменяя отсутствие нулём. */
export function formatTaskProductionDelayMinutes(
  minutes: number | null
): string {
  return minutes === null ? '-' : getTimeHoursFromMinutes(minutes);
}
