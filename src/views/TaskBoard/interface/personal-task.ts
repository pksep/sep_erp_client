import type { ITaskBoardTask } from '@/stores/task-board';

export type TPersonalTaskScope = 'created' | 'assigned';

export interface IPersonalTaskSectionProps {
  scope: TPersonalTaskScope;
  title: string;
}

export interface IPersonalTaskItem {
  task: ITaskBoardTask;
  projectId: number;
  projectPrefix: string;
}

export interface IPersonalTaskRawItem {
  task: Record<string, unknown> & { id: number };
  projectId: number;
  projectPrefix: string;
}

export interface IPersonalTaskPage {
  items: IPersonalTaskRawItem[];
  offset: number;
  hasMore: boolean;
}

export interface IPersonalTaskListState {
  items: IPersonalTaskItem[];
  offset: number;
  hasMore: boolean;
  loading: boolean;
  failed: boolean;
  initialized: boolean;
}

export interface IPersonalTaskList {
  state: IPersonalTaskListState;
  loadMore: () => Promise<void>;
}
