import type {
  ITimeAnalytics,
  ITimeAnalyticsProps
} from './interface/time-analytics';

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
    averageMinutes: 0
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

  return result;
}
