import type {
  ResourceQueueDrag,
  ResourceQueueRef,
  ResourceQueueStartDelay,
  ResourceQueueTask,
  ResourceQueueSnapshot
} from '@/api/interface/resource-queue-snapshot';
import type { Ref } from 'vue';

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
  /** Показанный порядок сохраняется до получения пересчитанных строк. */
  order: Ref<ResourceQueueRef[] | null>;
  /** Полный подтверждённый порядок ресурса, включая задачи доски. */
  confirmedOrder: Ref<ResourceQueueRef[] | null>;
  /** Видимые места включают детали, запланированные на оборудовании. */
  displayOrder: Ref<ResourceQueueRef[] | null>;
  /** Версия очереди, для которой сервер уже завершил расчёт дат. */
  confirmedRevision: Ref<number | null>;
  calculatedStart: Ref<{ time: Date; delay?: ResourceQueueStartDelay } | null>;
  queueStartBefore: Ref<ResourceQueueRef | null>;
  /** Страница проверяет, готовы ли даты впервые открытой очереди. */
  restoring: Ref<boolean>;
  waitForInitialCalculation: () => Promise<void>;
  tasks: Ref<ResourceQueueTask[]>;
  workdays: Ref<Record<string, number>>;
  makeAutomatic: (source: ResourceQueueRef) => Promise<void>;
  setTaskStart: (
    taskId: number,
    time: Date | null,
    additionalMinutes?: number
  ) => Promise<void>;
  snapshot: Ref<ResourceQueueSnapshot | null>;
  busy: Ref<boolean>;
  canReset: Ref<boolean>;
  canForm: Ref<boolean>;
  refreshResetAvailability: () => Promise<void>;
  refreshAfterCompletion: (source: ResourceQueueRef) => Promise<void>;
  load: (source?: ResourceQueueRef) => Promise<void>;
  move: (
    source: ResourceQueueRef,
    after: ResourceQueueRef | null
  ) => Promise<void>;
  drag: (change: ResourceQueueDrag) => Promise<void>;
  reset: (source?: ResourceQueueRef) => Promise<void>;
  formExecutorQueue: () => Promise<void>;
}
