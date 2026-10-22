import type { IBoardUserOption } from '@/stores/task-board-projects';
import type { TTaskBoardView } from './task-board-view';
import type { TTaskAttributeValues } from './task-attribute';

export interface ITask {
  isArchived?: boolean;
  id: number;
  taskNumber: number;
  title: string;
  description: string;
  assigneeIds: string[];
  priority: string;
  tags: string[];
  dueDate: Date | null;
  startDate: Date;
  customAttributeValues: TTaskAttributeValues;
  approvalStatus: string;
  columnId: number | null;
  order: number;
  parentTaskId: number | null;
}

export interface TagOption {
  value: string;
  label: string;
  color: string;
  bg: string;
}

export interface ITaskCardProps {
  hideBottom?: boolean;
  tags?: string[];
  singleTag?: boolean;
  disallowNullTag?: boolean;
  tagsReadOnly?: boolean;
  summaryOnly?: boolean;
  readOnly?: boolean;
  assigneesReadOnly?: boolean;
  task?: ITask;
  title?: string;
  number?: string;
  assigneeIds?: string[];
  view?: TTaskBoardView;
  prefix?: string;
  users?: IBoardUserOption[];
  tagOptions?: TagOption[];
  dataTestid?: string;
}
