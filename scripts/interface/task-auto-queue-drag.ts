import type { IExecutiveDisplayRow } from '../../src/components/ProductionTask/interface/executive-display-rows';
import type { ResourceQueueDrag } from '../../src/api/interface/resource-queue-snapshot';

export interface ITaskQueueDragHarness {
  canMoveQueueRow: (row: IExecutiveDisplayRow) => boolean;
  handleChangeOrder: (change: {
    moved: {
      oldIndex: number;
      newIndex: number;
      element: IExecutiveDisplayRow;
    };
  }) => void;
  events: Array<{ name: string; data: ResourceQueueDrag }>;
}
