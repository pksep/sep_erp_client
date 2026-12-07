import type { ITaskBoardTask } from '@/stores/interface/task-board';
import type { TColumnStatus } from './column-status';
import type { ITaskCardSubtaskCounter } from './task-card';

export type TPersonalTaskScope = 'created' | 'assigned';

export type TPersonalTaskSortField =
  | 'dueDate'
  | 'startDate'
  | 'productionDelay';

export type TPersonalTaskFilterField =
  | 'columnIds'
  | 'projectIds'
  | 'assigneeIds';

export type TPersonalTaskFilters = Record<TPersonalTaskFilterField, number[]>;

export interface IPersonalTaskSort {
  field: TPersonalTaskSortField;
  descending: boolean;
}

export interface IPersonalTaskQuery
  extends Partial<Record<TPersonalTaskFilterField, number[]>> {
  sort?: IPersonalTaskSort | null;
  search?: string;
}

export interface IPersonalTaskFilterGroup {
  field: TPersonalTaskFilterField;
  label: string;
  testId: string;
  options: { key: string; value: string }[];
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
  projectId: number;
  boardTitle: string;
  projectTitle: string;
}

export interface IPersonalTaskListState {
  total: number | null;
  items: IPersonalTaskItem[];
  columnOptions: IPersonalTaskColumnOption[] | null;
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
