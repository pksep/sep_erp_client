import { ResourceQueueSnapshotSchema } from '@pksep/zod-shared';
import type { ResourceQueueScope } from '@pksep/zod-shared';
import { z } from 'zod';

/** Совместимость с установленным shared до публикации серверного контракта ERP-972. */
const resourceQueueRefSchema = z.object({
  operationPositionId: z.number().int().positive().optional(),
  assignmentId: z.number().int().positive().nullable().default(null),
  taskId: z.number().int().positive().optional()
});

const resourceQueueItemSchema =
  ResourceQueueSnapshotSchema.shape.items.element.extend({
    operationPositionId: z.number().int().positive().optional(),
    productionTaskId: z.number().int().positive().optional(),
    taskId: z.number().int().positive().optional()
  });

const resourceQueueTaskSchema = z.object({
  taskId: z.number().int().positive(),
  startTime: z.coerce.date().nullable(),
  isManualStartTime: z.boolean()
});

/** Расширяет прежний канонический разбор, сохраняя новые поля ответов. */
export const resourceQueueSnapshotSchema = ResourceQueueSnapshotSchema.extend({
  sourceAfter: resourceQueueRefSchema.nullable(),
  items: z.array(resourceQueueItemSchema),
  dateReferences: z.array(resourceQueueItemSchema).optional(),
  tasks: z.array(resourceQueueTaskSchema).optional(),
  dailyWorkMinutes: z.record(z.number()).optional(),
  hasResettableChanges: z.boolean().optional()
});

export interface ResourceQueueRef {
  operationPositionId?: number;
  assignmentId: number | null;
  taskId?: number;
}

export interface ResourceQueueTask {
  taskId: number;
  startTime: Date | null;
  isManualStartTime: boolean;
}

export interface ResourceQueueSnapshot extends ResourceQueueScope {
  revision: number;
  pending: boolean;
  queueStart: Date | null;
  sourceAfter: ResourceQueueRef | null;
  items: (ResourceQueueRef & {
    productionTaskId?: number;
    label: string;
    availableStart: Date;
  })[];
  tasks?: ResourceQueueTask[];
  dailyWorkMinutes?: Record<string, number>;
  hasResettableChanges?: boolean;
  dateReferences?: ResourceQueueSnapshot['items'];
}

/** Явный контракт сохраняет обязательность полей при strictNullChecks=false клиента. */
export const parseResourceQueueSnapshot = (
  value: unknown
): ResourceQueueSnapshot => {
  const result = resourceQueueSnapshotSchema.parse(value);
  return {
    ...result,
    entityType: result.entityType,
    resourceId: result.resourceId,
    revision: result.revision,
    pending: result.pending,
    queueStart: result.queueStart,
    sourceAfter: result.sourceAfter
      ? {
          ...result.sourceAfter,
          assignmentId: result.sourceAfter.assignmentId ?? null
        }
      : null,
    items: result.items.map(item => ({
      ...item,
      assignmentId: item.assignmentId ?? null,
      label: item.label,
      availableStart: item.availableStart
    })),
    dateReferences: result.dateReferences?.map(item => ({
      ...item,
      assignmentId: item.assignmentId ?? null,
      label: item.label,
      availableStart: item.availableStart
    })),
    tasks: result.tasks?.map(task => ({
      taskId: task.taskId,
      startTime: task.startTime,
      isManualStartTime: task.isManualStartTime
    }))
  };
};

export interface ResourceQueuePreview extends ResourceQueueScope {
  source?: ResourceQueueRef;
}

export interface ResourceQueueMove extends ResourceQueueScope {
  source: ResourceQueueRef;
  after: ResourceQueueRef | null;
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
}

/** Совместимый ответ очереди до обновления установленного общего пакета. */
export interface IResourceQueueSnapshot extends ResourceQueueSnapshot {
  hasResettableChanges?: boolean;
  dateReferences?: ResourceQueueSnapshot['items'];
}
