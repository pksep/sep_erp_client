import { describe, expect, it } from 'vitest';
import { getExecutiveDisplayRows } from '@/components/ProductionTask/utils/executive-display-rows';
import { applyResourceQueueOrder } from '@/components/ProductionTask/utils/resource-queue-order';
import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';

describe('Fixed production resource order', (): void => {
  it('keeps assignment indexes and Board slots at equal dates while loading more pages', (): void => {
    const date = '2026-11-27T08:00:00Z';
    const order: ResourceQueueRef[] = [
      { operationPositionId: 2, assignmentId: 12 },
      { taskId: 7, assignmentId: null },
      { operationPositionId: 2, assignmentId: 11 },
      { taskId: 8, assignmentId: null },
      { operationPositionId: 3, assignmentId: null }
    ];
    const rows = getExecutiveDisplayRows(
      [
        {
          operationPositionId: 2,
          assignmentId: 12,
          startTimeValue: '2026-11-27T12:00:00Z'
        },
        { operationPositionId: 2, assignmentId: 11, startTimeValue: date }
      ],
      [
        { id: 7, startTimeValue: date },
        { id: 8, startTimeValue: date }
      ],
      true,
      true,
      order
    );
    // Граница страницы задаётся последним загруженным индексом, а не равной датой.
    const sorted = applyResourceQueueOrder(rows, order, row =>
      row.kind === 'production'
        ? {
            operationPositionId: row.position.operationPositionId,
            assignmentId: row.position.assignmentId
          }
        : { taskId: row.row.id, assignmentId: null }
    );

    expect(sorted.map(row => row.key)).toEqual([
      'production:2:12',
      'additional:7',
      'production:2:11'
    ]);
  });
});
