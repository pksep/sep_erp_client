import type { ITaskHistoryActor } from '@/views/TaskBoard/interface/task-history';

export interface ITaskTimeEntry {
  actor: ITaskHistoryActor;
  comment: string | null;
  createdAt: string;
  durationMinutes: number;
  id: number;
  taskId: number;
  userId: number;
}

export interface ITaskTimeEntryPage {
  items: ITaskTimeEntry[];
  nextCursor: number | null;
}

export interface ICreateTaskTimeEntryPayload {
  comment?: string;
  durationMinutes: number;
}

export interface ITaskTimeProps {
  readOnly?: boolean;
  dataTestid?: string;
  taskId: number;
}
