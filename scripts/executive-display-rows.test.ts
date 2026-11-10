import { describe, expect, it } from 'bun:test';
import { getExecutiveDisplayRows } from '../src/components/ProductionTask/utils/executive-display-rows';

const positions = [
  {
    operationPositionId: 10,
    assignmentId: 1,
    startTimeValue: '2026-11-06T09:00:00+01:00'
  },
  {
    operationPositionId: 10,
    assignmentId: 2,
    startTimeValue: '2026-11-06T11:00:00+01:00'
  },
  { operationPositionId: 30, startTimeValue: null }
];
const tasks = [
  { id: 1, startTimeValue: '2026-11-06T10:30:00+01:00' },
  { id: 2, startTimeValue: '2026-11-06T07:00:00Z' },
  { id: 3, startTimeValue: null },
  { id: 4, startTimeValue: 'invalid' },
  { id: 5, startTimeValue: '2026-11-06T09:00:00+01:00' }
];

describe('Executor table display order', () => {
  it('interleaves production and task dates, uses timezones, keeps ties stable and puts missing dates last', () => {
    const before = JSON.stringify({ positions, tasks });
    const rows = getExecutiveDisplayRows(positions, tasks, true);

    expect(rows.map(row => row.key)).toEqual([
      'additional:2',
      'production:10:1',
      'additional:5',
      'additional:1',
      'production:10:2',
      'production:30:primary',
      'additional:3',
      'additional:4'
    ]);
    expect(JSON.stringify({ positions, tasks })).toBe(before);
    expect(rows[1]).toMatchObject({
      kind: 'production',
      position: positions[0]
    });
    expect(rows[2]).toMatchObject({ kind: 'additional', row: tasks[4] });
  });

  it('keeps manual production sorting and the legacy production-only order', () => {
    const reversed = [...positions].reverse();
    const rows = getExecutiveDisplayRows(reversed, tasks);

    expect(rows.slice(0, 3).map(row => row.key)).toEqual([
      'production:30:primary',
      'production:10:2',
      'production:10:1'
    ]);
    expect(getExecutiveDisplayRows(reversed, []).map(row => row.key)).toEqual(
      rows.slice(0, 3).map(row => row.key)
    );
  });

  it('defers future and undated tasks until the matching production page has loaded', () => {
    const firstPage = getExecutiveDisplayRows(
      positions.slice(0, 1),
      tasks,
      true,
      true
    );
    const nextPage = getExecutiveDisplayRows(
      positions.slice(0, 2),
      tasks,
      true,
      true
    );
    const finalPage = getExecutiveDisplayRows(positions, tasks, true, false);

    expect(firstPage.map(row => row.key)).toEqual([
      'additional:2',
      'production:10:1'
    ]);
    expect(nextPage.map(row => row.key)).toEqual([
      'additional:2',
      'production:10:1',
      'additional:5',
      'additional:1',
      'production:10:2'
    ]);
    expect(finalPage).toHaveLength(8);
    expect(getExecutiveDisplayRows([], tasks, true, true)).toEqual([]);
  });

  it('sorts task-only lists by start date independently of the API due-date order', () => {
    expect(
      getExecutiveDisplayRows([], tasks, true).map(row => row.key)
    ).toEqual([
      'additional:2',
      'additional:5',
      'additional:1',
      'additional:3',
      'additional:4'
    ]);
  });
});
