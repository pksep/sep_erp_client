import type { TPersonalTaskScope } from '@/views/TaskBoard/interface/personal-task';

export interface ICommentCounter {
  total: number;
  unread: number;
}

export interface ICommentCounterProps extends ICommentCounter {
  unreadOnly?: boolean;
}

export interface ITaskCommentCounter extends ICommentCounter {
  taskId: number;
}

export interface IPersonalCommentCounters extends ICommentCounter {
  taskIds: number[];
  tasks: ITaskCommentCounter[];
}

export interface ICommentCounterScope extends ICommentCounter {
  taskIds: number[];
  tasks: Record<number, ICommentCounter>;
  loaded: boolean;
  loading: boolean;
}

export interface ICommentCountersState {
  scopes: Record<TPersonalTaskScope, ICommentCounterScope>;
  tasks: Record<number, ICommentCounter>;
}
