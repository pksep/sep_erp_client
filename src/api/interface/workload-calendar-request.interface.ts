import type { WorkloadByEntityDtoZodType } from '@pksep/zod-shared';

/** Совместимое расширение ERP-запроса для сотрудников с одними задачами Board. */
export interface IWorkloadCalendarRequest extends WorkloadByEntityDtoZodType {
  additionalExecutorIds?: number[];
}
