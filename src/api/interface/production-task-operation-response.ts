import type {
  IGetByOperation,
  ITotalTimeData,
  ModelTypeOperation
} from '@pksep/zod-shared';
import type { ResourceQueueRef } from './resource-queue-snapshot';

/** Ответ общей выдачи по типу технологической операции, до преобразования строк. */
export interface IProductionTaskOperationResponse {
  positions?: IGetByOperation[];
  operation?: ModelTypeOperation;
  count?: number;
  totalData?: ITotalTimeData;
  /** Результат проверки приходит только с первой страницей; остальные её не повторяют. */
  queueViolation?: ResourceQueueRef | null;
}
