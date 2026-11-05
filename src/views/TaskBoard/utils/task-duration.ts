import type { ITaskDurationParts } from '../interface/task-duration';

export const MAX_TASK_DURATION_MINUTES = 2147483647;

/** Разделяет сохранённую длительность без ограничения часов временем суток. */
export function splitTaskDuration(value: number | null): ITaskDurationParts {
  const total = value ?? 0;

  return { hours: Math.floor(total / 60), minutes: total % 60 };
}

/** Проверяет обе части до сохранения; ноль остаётся допустимым сбросом нормы. */
export function getTaskDurationMinutes(
  hours: number | string,
  minutes: number | string
): number | null {
  if (String(hours).trim() === '' || String(minutes).trim() === '') return null;

  const wholeHours = Number(hours);
  const wholeMinutes = Number(minutes);
  const total = wholeHours * 60 + wholeMinutes;

  if (
    !Number.isSafeInteger(wholeHours) ||
    wholeHours < 0 ||
    !Number.isSafeInteger(wholeMinutes) ||
    wholeMinutes < 0 ||
    wholeMinutes > 59 ||
    total > MAX_TASK_DURATION_MINUTES
  )
    return null;

  return total;
}
