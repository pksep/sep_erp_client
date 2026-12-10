import useMarks from '@/api/marks';
import useBoardApi from '@/api/board';
import { TimeTrackingManualPageSchema } from '@pksep/zod-shared';
import { normalizeColumnStatus } from '@/views/TaskBoard/utils/column-status';
import {
  taskTimePageSchema,
  shiftTimeDate,
  timeDateKey,
  workTimePageSchema
} from './time-tracking';
import type { ITimeEntry } from './interface/time-tracking';

/** Загружает все страницы существующей выборки результатов работ за период. */
export const loadWorkTime = async (
  start: Date,
  end: Date,
  isCurrent: () => boolean
): Promise<ITimeEntry[]> => {
  const { fetchResultWorkMarks } = useMarks();
  const entries = new Map<string, ITimeEntry>();
  let loaded = 0;

  for (let page = 0; isCurrent(); page += 1) {
    const result = workTimePageSchema.parse(
      await fetchResultWorkMarks({
        page,
        dateRange: {
          start: start.toISOString(),
          end: new Date(end.getTime() - 1).toISOString()
        }
      })
    );
    if (!isCurrent()) return [];
    if (!result.rows.length && loaded < result.count)
      throw new Error('Incomplete work results');

    for (const mark of result.rows) {
      const key = `work:${mark.id}`;
      const date = timeDateKey(new Date(mark.date_build));
      const employeeId = mark.user_id ?? mark.user?.id;

      entries.set(key, {
        key,
        employeeKey: employeeId ? `erp:${employeeId}` : 'work:unassigned',
        employee: mark.user?.login || 'Сотрудник не указан',
        serviceNumber: mark.user?.tabel ?? '',
        date,
        // Дата исполнения по-прежнему задаёт день отчёта, создание — порядок внутри дня.
        createdAt: mark.createdAt ?? mark.date_build,
        minutes: mark.execution_time,
        source: 'work',
        title: mark.operation?.full_name || 'Отметка о выполнении',
        context: [mark.entity?.designation, mark.entity?.name]
          .filter(Boolean)
          .join(' '),
        comment: mark.description ?? '',
        record: { kind: 'work', markId: mark.id }
      });
    }
    loaded += result.rows.length;
    if (loaded >= result.count) return [...entries.values()];
  }

  return [];
};

/** Читает время доступных проектов порциями, не запрашивая каждую задачу отдельно. */
export const loadTaskTime = async (
  start: Date,
  end: Date,
  isCurrent: () => boolean,
  standalone = false
): Promise<ITimeEntry[]> => {
  const api = useBoardApi();
  const entries = new Map<string, ITimeEntry>();
  let periodStart = start;

  // Произвольный период календаря читается частями в пределах лимита API.
  while (periodStart < end && isCurrent()) {
    const periodEnd = new Date(
      Math.min(shiftTimeDate(periodStart, 31).getTime(), end.getTime())
    );
    let beforeId: number | null = null;

    while (isCurrent()) {
      const response = await (
        standalone ? api.fetchStandaloneTimeReport : api.fetchTimeReport
      )(periodStart.toISOString(), periodEnd.toISOString(), beforeId);
      if (!isCurrent()) return [];
      if (!response.ok) throw new Error('Task time unavailable');
      const result = (
        standalone ? TimeTrackingManualPageSchema : taskTimePageSchema
      ).parse(response.data);

      for (const entry of result.items) {
        const key = `${standalone ? 'manual' : 'task'}:${entry.id}`;
        const taskEntry = 'projectId' in entry ? entry : null;
        entries.set(key, {
          key,
          employeeKey: entry.erpUserId
            ? `erp:${entry.erpUserId}`
            : `board:${entry.userId}`,
          employee: entry.actor.login,
          serviceNumber: entry.serviceNumber,
          date: timeDateKey(new Date(entry.createdAt)),
          createdAt: entry.createdAt,
          minutes: entry.durationMinutes,
          source: taskEntry ? 'task' : 'manual',
          title: taskEntry
            ? `${taskEntry.projectPrefix}-${taskEntry.taskNumber} ${taskEntry.taskTitle}`
            : 'Запись времени',
          context: taskEntry?.projectTitle ?? '',
          comment: entry.comment ?? '',
          taskNorm: taskEntry
            ? {
                minutes: taskEntry.timeNormMinutes ?? null,
                totalMinutes: taskEntry.taskTotalMinutes ?? null,
                status: normalizeColumnStatus(taskEntry.columnStatus)
              }
            : null,
          record: taskEntry
            ? {
                kind: 'task',
                projectId: taskEntry.projectId,
                taskId: taskEntry.taskId
              }
            : { kind: 'manual' }
        });
      }
      if (!result.nextCursor) break;
      if (beforeId && result.nextCursor >= beforeId)
        throw new Error('Invalid time cursor');
      beforeId = result.nextCursor;
    }

    periodStart = periodEnd;
  }

  return isCurrent() ? [...entries.values()] : [];
};
