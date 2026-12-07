import type { IWorkloadCalendarResponse } from '@/api/interface/workload-calendar-response.interface';
import type { IWorkloadDay } from '../interface';

/** Добавляет нормы календаря, включая дни без назначенных операций. */
export const mergeWorkloadWorkdays = (
  days: IWorkloadDay[],
  workdays: IWorkloadCalendarResponse['workdays']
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
      chains: workday.chains,
      hasReadinessDelay:
        Boolean(workday.hasReadinessDelay) ||
        Boolean(daysMap.get(workday.workDate)?.hasReadinessDelay),
      workdayMinutes: workday.minutes
    });
  }

  return [...daysMap.values()];
};
