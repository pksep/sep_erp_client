import type { ITaskBoardTask } from '@/stores/interface/task-board';
import type { TColumnStatus } from './column-status';
import type { ITaskCardSubtaskCounter } from './task-card';

export type TPersonalTaskScope = 'created' | 'assigned';

export type TPersonalTaskSortField = 'dueDate' | 'startDate';

export interface IPersonalTaskSort {
  field: TPersonalTaskSortField;
  descending: boolean;
}

export interface IPersonalTaskSectionProps {
  scope: TPersonalTaskScope;
  title: string;
}

export interface IPersonalTaskItem {
  task: ITaskBoardTask;
  projectId: number;
  projectPrefix: string;
  columnStatus?: TColumnStatus | null;
  subtaskCounter?: ITaskCardSubtaskCounter;
}

export interface IPersonalTaskRawItem {
  task: Record<string, unknown> & { id: number };
  projectId: number;
  projectPrefix: string;
  columnStatus?: TColumnStatus | null;
  subtaskCounter?: ITaskCardSubtaskCounter;
}

export interface IPersonalTaskDateSortProps {
  activeSort: IPersonalTaskSort;
  dataTestid: string;
  field: TPersonalTaskSortField;
  isOpen: boolean;
  label: string;
  title: string;
}

export interface IPersonalTaskPage {
  total?: number;
  items: IPersonalTaskRawItem[];
  offset: number;
  hasMore: boolean;
  columnOptions?: IPersonalTaskColumnOption[];
}

export interface IPersonalTaskColumnOption {
  id: number;
  title: string;
  boardTitle: string;
  projectTitle: string;
}

export interface IPersonalTaskListState {
  total: number | null;
  items: IPersonalTaskItem[];
  columnOptions: IPersonalTaskColumnOption[];
  offset: number;
  hasMore: boolean;
  loading: boolean;
  failed: boolean;
  initialized: boolean;
}

export interface IPersonalTaskList {
  state: IPersonalTaskListState;
  loadMore: () => Promise<void>;
  reload: () => Promise<void>;
}
