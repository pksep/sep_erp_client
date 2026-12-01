import type { IWorkloadByEntityResponse } from '@pksep/zod-shared';

/** Границы последовательности работ в часовом поясе производственного календаря. */
export interface IWorkloadChain {
  start: string;
  end: string;
}

/** Добавочное поле API совместимо с опубликованным контрактом календаря. */
export interface IWorkloadCalendarResponse extends IWorkloadByEntityResponse {
  workdays?: Array<{
    workDate: string;
    minutes: number;
    hasReadinessDelay?: boolean;
    chains?: IWorkloadChain[];
  }>;
}
