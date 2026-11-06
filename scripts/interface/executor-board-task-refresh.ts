import type { EffectScope } from 'vue';
import type {
  IExecutorBoardTaskPage,
  IExecutorBoardTasksModel
} from '../../src/views/Production/ProductionTask/interface/executor-board-tasks';

export interface IExecutorRefreshReply {
  ok: boolean;
  data?: IExecutorBoardTaskPage;
}

export interface IExecutorRefreshHarness {
  model: IExecutorBoardTasksModel;
  replies: ((value: IExecutorRefreshReply) => void)[];
  scope: EffectScope;
}
