export type CalendarEventType = 'meeting' | 'board_task' | 'mark';
export type CalendarEventSource = 'calendar' | 'board' | 'chat';
export type CalendarVisibility = 'private' | 'participants' | 'company';
export type CalendarMarkType =
  | 'vacation'
  | 'holiday'
  | 'day_off'
  | 'sick_leave'
  | 'shortened_day';
export type CalendarHistoryAction = 'created' | 'updated' | 'comment_added';

export interface ICalendarParticipant {
  userId: number;
  status: 'invited' | 'accepted' | 'declined' | 'tentative' | string;
  isOrganizer: boolean;
}

export interface ICalendarExternalRef {
  source: CalendarEventSource;
  externalId: string;
  payload: Record<string, unknown>;
}

export interface ICalendarEvent {
  id: string;
  type: CalendarEventType;
  markType: CalendarMarkType | null;
  source: CalendarEventSource;
  title: string;
  description: string | null;
  startAt: string;
  endAt: string;
  allDay: boolean;
  timezone: string;
  ownerUserId: number;
  createdByUserId: number;
  updatedByUserId: number | null;
  visibility: CalendarVisibility;
  callUrl: string | null;
  metadata: Record<string, unknown>;
  participants: ICalendarParticipant[];
  externalRefs: ICalendarExternalRef[];
  createdAt: string;
  updatedAt: string;
}

export interface ICalendarUser {
  id: number;
  login: string;
  tabel?: string;
  initial?: string;
  image?: string;
  subdivision?: string;
  ban?: boolean;
}

export interface ICalendarPreference {
  userId: number;
  timezone: string;
  workdayStartMinute: number;
  workdayEndMinute: number;
  defaultView: string;
  showWeekends: boolean;
}

export interface ICalendarEventsParams {
  from: string;
  to: string;
  types?: CalendarEventType[];
  markTypes?: CalendarMarkType[];
  userIds?: number[];
  projectIds?: number[];
}

export interface ICreateMeetingPayload {
  title: string;
  description?: string;
  startAt: string;
  endAt: string;
  allDay?: boolean;
  timezone?: string;
  callUrl?: string;
  participantUserIds?: number[];
}

export interface ICreateMarkPayload {
  title?: string;
  markType: CalendarMarkType;
  participantUserIds: number[];
  startAt: string;
  endAt: string;
  timezone?: string;
  description?: string;
}

export interface ICalendarCommentAttachment {
  id?: string;
  name: string;
  url?: string;
  [key: string]: unknown;
}

export interface ICreateCalendarCommentPayload {
  text?: string;
  attachments?: ICalendarCommentAttachment[];
}

export interface ICalendarComment {
  id: string;
  eventId: string;
  authorUserId: number;
  text: string;
  attachments: ICalendarCommentAttachment[];
  createdAt: string;
  updatedAt: string;
}

export interface ICalendarHistoryItem {
  id: string;
  eventId: string;
  actorUserId: number;
  action: CalendarHistoryAction;
  changes: Record<string, unknown>;
  createdAt: string;
}

export interface ICalendarCommentCreatedSocketPayload {
  eventId: string;
  comment: ICalendarComment;
}

export interface IUpsertTaskRefPayload {
  taskId: number;
  projectId: number;
  boardId?: number;
  columnId?: number;
  taskNumber?: number;
  title: string;
  description?: string;
  dueDate: string;
  hasExplicitTime?: boolean;
  durationMinutes?: number;
  assigneeIds?: number[];
  priority?: string;
  tagIds?: number[];
  approvalStatus?: string;
}

export interface ICalendarActionResult<T = void> {
  ok: boolean;
  message: string;
  data?: T;
}
