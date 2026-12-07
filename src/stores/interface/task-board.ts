import type {
  TColumnMovePermission,
  TColumnStatus
} from '@/views/TaskBoard/interface/column-status';
import type { TTaskAttributeValues } from '@/views/TaskBoard/interface/task-attribute';
import type { ITaskEntity } from '@/views/TaskBoard/interface/task-entity';

export interface ITaskBoardBoard {
  membersIds?: string[] | null;
  isArchived?: boolean;
  id: number;
  title: string;
  createdAt: string;
  tasksCount: number;
  startDate: Date | null;
  endDate: Date | null;
}

export interface ITaskBoardColumn {
  /** Исходная доска при просмотре общего архива проекта. */
  boardTitle?: string;
  boardArchived?: boolean;
  movePermission?: TColumnMovePermission;
  id: number;
  title: string;
  color: string;
  status: TColumnStatus | null;
  boardId: number;
  order: number;
}

export interface ITaskBoardTask {
  commentsCount?: number;
  linkedEntity?: ITaskEntity | null;
  isArchived?: boolean;
  id: number;
  taskNumber: number;
  createdById: number;
  controllerIds?: string[];
  responsibleIds?: string[];
  timeNormMinutes?: number | null;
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
  updatedAt?: string;
}

export interface ITaskFormPayload {
  controllerIds?: string[];
  responsibleIds?: string[];
  timeNormMinutes?: number | null;
  linkedEntity?: ITaskEntity | null;
  title: string;
  description?: string;
  priority?: string;
  approvalStatus?: string;
  dueDate?: Date | null;
  startDate?: Date;
  customAttributeValues?: TTaskAttributeValues;
  assigneeIds?: string[];
  tags?: string[];
}
