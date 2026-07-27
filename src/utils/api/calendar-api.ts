const CALENDAR_BASE = '/calendar-api';

interface CalendarApiOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

async function calendarApiFetch<T = unknown>(
  path: string,
  options: CalendarApiOptions = {}
): Promise<{ ok: boolean; status: number; data: T }> {
  const { body, headers, ...rest } = options;

  let res: Response;
  try {
    res = await fetch(`${CALENDAR_BASE}${path}`, {
      credentials: 'include',
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      ...rest
    });
  } catch {
    return {
      ok: false,
      status: 0,
      data: {
        message:
          'Произошла ошибка при выполнении запроса. Проверьте соединение с сервером календаря.'
      } as T
    };
  }

  if (res.status === 401) {
    const { useAuthStore } = await import('@/stores/auth');
    const authStore = useAuthStore();
    authStore.unAuth();
    window.location.replace('/');
    return { ok: false, status: 401, data: null as T };
  }

  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
}

export const calendarApi = {
  get: <T = unknown>(path: string) =>
    calendarApiFetch<T>(path, { method: 'GET' }),

  post: <T = unknown>(path: string, body?: unknown) =>
    calendarApiFetch<T>(path, { method: 'POST', body }),

  patch: <T = unknown>(path: string, body?: unknown) =>
    calendarApiFetch<T>(path, { method: 'PATCH', body }),

  delete: <T = unknown>(path: string) =>
    calendarApiFetch<T>(path, { method: 'DELETE' })
};

export default calendarApi;
