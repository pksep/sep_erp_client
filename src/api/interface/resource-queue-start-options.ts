import type { ResourceQueueRef } from './resource-queue-snapshot';

/** Дополнительные поля штатного сохранения начала для переноса красной линии. */
export interface IResourceQueueStartOptions {
  preserveQueueDates?: boolean;
  queueRevision?: number;
  queueStartBefore?: ResourceQueueRef;
}
