import type { TPermissionPolicy } from '@/stores/interfaces/permissions/interface';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { guardPermissionRequest } from '@/utils/permissions/permission-request-guard';

/**
 * Обёртка над fetch для Board API.
 * - credentials: 'include' — отправляет httpOnly cookie access_token
 * - Базовый URL задаётся через VITE_BOARD_SERVICE_URL
 * - В local dev после 401 может авторизоваться в dev ERP и повторить запрос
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

/** Сопоставляет HTTP-метод Board API с действием раздела проектов. */
const getBoardRequestPermission = (method?: string): TPermissionPolicy => {
  // Все архивирующие операции Board API используют DELETE.
  if (method === 'DELETE') return PROJECTS_PERMISSIONS.archive;
  // Создание проектов и вложенных сущностей выполняется через POST.
  if (method === 'POST') return PROJECTS_PERMISSIONS.create;
  // PUT и PATCH изменяют существующие сущности и их порядок.
  if (method === 'PUT' || method === 'PATCH') {
    return PROJECTS_PERMISSIONS.update;
  }
  // Запрос без метода и явный GET являются чтением раздела.
  return PROJECTS_PERMISSIONS.view;
};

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
  const { body, headers, ...rest } = options;

  // Запрещённый запрос не должен достигать внешнего Board API.
  const deniedResult = guardPermissionRequest<T>(
    getBoardRequestPermission(options.method)
  );
  if (deniedResult) return deniedResult;

  let res: Response;
  try {
    res = await fetch(`${BOARD_BASE}${path}`, {
      credentials: 'include',
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      ...rest
    });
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

  if (res.status === 401 && retryAfterDevLogin && (await loginToDevErp())) {
    return boardApiFetch<T>(path, options, false);
  }

  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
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
