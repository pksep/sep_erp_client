import type { IWorkloadByEntityResponse } from '@pksep/zod-shared';
import type { IWorkloadDay } from '../interface';

/** Добавляет нормы календаря, включая дни без назначенных операций. */
export const mergeWorkloadWorkdays = (
  days: IWorkloadDay[],
  workdays: IWorkloadByEntityResponse['workdays']
): IWorkloadDay[] => {
  // Норма принадлежит ресурсу и дате, поэтому её нельзя суммировать по операциям.
  const daysMap = new Map(days.map(day => [day.workDate, day]));

  for (const workday of workdays || []) {
    daysMap.set(workday.workDate, {
      normHours: 0,
      deltaTime: 0,
      datesToCheck: [],
      ...daysMap.get(workday.workDate),
      workDate: workday.workDate,
      workdayMinutes: workday.minutes
    });
  }

  return [...daysMap.values()];
};
