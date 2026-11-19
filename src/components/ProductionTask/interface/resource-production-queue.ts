import type { Ref } from 'vue';
import type { IResourceQueueSnapshot } from '@/api/interface/resource-queue-snapshot';
import type { ResourceQueueRef, ResourceQueueDrag } from '@pksep/zod-shared';
import type { IExecutiveTableItem } from './index';
import type { IExecutiveDisplayRow } from './executive-display-rows';

export interface IResourceQueueOrderChange<T = IExecutiveDisplayRow> {
  moved: { oldIndex: number; newIndex: number; element: T };
}

export interface IEquipmentQueueMoveEvent {
  draggedContext: { element: IExecutiveTableItem };
  relatedContext: { element?: IExecutiveTableItem };
}

export interface IResourceProductionQueue {
  snapshot: Ref<IResourceQueueSnapshot | null>;
  busy: Ref<boolean>;
  canReset: Ref<boolean>;
  refreshResetAvailability: () => Promise<void>;
  load: (source?: ResourceQueueRef) => Promise<void>;
  move: (
    source: ResourceQueueRef,
    after: ResourceQueueRef | null
  ) => Promise<void>;
  drag: (change: ResourceQueueDrag) => Promise<void>;
  reset: () => Promise<void>;
}
