/**
 * Обёртка над fetch для Board API.
 * - credentials: 'include' — отправляет httpOnly cookie access_token
 * - В local dev после 401 может авторизоваться в dev ERP и повторить запрос
 * - После неуспешной повторной авторизации выполняет redirect на логин
 */

const BOARD_BASE = (
  import.meta.env.VITE_BOARD_SERVICE_URL ||
  'https://dev.pksep.ru/board-api'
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

  if (res.status === 401) {
    if (retryAfterDevLogin && (await loginToDevErp())) {
      return boardApiFetch<T>(path, options, false);
    }

    const { useAuthStore } = await import('@/stores/auth');
    const authStore = useAuthStore();
    authStore.unAuth();
    window.location.replace('/');
    return { ok: false, status: 401, data: null as T };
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
