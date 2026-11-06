import type { TBoardConnectionState } from '../../src/views/TaskBoard/interface/board-pagination';

export interface IBoardReconciliationHarness {
  requests: {
    connection: number;
    structure: number;
    columns: number;
    users: number;
    openTasks: number;
    comments: number;
  };
  connection: { value: TBoardConnectionState };
  document: { visibilityState: string };
  delays: number[];
  mount(): Promise<void>;
  unmount(): void;
  tick(): void;
  flush(): Promise<void>;
  dispatch(name: string): void;
  restore(): void;
}
