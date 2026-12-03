import { describe, expect, it } from 'vitest';
import type { HolidayConfig } from '@pksep/zod-shared';
import type { ResourceQueueTableRow } from '@/api/interface/resource-queue-snapshot';
import { findExecutiveQueueViolation } from '@/components/ProductionTask/utils/executive-display-rows';

describe('queue calendar continuity', (): void => {
  const start = new Date('2026-11-30T05:00:00Z');
  it.each([
    ['lunch', '2026-12-01T10:00:00Z', '2026-12-01T10:30:00Z', undefined, false],
    [
      'next shift',
      '2026-12-01T13:30:00Z',
      '2026-12-02T05:00:00Z',
      undefined,
      false
    ],
    [
      'weekend',
      '2026-12-04T13:30:00Z',
      '2026-12-07T05:00:00Z',
      undefined,
      false
    ],
    [
      'January holidays',
      '2026-12-31T13:30:00Z',
      '2027-01-15T05:00:00Z',
      undefined,
      false
    ],
    [
      'short shift and closed day',
      '2026-12-01T06:00:00Z',
      '2026-12-03T05:00:00Z',
      { dailyWorkMinutes: { '2026-12-01': 60, '2026-12-02': 0 } },
      false
    ],
    [
      'long shift',
      '2026-12-01T15:30:00Z',
      '2026-12-02T05:00:00Z',
      { dailyWorkMinutes: { '2026-12-01': 600 } },
      false
    ],
    [
      'working weekend',
      '2026-12-04T13:30:00Z',
      '2026-12-05T05:00:00Z',
      { dailyWorkMinutes: { '2026-12-05': 120 } },
      false
    ],
    [
      'missed working Saturday',
      '2026-12-04T13:30:00Z',
      '2026-12-07T05:00:00Z',
      { dailyWorkMinutes: { '2026-12-05': 120 } },
      true
    ],
    [
      'one millisecond before lunch',
      '2026-12-01T09:59:59.999Z',
      '2026-12-01T10:30:00Z',
      undefined,
      true
    ],
    [
      'one minute before lunch',
      '2026-12-01T09:59:00Z',
      '2026-12-01T10:30:00Z',
      undefined,
      true
    ],
    [
      'one minute after lunch',
      '2026-12-01T10:00:00Z',
      '2026-12-01T10:31:00Z',
      undefined,
      true
    ],
    [
      'one minute before shift end',
      '2026-12-01T13:29:00Z',
      '2026-12-02T05:00:00Z',
      undefined,
      true
    ],
    [
      'one minute after shift start',
      '2026-12-01T13:30:00Z',
      '2026-12-02T05:01:00Z',
      undefined,
      true
    ],
    [
      'overlap at lunch',
      '2026-12-01T10:30:00Z',
      '2026-12-01T10:00:00Z',
      undefined,
      true
    ]
  ] as const)(
    '%s uses the next row calendar without excusing working gaps or overlaps',
    (_label, finish, actualStart, calendar, expected): void => {
      const items: ResourceQueueTableRow[] = [
        {
          operationPositionId: 1,
          assignmentId: null,
          startTime: start,
          calculatedCreateTime: finish
        },
        {
          operationPositionId: 2,
          assignmentId: 12,
          startTime: actualStart,
          calculatedCreateTime: null,
          calendar: calendar as HolidayConfig | undefined
        }
      ];
      const before = structuredClone(items);

      expect(findExecutiveQueueViolation(items)).toEqual(
        expected ? { operationPositionId: 2, assignmentId: 12 } : null
      );
      expect(items).toEqual(before);
    }
  );
});
