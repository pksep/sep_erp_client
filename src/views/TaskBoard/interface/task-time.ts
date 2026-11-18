import type { ITaskHistoryActor } from '@/views/TaskBoard/interface/task-history';

import type { IBoardUserOption } from '@/stores/interface/task-board-projects';

export interface IModalTaskTimeProps {
  dataTestid?: string;
  isSaving?: boolean;
  open: boolean;
  standalone?: boolean;
  users?: IBoardUserOption[];
}

export interface ITaskTimeEntry {
  createdById: number;
  actor: ITaskHistoryActor;
  comment: string | null;
  createdAt: string;
  durationMinutes: number;
  id: number;
  taskId: number | null;
  userId: number;
}

export interface ITaskTimeEntryPage {
  items: ITaskTimeEntry[];
  nextCursor: number | null;
  totalMinutes?: number;
}

export interface ICreateTaskTimeEntryPayload {
  userId?: number;
  comment?: string;
  durationMinutes: number;
}

export interface ITaskTimeProps {
  users?: IBoardUserOption[];
  readOnly?: boolean;
  dataTestid?: string;
  taskId: number;
}
