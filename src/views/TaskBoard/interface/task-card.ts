import type { IBoardUserOption } from '@/stores/interface/task-board-projects';
import type { TTaskBoardView } from './task-board-view';
import type { TTaskAttributeValues } from './task-attribute';
import type { ITaskPermissionRules } from './project-task-permissions';
import type { ITaskEntity } from './task-entity';
import type { ICommentCounter } from '@/components/Comments/interfaces/comment-counter';

export interface ITask {
  commentsCount?: number;
  linkedEntity?: ITaskEntity | null;
  createdById?: number;
  controllerIds?: string[];
  responsibleIds?: string[];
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

export interface ITaskCardSubtaskCounter {
  total: number;
  completed: number;
}

export interface ITaskCardCountersProps {
  parentTaskId?: number | null;
  subtaskCounter?: ITaskCardSubtaskCounter;
  commentsCount?: number;
  unreadComments?: number;
  showSubtasksTooltip?: boolean;
  showCommentsTooltip?: boolean;
}

export interface ITaskCardDateProps {
  date: Date | null;
  label: string;
  dataTestid: string;
}

export interface ITaskCardProps {
  taskPermissions?: ITaskPermissionRules | null;
  commentCounter?: ICommentCounter;
  subtaskCounter?: ITaskCardSubtaskCounter;
  hideBottom?: boolean;
  tags?: string[];
  singleTag?: boolean;
  disallowNullTag?: boolean;
  tagsReadOnly?: boolean;
  summaryOnly?: boolean;
  showStartDate?: boolean;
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
