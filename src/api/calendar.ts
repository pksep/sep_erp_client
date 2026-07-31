import calendarApi from '@/utils/api/calendar-api';
import type {
  ICalendarComment,
  ICalendarEventsParams,
  ICalendarEvent,
  ICalendarHistoryItem,
  ICalendarPreference,
  ICalendarUser,
  ICreateCalendarCommentPayload,
  ICreateMarkPayload,
  ICreateMeetingPayload,
  IUpsertTaskRefPayload
} from '@/api/interface/calendar.interface';

export type * from '@/api/interface/calendar.interface';

export function localizeCalendarError(
  message: unknown,
  fallback = 'Не удалось выполнить действие'
): string {
  const normalizedMessage = Array.isArray(message)
    ? message.filter(item => typeof item === 'string').join(', ')
    : typeof message === 'string'
      ? message
      : '';

  if (!normalizedMessage.trim()) return fallback;
  if (/[А-Яа-яЁё]/.test(normalizedMessage)) return normalizedMessage;

  const normalizedLowerCase = normalizedMessage.toLowerCase();

  if (
    normalizedLowerCase.includes('failed to fetch') ||
    normalizedLowerCase.includes('network error') ||
    normalizedLowerCase.includes('load failed')
  ) {
    return 'Не удалось подключиться к серверу';
  }

  if (
    normalizedLowerCase.includes('econnrefused') ||
    normalizedLowerCase.includes('connection refused') ||
    normalizedLowerCase.includes('failed to connect')
  ) {
    return 'Сервер временно недоступен';
  }

  if (
    normalizedLowerCase.includes('timeout') ||
    normalizedLowerCase.includes('timed out')
  ) {
    return 'Сервер не ответил вовремя';
  }

  if (
    normalizedLowerCase.includes('unauthorized') ||
    /(^|\D)401(\D|$)/.test(normalizedMessage)
  ) {
    return 'Необходимо войти в систему';
  }

  if (
    normalizedLowerCase.includes('forbidden') ||
    /(^|\D)403(\D|$)/.test(normalizedMessage)
  ) {
    return 'Недостаточно прав для выполнения действия';
  }

  if (
    normalizedLowerCase.includes('not found') ||
    /(^|\D)404(\D|$)/.test(normalizedMessage)
  ) {
    return 'Запрашиваемые данные не найдены';
  }

  if (
    normalizedLowerCase.includes('internal server error') ||
    /(^|\D)50[0234](\D|$)/.test(normalizedMessage)
  ) {
    return 'Внутренняя ошибка сервера';
  }

  return fallback;
}

export function extractCalendarApiError(body: any, fallback: string): string {
  if (!body) return fallback;

  const msg = body.message;
  if (typeof msg === 'string' || Array.isArray(msg)) {
    return localizeCalendarError(msg, fallback);
  }
  if (msg && typeof msg === 'object') {
    return localizeCalendarError(msg.message, fallback);
  }

  return fallback;
}

function buildQuery(params: ICalendarEventsParams): string {
  const search = new URLSearchParams({
    from: params.from,
    to: params.to
  });

  if (params.types?.length) search.set('types', params.types.join(','));
  if (params.markTypes?.length) {
    search.set('markTypes', params.markTypes.join(','));
  }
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

  const createMark = (body: ICreateMarkPayload) =>
    calendarApi.post<ICalendarEvent>('/calendar/marks', body);

  const updateMark = (id: string, body: Partial<ICreateMarkPayload>) =>
    calendarApi.patch<ICalendarEvent>(`/calendar/marks/${id}`, body);

  const deleteMark = (id: string) =>
    calendarApi.delete<void>(`/calendar/marks/${id}`);

  const fetchComments = (eventId: string) =>
    calendarApi.get<ICalendarComment[]>(`/calendar/events/${eventId}/comments`);

  const createComment = (
    eventId: string,
    body: ICreateCalendarCommentPayload
  ) =>
    calendarApi.post<ICalendarComment>(
      `/calendar/events/${eventId}/comments`,
      body
    );

  const fetchHistory = (eventId: string) =>
    calendarApi.get<ICalendarHistoryItem[]>(
      `/calendar/events/${eventId}/history`
    );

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
    createMark,
    updateMark,
    deleteMark,
    fetchComments,
    createComment,
    fetchHistory,
    upsertTaskRef,
    fetchUsers,
    fetchMyPreferences
  };
};

export default useCalendarApi;
