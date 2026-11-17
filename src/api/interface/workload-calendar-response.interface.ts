import type { IWorkloadByEntityResponse } from '@pksep/zod-shared';

/** Добавочное поле API совместимо с опубликованным контрактом календаря. */
export interface IWorkloadCalendarResponse extends IWorkloadByEntityResponse {
  workdays?: Array<{
    workDate: string;
    minutes: number;
    hasReadinessDelay?: boolean;
  }>;
}
