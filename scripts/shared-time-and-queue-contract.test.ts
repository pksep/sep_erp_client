import { describe, expect, it } from 'bun:test';
import {
  ResourceQueueMoveSchema,
  ResourceQueueSnapshotSchema,
  StockOrderType,
  TimeTrackingExportFiltersSchema,
  TimeTrackingManualPageSchema
} from '@pksep/zod-shared';

describe('installed shared contract preserves time tracking and production queues', () => {
  it('reads standalone time and exports all three time sources', (): void => {
    const page = TimeTrackingManualPageSchema.parse({
      items: [
        {
          id: 25,
          userId: 19,
          createdById: 7,
          taskId: null,
          erpUserId: '39',
          serviceNumber: '0039',
          createdAt: '2026-11-13T08:00:00Z',
          durationMinutes: 75,
          comment: 'Помощь коллеге',
          actor: { login: 'Коллега К.К.' }
        }
      ],
      nextCursor: null
    });
    const filters = TimeTrackingExportFiltersSchema.parse({
      start: '2026-11-01T00:00:00Z',
      end: '2026-12-01T00:00:00Z',
      timeZone: 'Europe/Moscow',
      sources: ['task', 'work', 'manual']
    });

    expect(page.items[0]).toMatchObject({
      userId: 19,
      createdById: 7,
      taskId: null,
      durationMinutes: 75
    });
    expect(filters.sources).toEqual(['task', 'work', 'manual']);
  });

  it.each([StockOrderType.ass, StockOrderType.metall])(
    'keeps queue commands and date conversion for %s',
    (entityType): void => {
      const move = ResourceQueueMoveSchema.parse({
        entityType,
        resourceId: 12,
        revision: 5,
        source: { operationPositionId: 8 },
        after: { operationPositionId: 3, assignmentId: 31 }
      });
      const snapshot = ResourceQueueSnapshotSchema.parse({
        entityType,
        resourceId: 12,
        revision: 6,
        pending: false,
        queueStart: '2026-11-13T08:00:00Z',
        sourceAfter: null,
        items: [
          {
            operationPositionId: 8,
            assignmentId: null,
            productionTaskId: 1,
            availableStart: '2026-11-13T09:00:00Z',
            label: 'ПЗ'
          }
        ]
      });

      expect(move.source.assignmentId).toBeNull();
      expect(move.after).toEqual({ operationPositionId: 3, assignmentId: 31 });
      expect(snapshot.queueStart).toBeInstanceOf(Date);
      expect(snapshot.items[0].availableStart.toISOString()).toBe(
        '2026-11-13T09:00:00.000Z'
      );
      expect(
        ResourceQueueMoveSchema.safeParse({ ...move, revision: -1 }).success
      ).toBe(false);
    }
  );
});
