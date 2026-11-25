import type {
  ITimeAnalytics,
  ITimeAnalyticsProps,
  ITimeAnalyticsTaskNorm
} from './interface/time-analytics';

/** Показывает часы единообразно, сохраняя видимым даже время меньше минуты. */
export function formatTimeAnalyticsHours(hours: number): string {
  const precision =
    hours !== 0 && Math.abs(hours) < 0.01
      ? { maximumSignificantDigits: 2 }
      : { maximumFractionDigits: 2 };

  // Округляется только подпись, значения графиков сохраняют точную длительность.
  return `${hours.toLocaleString('ru-RU', precision)} ч`;
}

/** Считает показатели только по отфильтрованным фактическим записям отчёта. */
export function buildTimeAnalytics(
  entries: ITimeAnalyticsProps['entries'],
  days: ITimeAnalyticsProps['days'],
  employees: ITimeAnalyticsProps['employees']
): ITimeAnalytics {
  const byDay = new Map(
    days.map(day => [
      day.key,
      {
        key: day.key,
        label: day.label,
        task: 0,
        work: 0,
        manual: 0,
        tasks: 0,
        marks: 0
      }
    ])
  );
  const byEmployee = new Map(
    employees.map(employee => [
      employee.key,
      {
        key: employee.key,
        employee: employee.employee,
        task: 0,
        work: 0,
        manual: 0,
        total: 0
      }
    ])
  );
  const taskIds = new Set<string>();
  const markIds = new Set<number>();
  const taskDays = new Set<string>();
  const markDays = new Set<string>();
  const activeDays = new Set<string>();
  const employeeDays = new Set<string>();
  const seen = new Set<string>();
  const byTask = new Map<string, ITimeAnalyticsTaskNorm>();
  const result: ITimeAnalytics = {
    days: [...byDay.values()],
    employees: [...byEmployee.values()],
    total: 0,
    task: 0,
    work: 0,
    manual: 0,
    tasks: 0,
    marks: 0,
    activeDays: 0,
    averageMinutes: 0,
    completedTasks: 0,
    normTasks: 0,
    normMinutes: 0,
    normActualMinutes: 0,
    normCoefficient: null
  };

  for (const entry of entries) {
    const day = byDay.get(entry.date);
    const employee = byEmployee.get(entry.employeeKey);
    if (!day || !employee || seen.has(entry.key)) continue;
    seen.add(entry.key);

    // Несколько записей времени одной задачи не превращаются в несколько задач.
    result.total += entry.minutes;
    result[entry.source] += entry.minutes;
    day[entry.source] += entry.minutes;
    employee[entry.source] += entry.minutes;
    employee.total += entry.minutes;
    if (entry.minutes > 0) {
      activeDays.add(entry.date);
      employeeDays.add(`${entry.employeeKey}/${entry.date}`);
    }

    if (entry.record.kind === 'task') {
      const id = `${entry.record.projectId}/${entry.record.taskId}`;
      const dayId = `${entry.date}/${id}`;
      taskIds.add(id);
      const task = byTask.get(id);
      const norm = entry.taskNorm ?? null;

      if (task) {
        task.actualMinutes += entry.minutes;
        // Изменившаяся во время чтения норма не смешивается с прежним общим временем.
        task.inconsistent ||= Boolean(
          task.norm?.minutes !== norm?.minutes ||
            task.norm?.totalMinutes !== norm?.totalMinutes ||
            task.norm?.status !== norm?.status
        );
      } else {
        byTask.set(id, {
          actualMinutes: entry.minutes,
          norm,
          inconsistent: false
        });
      }

      if (!taskDays.has(dayId)) day.tasks += 1;
      taskDays.add(dayId);
    } else if (entry.record.kind === 'work') {
      const dayId = `${entry.date}/${entry.record.markId}`;
      markIds.add(entry.record.markId);
      if (!markDays.has(dayId)) day.marks += 1;
      markDays.add(dayId);
    }
  }

  result.tasks = taskIds.size;
  result.marks = markIds.size;
  result.activeDays = activeDays.size;
  result.averageMinutes = employeeDays.size
    ? Math.round(result.total / employeeDays.size)
    : 0;

  for (const task of byTask.values()) {
    const norm = task.norm;
    if (norm?.status !== 'completed' && norm?.status !== 'archived') continue;

    result.completedTasks += 1;
    if (
      task.inconsistent ||
      typeof norm.minutes !== 'number' ||
      !Number.isFinite(norm.minutes) ||
      norm.minutes <= 0 ||
      typeof norm.totalMinutes !== 'number' ||
      !Number.isFinite(norm.totalMinutes) ||
      norm.totalMinutes <= 0 ||
      task.actualMinutes <= 0 ||
      task.actualMinutes > norm.totalMinutes
    )
      continue;

    // Одна норма распределяется между всеми сотрудниками и периодами задачи.
    result.normMinutes +=
      norm.minutes * (task.actualMinutes / norm.totalMinutes);
    result.normActualMinutes += task.actualMinutes;
    result.normTasks += 1;
  }

  if (result.normActualMinutes > 0) {
    result.normCoefficient = result.normMinutes / result.normActualMinutes;
  }

  return result;
}
