import { ResourceQueueSnapshotSchema } from '@pksep/zod-shared';
import type { ResourceQueueSnapshot } from '../interface/resource-queue-snapshot';
import { z } from 'zod';

/** Совместимость с установленным shared до публикации серверного контракта ERP-972. */
const resourceQueueRefSchema = z.object({
  operationPositionId: z.number().int().positive().optional(),
  assignmentId: z.number().int().positive().nullable().default(null),
  taskId: z.number().int().positive().optional()
});

const queueDelayFields = {
  productionDelay: z.number().finite().nullable().optional(),
  workStartReadinessDelay: z.number().finite().nullable().optional()
};

const resourceQueueItemSchema =
  ResourceQueueSnapshotSchema.shape.items.element.extend({
    ...queueDelayFields,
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
  queueStartDelay: z
    .discriminatedUnion('type', [
      z.object({
        type: z.enum(['cnc', 'operation']),
        operationPositionId: z.number().int().positive(),
        productionTaskId: z.number().int().positive()
      }),
      z.object({ type: z.literal('calendar') }),
      z.object({ type: z.literal('position') })
    ])
    .optional(),
  displayOrder: z.array(resourceQueueRefSchema).optional(),
  sourceAfter: resourceQueueRefSchema.nullable(),
  queueStartBefore: resourceQueueRefSchema
    .extend({ fixedPosition: z.literal(true).optional() })
    .optional(),
  sourcePosition: resourceQueueRefSchema
    .extend(queueDelayFields)
    .nullable()
    .optional(),
  items: z.array(resourceQueueItemSchema),
  dateReferences: z.array(resourceQueueItemSchema).optional(),
  tasks: z.array(resourceQueueTaskSchema).optional(),
  dailyWorkMinutes: z.record(z.number()).optional(),
  hasResettableChanges: z.boolean().optional(),
  hasFormableOperations: z.boolean().optional(),
  sourceHasResettableChanges: z.boolean().optional()
});

/** Явный контракт сохраняет обязательность полей при strictNullChecks=false клиента. */
export const parseResourceQueueSnapshot = (
  value: unknown
): ResourceQueueSnapshot => {
  const result = resourceQueueSnapshotSchema.parse(value);
  const delay = result.queueStartDelay;

  return {
    ...result,
    entityType: result.entityType,
    resourceId: result.resourceId,
    revision: result.revision,
    pending: result.pending,
    queueStart: result.queueStart,
    queueStartDelay:
      delay &&
      (delay.type === 'cnc' || delay.type === 'operation'
        ? {
            type: delay.type,
            operationPositionId: delay.operationPositionId,
            productionTaskId: delay.productionTaskId
          }
        : { type: delay.type }),
    displayOrder: result.displayOrder?.map(ref => ({
      ...ref,
      assignmentId: ref.assignmentId ?? null
    })),
    queueStartBefore: result.queueStartBefore
      ? {
          ...result.queueStartBefore,
          assignmentId: result.queueStartBefore.assignmentId ?? null
        }
      : undefined,
    sourcePosition: result.sourcePosition
      ? {
          ...result.sourcePosition,
          assignmentId: result.sourcePosition.assignmentId ?? null
        }
      : result.sourcePosition === null
        ? null
        : undefined,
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
