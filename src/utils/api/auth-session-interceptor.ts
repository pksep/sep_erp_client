import { useAuthStore } from '@/stores/auth';
import PATH_TO_SERVER from '@/utils/path';

let isInstalled = false;

/** Ограничивает восстановление API, которые используют общую ERP-сессию. */
const isSessionRequest = (url: URL): boolean => {
  const bases = [
    `${PATH_TO_SERVER}api`,
    '/calendar-api',
    '/crm-api',
    import.meta.env.VITE_BOARD_SERVICE_URL || 'https://dev.pksep.ru/board-api',
    `${import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:3001'}/api`
  ];

  return bases.some(base => {
    const api = new URL(base.replace(/\/+$/, ''), window.location.href);

    return (
      url.origin === api.origin &&
      (url.pathname === api.pathname ||
        url.pathname.startsWith(`${api.pathname}/`))
    );
  });
};

/** Восстанавливает общую сессию до обработки 401 отдельными API-клиентами. */
export const installAuthSessionInterceptor = (): void => {
  if (isInstalled) return;

  const originalFetch = window.fetch.bind(window) as typeof fetch;

  window.fetch = async (input, options): Promise<Response> => {
    const url = new URL(
      input instanceof Request ? input.url : String(input),
      window.location.href
    );

    // Вход, refresh и проверка чужих токенов не запускают рекурсивный refresh.
    if (
      !isSessionRequest(url) ||
      /\/auth\/(?:login|refresh|check|logout)(?:\/|$)/.test(url.pathname)
    ) {
      return originalFetch(input, options);
    }

    const auth = useAuthStore();
    const revision = auth._sessionRevision;
    const token = auth.getAuth?.token;
    // Reqi связывает телеметрию с этим объектом Request; сохраняем его идентичность.
    const request =
      input instanceof Request && !options
        ? input
        : new Request(input instanceof Request ? input : url, options);
    // Копия сохраняет тело POST/FormData до первого чтения транспортом.
    const retry = request.clone();
    const response = await originalFetch(request);

    if (
      response.status !== 401 ||
      !auth.getAuth ||
      (request.headers.has('Authorization') &&
        request.headers.get('Authorization') !== `Bearer ${token}`)
    )
      return response;

    /** Запрещает повтор старой операции под уже другим аккаунтом. */
    const assertCurrentSession = (): void => {
      if (revision !== auth._sessionRevision || !auth.getAuth) {
        throw new DOMException('Сеанс запроса завершён', 'AbortError');
      }

      request.signal.throwIfAborted();
    };

    assertCurrentSession();

    // Поздний 401 не требует ещё одной ротации уже обновлённой пары токенов.
    // Auth store сам завершает сессию при окончательном отказе refresh.
    if (auth.getAuth.token === token) await auth.refreshAuth();

    assertCurrentSession();

    // Cookie браузер подставит сам; bearer обновляем только если он был в запросе.
    if (retry.headers.has('Authorization') && auth.getAuth.token) {
      retry.headers.set('Authorization', `Bearer ${auth.getAuth.token}`);
    }

    // Ровно один повтор: повторный 401 сервиса не превращается в цикл refresh.
    return originalFetch(retry);
  };

  isInstalled = true;
};
