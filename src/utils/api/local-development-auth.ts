import type {
  LocalDevelopmentAuth,
  LocalDevelopmentFetch,
  LocalDevelopmentLocation
} from './interface/local-development-auth.interface';

/** Разрешает автоматическую тестовую сессию только при явном включении на loopback HTTP. */
export function isLocalDevelopmentAutoLogin(
  enabled: string | undefined,
  location: LocalDevelopmentLocation
): boolean {
  return (
    enabled === 'true' &&
    location.protocol === 'http:' &&
    ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)
  );
}

/** Получает обычную сессию локального пользователя без пароля в браузерной сборке. */
export async function getLocalDevelopmentAuth(
  enabled: string | undefined,
  location: LocalDevelopmentLocation,
  request: LocalDevelopmentFetch = fetch
): Promise<LocalDevelopmentAuth | null> {
  if (!isLocalDevelopmentAutoLogin(enabled, location)) return null;

  const response = await request('/local-development/session', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok)
    throw new Error('Не удалось создать локальную сессию разработки');
  const data: unknown = await response.json();
  if (
    typeof data !== 'object' ||
    data === null ||
    !('id' in data) ||
    typeof data.id !== 'number' ||
    !('role' in data) ||
    typeof data.role !== 'object' ||
    data.role === null ||
    !('id' in data.role) ||
    typeof data.role.id !== 'number' ||
    !('name' in data.role) ||
    typeof data.role.name !== 'string' ||
    !('token' in data) ||
    typeof data.token !== 'string' ||
    !('login' in data) ||
    typeof data.login !== 'string' ||
    !('tabel' in data) ||
    typeof data.tabel !== 'string'
  ) {
    throw new Error('Локальное окружение вернуло некорректную сессию');
  }

  return data as LocalDevelopmentAuth;
}
