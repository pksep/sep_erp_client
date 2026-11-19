import type { ResourceQueueSnapshot } from '@pksep/zod-shared';

/** Совместимый ответ очереди до обновления установленного общего пакета. */
export interface IResourceQueueSnapshot extends ResourceQueueSnapshot {
  hasResettableChanges?: boolean;
  dateReferences?: ResourceQueueSnapshot['items'];
}
