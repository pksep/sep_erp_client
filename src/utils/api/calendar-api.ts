import { startPageRequest } from '@/extensions/loader/use-page-loader';
import type { TPermissionPolicy } from '@/stores/interfaces/permissions/interface';
import { CALENDAR_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { guardPermissionRequest } from '@/utils/permissions/permission-request-guard';
import { trackedServiceFetch } from '@/utils/api/http-request-telemetry';
import { IS_CALENDAR_SERVICE_ENABLED } from '@/utils/development-services';

const CALENDAR_BASE = '/calendar-api';

interface CalendarApiOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

/** Сопоставляет Calendar API-запрос с разрешением текущего раздела. */
const getCalendarRequestPermission = (
  path: string,
  method?: string
): TPermissionPolicy => {
  // Добавление комментария меняет существующее событие, а не создаёт его.
  if (method === 'POST' && /\/events\/[^/]+\/comments(?:\?|$)/.test(path)) {
    return CALENDAR_PERMISSIONS.update;
  }
  // DELETE в календаре является архивированием события.
  if (method === 'DELETE') return CALENDAR_PERMISSIONS.archive;
  // POST создаёт встречу, отметку либо календарную ссылку задачи.
  if (method === 'POST') return CALENDAR_PERMISSIONS.create;
  // PATCH изменяет уже существующее событие.
  if (method === 'PATCH' || method === 'PUT') {
    return CALENDAR_PERMISSIONS.update;
  }
  // GET и запрос без явного метода относятся к просмотру календаря.
  return CALENDAR_PERMISSIONS.view;
};

/** Выполняет запрос календаря, если сервис включён в текущем окружении. */
async function calendarApiFetch<T = unknown>(
  path: string,
  options: CalendarApiOptions = {}
): Promise<{ ok: boolean; status: number; data: T }> {
  // Отказ не имитирует успешную запись и не затрагивает ERP-сессию.
  if (!IS_CALENDAR_SERVICE_ENABLED) {
    return { ok: false, status: 503, data: null };
  }

  const { body, headers, ...rest } = options;

  // Ролевой отказ завершается до сетевого вызова и возвращает обычный API-ответ.
  const deniedResult = guardPermissionRequest<T>(
    getCalendarRequestPermission(path, options.method)
  );
  if (deniedResult) return deniedResult;

  // Общий Loader ждёт также чтения тела и проверки начального ответа.
  const finishPageRequest = startPageRequest();

  try {
    let res: Response;
    try {
      res = await trackedServiceFetch(
        '/calendar-api',
        `${CALENDAR_BASE}${path}`,
        {
          credentials: 'include',
          headers: {
            ...(body !== undefined
              ? { 'Content-Type': 'application/json' }
              : {}),
            ...headers
          },
          ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
          ...rest
        }
      );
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
      authStore.handleUnauthorized();
      return { ok: false, status: 401, data: null as T };
    }

    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } finally {
    // Успех, отказ, отмена и исключение одинаково завершают ожидание Loader.
    finishPageRequest();
  }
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
