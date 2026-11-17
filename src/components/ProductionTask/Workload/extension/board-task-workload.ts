import type { IWorkloadDay, IWorkloadItem } from '../interface';
import type {
  IBoardTaskWorkloadDates,
  IExecutorWorkloadTask,
  IWorkloadProject
} from '../interface/board-task-workload';

/** Добавляет полную норму задачи к началу и готовности только видимых локальных дней. */
export const addBoardTaskWorkloadDays = (
  days: IWorkloadDay[],
  tasks: IBoardTaskWorkloadDates[]
): IWorkloadDay[] => {
  // Копия позволяет повторно строить снимок без накопления часов в исходных данных.
  const byDate = new Map(days.map(day => [day.workDate, { ...day }]));

  for (const task of tasks) {
    if (!task.timeNormMinutes || task.timeNormMinutes < 0) continue;

    for (const [value, field] of [
      [task.dueDate, 'normHours'],
      [task.startDate, 'startWorkloadMinutes']
    ] as const) {
      if (!value) continue;

      const date = new Date(value);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const day = byDate.get(key);

      // Нормы смен, производственная дельта и признаки задержек принадлежат ERP.
      if (day) day[field] = (day[field] || 0) + task.timeNormMinutes;
    }
  }

  return [...byDate.values()];
};

/** Дополняет строки большой таблицы задачами и уникальными проектами исполнителя. */
export const addBoardTaskWorkload = (
  items: IWorkloadItem[],
  tasks: IExecutorWorkloadTask[],
  dates: string[]
): IWorkloadItem[] => {
  const byExecutor = new Map<number, Map<number, IExecutorWorkloadTask>>();

  for (const task of tasks) {
    // Защищаем сумму от повторного факта при объединении пакетов ответа.
    const assignments =
      byExecutor.get(task.executorId) ??
      new Map<number, IExecutorWorkloadTask>();
    assignments.set(task.taskId, task);
    byExecutor.set(task.executorId, assignments);
  }

  return items.map(item => {
    const assigned = [...(byExecutor.get(item.executer.id)?.values() ?? [])];
    const days = new Map(item.days.map(day => [day.workDate, day]));
    const projects = new Map<number, IWorkloadProject>();

    // Достаточно одной задолженной задачи, независимо от порядка задач проекта.
    for (const task of assigned) {
      projects.set(task.projectId, {
        projectId: task.projectId,
        projectName: task.projectName,
        isDebt: Boolean(projects.get(task.projectId)?.isDebt || task.isDebt)
      });
    }

    for (const workDate of dates) {
      if (!days.has(workDate))
        days.set(workDate, {
          workDate,
          normHours: 0,
          startWorkloadMinutes: 0,
          deltaTime: 0,
          datesToCheck: []
        });
    }

    return {
      ...item,
      projects: [...projects.values()],
      days: addBoardTaskWorkloadDays([...days.values()], assigned)
    };
  });
};
