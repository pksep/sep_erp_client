import calendarApi from '@/utils/api/calendar-api';

export type CalendarEventType = 'meeting' | 'board_task';
export type CalendarEventSource = 'calendar' | 'board' | 'chat';
export type CalendarVisibility = 'private' | 'participants' | 'company';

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

export function extractCalendarApiError(body: any, fallback: string): string {
  if (!body) return fallback;

  const msg = body.message;
  if (typeof msg === 'string') return msg;
  if (Array.isArray(msg)) return msg.join(', ');
  if (msg && typeof msg === 'object') {
    if (Array.isArray(msg.message)) return msg.message.join(', ');
    if (typeof msg.message === 'string') return msg.message;
  }

  return fallback;
}

function buildQuery(params: ICalendarEventsParams): string {
  const search = new URLSearchParams({
    from: params.from,
    to: params.to
  });

  if (params.types?.length) search.set('types', params.types.join(','));
  if (params.userIds?.length) {
    search.set('userIds', params.userIds.map(String).join(','));
  }
  if (params.projectIds?.length) {
    search.set('projectIds', params.projectIds.map(String).join(','));
  }

  return search.toString();
}

const useCalendarApi = () => {
  const fetchEvents = (params: ICalendarEventsParams) =>
    calendarApi.get<ICalendarEvent[]>(`/calendar/events?${buildQuery(params)}`);

  const fetchEvent = (id: string) =>
    calendarApi.get<ICalendarEvent>(`/calendar/events/${id}`);

  const createMeeting = (body: ICreateMeetingPayload) =>
    calendarApi.post<ICalendarEvent>('/calendar/meetings', body);

  const updateMeeting = (id: string, body: Partial<ICreateMeetingPayload>) =>
    calendarApi.patch<ICalendarEvent>(`/calendar/meetings/${id}`, body);

  const deleteMeeting = (id: string) =>
    calendarApi.delete<{ id: string }>(`/calendar/meetings/${id}`);

  const upsertTaskRef = (body: IUpsertTaskRefPayload) =>
    calendarApi.post<ICalendarEvent>('/calendar/task-refs', body);

  const fetchUsers = () => calendarApi.get<ICalendarUser[]>('/users/list');

  const fetchMyPreferences = () =>
    calendarApi.get<ICalendarPreference>('/calendar/preferences/me');

  return {
    fetchEvents,
    fetchEvent,
    createMeeting,
    updateMeeting,
    deleteMeeting,
    upsertTaskRef,
    fetchUsers,
    fetchMyPreferences
  };
};

export default useCalendarApi;
