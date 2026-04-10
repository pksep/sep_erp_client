/**
 * Обёртка над fetch для Board API.
 * - credentials: 'include' — отправляет httpOnly cookie access_token
 * - Базовый URL через Vite proxy: /board-api → localhost:3000/api
 * - Обработка 401 → redirect на логин
 */

const BOARD_BASE = '/board-api';

interface BoardApiOptions extends Omit<RequestInit, 'body'> {
  body?: Record<string, unknown> | unknown[];
}

async function boardApiFetch<T = unknown>(
  path: string,
  options: BoardApiOptions = {}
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
