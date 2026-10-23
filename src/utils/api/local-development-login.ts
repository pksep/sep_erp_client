import { Reqi } from '@pksep/reqi';

/** Автовход возможен только в явно включённой локальной сборке для разработки. */
export function isLocalDevelopmentLoginEnabled(): boolean {
  return (
    import.meta.env.DEV &&
    import.meta.env.VITE_BOARD_LOCAL_AUTO_LOGIN === 'true' &&
    ['127.0.0.1', 'localhost', '[::1]'].includes(window.location.hostname)
  );
}

/** Использует обычный ответ ERP с проверкой пароля и установкой сессионных cookies. */
export async function requestLocalDevelopmentLogin(): Promise<
  Record<string, unknown>
> {
  if (!isLocalDevelopmentLoginEnabled())
    throw new Error('Локальный автовход выключен');

  return new Reqi('/__local-development', { credentials: 'include' }).post(
    '/session',
    {},
    { parsed: true }
  );
}
