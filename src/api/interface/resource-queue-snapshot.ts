import type { HolidayConfig, ResourceQueueScope } from '@pksep/zod-shared';

export interface ResourceQueueRef {
  operationPositionId?: number;
  assignmentId: number | null;
  taskId?: number;
  /** Только для строки линии, сохранённой после изменения общего начала. */
  fixedPosition?: true;
}

/** Только исходные даты строк; остальная таблица по-прежнему загружается постранично. */
export interface ResourceQueueTableRow extends ResourceQueueRef {
  external?: true;
  startTime?: Date | string | null;
  calculatedCreateTime?: Date | string | null;
  calendar?: HolidayConfig;
}

export interface ResourceQueueTask {
  taskId: number;
  startTime: Date | null;
  isManualStartTime: boolean;
}

export interface ResourceQueuePosition extends ResourceQueueRef {
  /** Текущие просрочки строки очереди в рабочих минутах. */
  productionDelay?: number | null;
  workStartReadinessDelay?: number | null;
}

export interface ResourceQueueItem extends ResourceQueuePosition {
  productionTaskId?: number;
  label: string;
  availableStart: Date;
}

export type ResourceQueueStartDelay =
  | {
      type: 'cnc' | 'operation';
      operationPositionId: number;
      productionTaskId: number;
    }
  | { type: 'calendar' }
  | { type: 'position' };

export interface ResourceQueueSnapshot extends ResourceQueueScope {
  revision: number;
  pending: boolean;
  queueStart: Date | null;
  queueStartDelay?: ResourceQueueStartDelay;
  queueStartBefore?: ResourceQueueRef;
  displayOrder?: ResourceQueueRef[];
  sourceAfter: ResourceQueueRef | null;
  sourcePosition?: ResourceQueuePosition | null;
  items: ResourceQueueItem[];
  tasks?: ResourceQueueTask[];
  dailyWorkMinutes?: Record<string, number>;
  hasResettableChanges?: boolean;
  hasFormableOperations?: boolean;
  /** С source — её настройки; без source — ручные или неоднозначные настройки очереди. */
  sourceHasResettableChanges?: boolean;
  dateReferences?: ResourceQueueSnapshot['items'];
}

/** Совместимое имя для существующих потребителей прежнего контракта. */
export type IResourceQueueSnapshot = ResourceQueueSnapshot;

export interface ResourceQueuePreview extends ResourceQueueScope {
  source?: ResourceQueueRef;
}

export interface ResourceQueueMove extends ResourceQueueScope {
  source: ResourceQueueRef;
  after: ResourceQueueRef | null;
  displayTarget?: {
    ref: ResourceQueueRef;
    placement: 'before' | 'after';
    placeInWindow?: true;
    equipmentId?: number;
  };
  revision: number;
}

export interface ResourceQueueReset extends ResourceQueueScope {
  revision: number;
  /** Отсутствует только у общего сброса с панели страницы. */
  source?: ResourceQueueRef;
}

export interface ResourceQueuePromote extends ResourceQueueScope {
  source: ResourceQueueRef;
}

export interface ResourceQueueTaskStart extends ResourceQueueScope {
  taskId: number;
  time: Date | null;
  additionalMinutes?: number;
}

export interface ResourceQueueDrag {
  source: ResourceQueueRef;
  target: ResourceQueueRef;
  placement: 'before' | 'after';
  /** При относительном начале соседняя работа задаёт место среди автоматических работ. */
  relativeTarget?: boolean;
  /** Сосед планируется в другой очереди. */
  externalTarget?: boolean;
  /** Правая граница окна, если видимая цель находится внутри него. */
  windowTarget?: ResourceQueueRef;
  equipmentId?: number;
  /** Видимые строки после переноса задают место вставки и сразу отображаются в таблице. */
  order?: ResourceQueueRef[];
}
