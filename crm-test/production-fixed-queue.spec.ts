import { describe, expect, it } from 'vitest';
import { getExecutiveDisplayRows } from '@/components/ProductionTask/utils/executive-display-rows';
import { applyResourceQueueOrder } from '@/components/ProductionTask/utils/resource-queue-order';
import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';

describe('Fixed production resource order', (): void => {
  it('prioritizes zero-duration production rows like Board tasks at the same start', (): void => {
    const start = '2026-12-09T10:46:00Z';
    const positions = [
      {
        operationPositionId: 1,
        startTimeValue: start,
        requiredTime: '2026-12-09T11:22:00Z'
      },
      { operationPositionId: 2, startTimeValue: start, requiredTime: start }
    ];
    const tasks = [{ id: 3, startTimeValue: start, endTimeValue: start }];

    expect(
      getExecutiveDisplayRows(positions, tasks, true).map(row => row.key)
    ).toEqual(['production:2:primary', 'additional:3', 'production:1:primary']);
    expect(
      getExecutiveDisplayRows(positions, [], false).map(row => row.key)
    ).toEqual(['production:1:primary', 'production:2:primary']);
  });

  it('places zero-duration tasks between the previous finish and the next start', (): void => {
    const start = '2026-12-08T09:05:00Z';
    const positions = [
      {
        operationPositionId: 1,
        startTimeValue: '2026-12-08T08:35:00Z',
        requiredTime: start
      },
      {
        operationPositionId: 2,
        startTimeValue: start,
        requiredTime: '2026-12-08T10:35:00Z'
      }
    ];
    const tasks = [
      { id: 1, startTimeValue: start, endTimeValue: new Date(start) },
      { id: 2, startTimeValue: start, endTimeValue: start },
      { id: 3, startTimeValue: start, endTimeValue: null }
    ];

    const expected = [
      'production:1:primary',
      'additional:1',
      'additional:2',
      'production:2:primary'
    ];
    expect(
      getExecutiveDisplayRows(positions, tasks, true).map(row => row.key)
    ).toEqual([...expected, 'additional:3']);
    expect(
      getExecutiveDisplayRows(positions, tasks, true, true).map(row => row.key)
    ).toEqual(expected);
    expect(getExecutiveDisplayRows(positions, tasks, false)[1].key).toBe(
      'production:2:primary'
    );
  });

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
