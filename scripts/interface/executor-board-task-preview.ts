import type { IExecutorBoardTaskRow } from '../../src/views/Production/ProductionTask/interface/executor-board-tasks';

export interface IExecutorTaskOpenHarness {
  open: (row: IExecutorBoardTaskRow) => Promise<void>;
  preview: { value: number | null };
  requests: number[];
  navigation: object[];
}
