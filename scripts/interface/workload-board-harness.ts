import type { EffectScope } from 'vue';
import type { IUseWorkloadTableReturn } from '../../src/components/ProductionTask/Workload/interface';
import type { IExecutorWorkloadTask } from '../../src/components/ProductionTask/Workload/interface/board-task-workload';

export interface IWorkloadBoardHarness {
  model: IUseWorkloadTableReturn;
  scope: EffectScope;
  calls: Array<{ ids: number[]; start: string; end: string }>;
  replies: Array<{ ok: boolean; data: IExecutorWorkloadTask[] }>;
}
