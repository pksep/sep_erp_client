import type { TBoardConnectionState } from '../../src/views/TaskBoard/interface/board-pagination';

export interface IBoardReconciliationHarness {
  requests: {
    connection: number;
    structure: number;
    columns: number;
    commentTotals: number[][];
    users: number;
    openTasks: number;
  };
  connection: { value: TBoardConnectionState };
  visibleCard: { id: number; commentsCount: number };
  document: { visibilityState: string };
  delays: number[];
  mount(): Promise<void>;
  unmount(): void;
  tick(): void;
  flush(): Promise<void>;
  dispatch(name: string): void;
  restore(): void;
}
