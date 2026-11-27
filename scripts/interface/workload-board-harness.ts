import type { EffectScope } from 'vue';
import type { IUseWorkloadTableReturn } from '../../src/components/ProductionTask/Workload/interface';
import type { IExecutorWorkloadTask } from '../../src/components/ProductionTask/Workload/interface/board-task-workload';
import type { IWorkloadCalendarRequest } from '../../src/api/interface/workload-calendar-request.interface';
import type { IWorkloadCalendarResponse } from '../../src/api/interface/workload-calendar-response.interface';

export interface IWorkloadBoardReply {
  ok: boolean;
  data: IExecutorWorkloadTask[];
}

export interface IWorkloadBoardHarness {
  model: IUseWorkloadTableReturn;
  scope: EffectScope;
  calls: Array<{
    ids?: number[];
    start: string;
    end: string;
    debtBefore?: string;
    onlyProductionProjects?: boolean;
  }>;
  erpCalls: IWorkloadCalendarRequest[];
  replies: Array<IWorkloadBoardReply | Error | Promise<IWorkloadBoardReply>>;
  erpReplies: Array<IWorkloadCalendarResponse[] | Error>;
}
