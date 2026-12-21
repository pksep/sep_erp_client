import type { ITaskHistoryEvent } from './task-history';

import type { BoardNotificationKind } from '@/types/notification';

export interface ITaskActivityEvent extends ITaskHistoryEvent {
  readAt: string | null;
  erpActorId?: string | null;
  isRecipient?: boolean;
  notificationKind?: BoardNotificationKind | null;
  taskId: number;
  taskProjectId: number;
  taskTitle: string;
  taskNumber: number;
  projectPrefix: string;
}

export interface ITaskActivityPage {
  items: ITaskActivityEvent[];
  nextCursor: number | null;
  history?: true;
  accessibleProjectIds?: number[];
  notificationSince?: Partial<Record<BoardNotificationKind, string>>;
}

export type TTaskActivityScope = 'mine' | 'all';

export interface ITaskActivityQuery {
  scope?: TTaskActivityScope | 'notifications';
  beforeId?: number | null;
  afterId?: number;
}

export interface ITaskActivityReadTarget {
  taskId?: number;
  projectId?: number;
  throughEventId?: number;
}

export interface ITaskActivityReadResult {
  throughEventId: number;
}

export interface ITaskActivityCounts {
  total: number;
  projects: Record<string, number>;
}

/** Изменение прочтения не требует повторной загрузки неизменяемых событий истории. */
export interface ITaskActivityChange {
  readOnly?: boolean;
  eventId?: number;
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
