import type { ITaskHistoryEvent } from './task-history';

export interface ITaskActivityEvent extends ITaskHistoryEvent {
  readAt: string | null;
  taskId: number;
  taskProjectId: number;
  taskTitle: string;
  taskNumber: number;
  projectPrefix: string;
}

export interface ITaskActivityPage {
  items: ITaskActivityEvent[];
  nextCursor: number | null;
}

export interface ITaskActivityCounts {
  total: number;
  projects: Record<string, number>;
}

/** Изменение прочтения не требует повторной загрузки неизменяемых событий истории. */
export interface ITaskActivityChange {
  readOnly?: boolean;
}

/** Подтверждённая граница защищает подгружаемую страницу от более раннего ответа. */
export interface ITaskActivityReadBoundary {
  throughEventId: number;
  readAt: string;
}

export interface IActivityCounterProps {
  count: number;
  large?: boolean;
}

export interface IPendingActivityRead {
  taskId: number;
  throughEventId: number;
  sessionRevision: number;
}
