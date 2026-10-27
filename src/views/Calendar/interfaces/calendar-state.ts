import type {
  CalendarEventType,
  CalendarMarkType,
  ICalendarActionResult,
  ICalendarComment,
  ICalendarEvent,
  ICalendarEventsParams,
  ICalendarHistoryItem,
  ICalendarPreference,
  ICalendarUser,
  ICreateCalendarCommentPayload,
  ICreateMarkPayload,
  ICreateMeetingPayload,
  IUpsertTaskRefPayload
} from '@/api/calendar';
import type { ICalendarOption } from './calendar';

/** Публичное локальное состояние календаря с развёрнутыми Vue refs. */
export interface ICalendarState {
  selectedDate: Date;
  events: ICalendarEvent[];
  users: ICalendarUser[];
  preference: ICalendarPreference | null;
  loading: boolean;
  usersLoading: boolean;
  selectedEventId: string | null;
  commentsByEvent: Record<string, ICalendarComment[]>;
  historyByEvent: Record<string, ICalendarHistoryItem[]>;
  filters: {
    types: CalendarEventType[];
    markTypes: CalendarMarkType[];
    userIds: number[];
    projectIds: number[];
  };
  selectedEvent: ICalendarEvent | null;
  weekStart: Date;
  weekEnd: Date;
  weekDays: Date[];
  userOptions: ICalendarOption[];
  setSelectedDate(date: Date | string): void;
  setTypes(types: CalendarEventType[]): void;
  setMarkTypes(markTypes: CalendarMarkType[]): void;
  setUserIds(userIds: number[]): void;
  setProjectIds(projectIds: number[]): void;
  setSelectedEvent(id: string | null): void;
  loadInitialData(): Promise<void>;
  loadUsers(): Promise<ICalendarActionResult<ICalendarUser[]>>;
  loadPreferences(): Promise<ICalendarActionResult<ICalendarPreference>>;
  loadEvents(
    range?: Partial<Pick<ICalendarEventsParams, 'from' | 'to'>>
  ): Promise<ICalendarActionResult<ICalendarEvent[]>>;
  loadEvent(eventId: string): Promise<ICalendarActionResult<ICalendarEvent>>;
  createMeeting(
    body: ICreateMeetingPayload
  ): Promise<ICalendarActionResult<ICalendarEvent>>;
  upsertTaskRef(
    body: IUpsertTaskRefPayload
  ): Promise<ICalendarActionResult<ICalendarEvent>>;
  updateMeeting(
    id: string,
    body: Partial<ICreateMeetingPayload>
  ): Promise<ICalendarActionResult<ICalendarEvent>>;
  deleteMeeting(id: string): Promise<ICalendarActionResult>;
  createMark(
    body: ICreateMarkPayload
  ): Promise<ICalendarActionResult<ICalendarEvent>>;
  updateMark(
    id: string,
    body: Partial<ICreateMarkPayload>
  ): Promise<ICalendarActionResult<ICalendarEvent>>;
  deleteMark(id: string): Promise<ICalendarActionResult>;
  loadComments(
    eventId: string
  ): Promise<ICalendarActionResult<ICalendarComment[]>>;
  createComment(
    eventId: string,
    body: ICreateCalendarCommentPayload
  ): Promise<ICalendarActionResult<ICalendarComment>>;
  loadHistory(
    eventId: string
  ): Promise<ICalendarActionResult<ICalendarHistoryItem[]>>;
  applyEvent(event: ICalendarEvent): void;
  applyEventForCurrentUser(event: ICalendarEvent): void;
  applyComment(eventId: string, comment: ICalendarComment): void;
  removeEvent(id: string): void;
  $reset(): void;
}
