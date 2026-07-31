const CALENDAR_EVENT_QUERY_PARAM = 'calendarEvent';

/** Формирует ссылку, открывающую конкретное событие календаря. */
export function createCalendarEventLink(
  eventId: string,
  currentUrl = window.location.href
): string {
  const url = new URL(currentUrl);
  url.searchParams.delete('token');
  url.searchParams.set(CALENDAR_EVENT_QUERY_PARAM, eventId);
  return url.toString();
}

/** Возвращает идентификатор события из параметров текущей страницы. */
export function getCalendarEventId(
  search = window.location.search
): string | null {
  const eventId = new URLSearchParams(search)
    .get(CALENDAR_EVENT_QUERY_PARAM)
    ?.trim();
  return eventId || null;
}

/** Удаляет идентификатор события из URL без перезагрузки страницы. */
export function clearCalendarEventId(): void {
  const url = new URL(window.location.href);
  if (!url.searchParams.has(CALENDAR_EVENT_QUERY_PARAM)) return;

  url.searchParams.delete(CALENDAR_EVENT_QUERY_PARAM);
  window.history.replaceState(window.history.state, '', url.toString());
}
