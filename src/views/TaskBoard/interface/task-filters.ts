import type {
  IBoardTagItem,
  IBoardUserOption
} from '@/stores/task-board-projects';

export type TTaskBoardOptionalFilter =
  | 'assignee'
  | 'priority'
  | 'tag'
  | 'subtasks';

export interface ITaskBoardSelectOption {
  key: string;
  value: string;
  hint?: string;
}

export interface ITaskBoardFilterDefinition {
  key: TTaskBoardOptionalFilter;
  label: string;
}

export interface ITaskBoardFiltersProps {
  canEditProject?: boolean;
  projectOptions?: ITaskBoardSelectOption[];
  users?: IBoardUserOption[];
  tags?: IBoardTagItem[];
  dataTestid?: string;
}

export interface ITaskBoardFilterValues {
  search: string;
  projectId: string;
  assigneeIds: string[];
  priorities: string[];
  tagIds: string[];
  showSubtasks: boolean;
}

export interface ITaskBoardStoredFilterValues {
  search: string;
  activeFilters: TTaskBoardOptionalFilter[];
  assigneeIds: string[];
  priorities: string[];
  tagIds: string[];
  showSubtasks: boolean;
}
