import { describe, expect, it } from 'bun:test';
import mergeProductionTaskRows from '../src/components/ProductionTask/extensions/merge-production-task-rows';

describe('mergeProductionTaskRows', () => {
  it('removes repeated ids from the first search page', () => {
    const rows = mergeProductionTaskRows(
      [{ id: 100 }],
      [{ id: 694 }, { id: 694 }, { id: 694 }],
      false
    );

    expect(rows).toEqual([{ id: 694 }]);
  });

  it('does not append an id already loaded on a previous page', () => {
    const rows = mergeProductionTaskRows(
      [{ id: 694 }, { id: 695 }],
      [{ id: 695 }, { id: 696 }],
      true
    );

    expect(rows).toEqual([{ id: 694 }, { id: 695 }, { id: 696 }]);
  });

  it('preserves different technical ids from one production task family', () => {
    const rows = mergeProductionTaskRows(
      [],
      [
        { id: 694, parentProductionTaskId: null },
        { id: 845, parentProductionTaskId: 694 },
        { id: 846, parentProductionTaskId: 694 }
      ],
      false
    );

    expect(rows.map(row => row.id)).toEqual([694, 845, 846]);
  });
});
