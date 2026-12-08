import { startPageRequest } from '@/extensions/loader/use-page-loader';
import {
  EXECUTOR_PLANNING_VIEW_POLICY,
  PROJECTS_PERMISSIONS
} from '@/utils/permissions/permission-policies';
import { guardPermissionRequest } from '@/utils/permissions/permission-request-guard';
import { getBoardRequestAction } from '@/utils/permissions/board-request-action';
import { useAuthStore } from '@/stores/auth';
import { usePermissionsStore } from '@/stores/permissions';
import PATH_TO_SERVER from '@/utils/path';
import { trackedServiceFetch } from '@/utils/api/http-request-telemetry';
import { getServiceTelemetryRoute } from '@/utils/api/service-telemetry-route';
import { IS_BOARD_SERVICE_ENABLED } from '@/utils/development-services';

/**
 * Обёртка над fetch для Board API.
 * - credentials: 'include' — отправляет httpOnly cookie access_token
 * - Базовый URL задаётся через VITE_BOARD_SERVICE_URL
 * - В local dev после 401 может авторизоваться в dev ERP и повторить запрос
 *   только при подключении клиента к удалённому ERP
 * - Ошибки авторизации доски возвращаются вызывающему коду и не сбрасывают
 *   независимую ERP-сессию пользователя
 */

const BOARD_BASE = (
  import.meta.env.VITE_BOARD_SERVICE_URL || 'https://dev.pksep.ru/board-api'
).replace(/\/+$/, '');

const DEV_AUTH_URL = '/dev-erp-api/auth/login';
let devLoginPromise: Promise<boolean> | null = null;

interface BoardApiOptions extends Omit<RequestInit, 'body'> {
  body?: Record<string, unknown> | unknown[];
}

/**
 * Создаёт dev ERP-сессию через локальный Vite proxy.
 * Учётные данные подставляются прокси из server-only env и не попадают в браузер.
 */
async function loginToDevErp(): Promise<boolean> {
  if (
    !import.meta.env.DEV ||
    import.meta.env.VITE_BOARD_DEV_AUTH_ENABLED !== 'true'
  ) {
    return false;
  }

  // Cookie не разделяются по портам: dev login заменил бы локальную ERP-сессию.
  const erpHostname = new URL(PATH_TO_SERVER, window.location.href).hostname;
  if (
    erpHostname === 'localhost' ||
    erpHostname.endsWith('.localhost') ||
    erpHostname === '[::1]' ||
    /^127\./.test(erpHostname)
  ) {
    return false;
  }

  if (!devLoginPromise) {
    devLoginPromise = fetch(DEV_AUTH_URL, {
      method: 'POST',
      credentials: 'include'
    })
      .then(response => response.ok)
      .catch(() => false)
      .finally(() => {
        devLoginPromise = null;
      });
  }

  return devLoginPromise;
}

/** Выполняет Board API-запрос и один раз повторяет его после dev ERP login. */
async function boardApiFetch<T = unknown>(
  path: string,
  options: BoardApiOptions = {},
  retryAfterDevLogin = true
): Promise<{ ok: boolean; status: number; data: T }> {
  // Отключённый dev-сервис не запускает fetch, авторизацию и повторы запросов.
  if (!IS_BOARD_SERVICE_ENABLED) {
    return { ok: false, status: 503, data: null };
  }

  const { body, headers, ...rest } = options;
  const authStore = useAuthStore();
  const sessionRevision = authStore._sessionRevision;

  // Вход и открытие страницы могут одновременно ждать права одного пользователя.
  if (authStore.getAuth) {
    const permissions = usePermissionsStore();
    if (!permissions.isLoaded) {
      await permissions.loadPermissions();
      if (sessionRevision !== authStore._sessionRevision) {
        return { ok: false, status: 0, data: null };
      }
      if (!permissions.isLoaded) {
        return {
          ok: false,
          status: 503,
          data: { message: 'Не удалось загрузить права доступа' } as T
        };
      }
    }
  }

  // Запрещённый запрос не должен достигать внешнего Board API.
  // Только два GET планирования читают межпроектную нагрузку по правам производства.
  const isExecutorPlanning =
    (!options.method || options.method === 'GET') &&
    /^\/tasks\/(by-executor|executor-workload)(?:\?|$)/.test(path);
  const deniedResult = guardPermissionRequest<T>(
    isExecutorPlanning
      ? EXECUTOR_PLANNING_VIEW_POLICY
      : PROJECTS_PERMISSIONS[getBoardRequestAction(options.method, path)]
  );
  if (deniedResult) return deniedResult;

  // Общий Loader ждёт также чтения тела и проверки начального ответа.
  const finishPageRequest = startPageRequest();

  try {
    let res: Response;
    try {
      res = await trackedServiceFetch(
        getServiceTelemetryRoute('/board-api', path),
        `${BOARD_BASE}${path}`,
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
      // Сетевая ошибка (обрыв соединения, DNS, timeout и т.п.)
      return {
        ok: false,
        status: 0,
        data: {
          message:
            'Произошла ошибка при выполнении запроса. Проверьте соединение с сервером.'
        } as T
      };
    }

    // Не повторяем запрос старого аккаунта с cookie уже нового пользователя.
    if (sessionRevision !== authStore._sessionRevision) {
      return { ok: false, status: 0, data: null };
    }

    if (res.status === 401 && retryAfterDevLogin && (await loginToDevErp())) {
      if (sessionRevision !== authStore._sessionRevision) {
        return { ok: false, status: 0, data: null };
      }
      return boardApiFetch<T>(path, options, false);
    }

    const data = await res.json().catch(() => null);
    if (sessionRevision !== authStore._sessionRevision) {
      return { ok: false, status: 0, data: null };
    }
    return { ok: res.ok, status: res.status, data };
  } finally {
    // Успех, отказ, отмена и исключение одинаково завершают ожидание Loader.
    finishPageRequest();
  }
}

export const boardApi = {
  get: <T = unknown>(path: string) => boardApiFetch<T>(path, { method: 'GET' }),

  post: <T = unknown>(
    path: string,
    body?: Record<string, unknown> | unknown[]
  ) => boardApiFetch<T>(path, { method: 'POST', body }),

  put: <T = unknown>(path: string, body?: Record<string, unknown>) =>
    boardApiFetch<T>(path, { method: 'PUT', body }),

  patch: <T = unknown>(path: string, body?: Record<string, unknown>) =>
    boardApiFetch<T>(path, { method: 'PATCH', body }),

  delete: <T = unknown>(path: string) =>
    boardApiFetch<T>(path, { method: 'DELETE' })
};

export default boardApi;
