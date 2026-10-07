import PATH_TO_SERVER from '@/utils/path';

const SERVER_UNAVAILABLE_PATH = '/500';
const RETURN_PATH_KEY = 'erp-return-after-deploy';
const API_URL = new URL(`${PATH_TO_SERVER}api/`, window.location.href);
const READY_URL = new URL('health/ready', API_URL);
const NOTIFICATIONS_PATH = new URL('notifications', API_URL).pathname;
const UNAVAILABLE_STATUSES = new Set([502, 503, 504]);
const PENDING_REQUEST_PROBE_DELAY_MS = 5000;

let isInstalled = false;
let isUnavailable = false;
let readinessProbe: Promise<boolean> | null = null;

/** Показывает, что запросы ERP API перенаправлены на экран недоступности. */
export const isServerUnavailable = (): boolean => isUnavailable;

/** Определяет запросы ERP API, исключая проверку готовности и уведомления. */
const isErpRequest = (input: RequestInfo | URL): boolean => {
  // Сторонние сервисы и health-check не должны менять состояние ERP.
  const requestUrl = input instanceof Request ? input.url : String(input);
  const url = new URL(requestUrl, window.location.href);

  return (
    url.origin === API_URL.origin &&
    url.pathname.startsWith(API_URL.pathname) &&
    url.pathname !== READY_URL.pathname &&
    // Сервис уведомлений на том же адресе не определяет доступность ERP.
    url.pathname !== NOTIFICATIONS_PATH &&
    !url.pathname.startsWith(`${NOTIFICATIONS_PATH}/`)
  );
};

/** Сохраняет текущий адрес и открывает экран ожидания сервера один раз. */
const openServerUnavailablePage = (): void => {
  // Повторные ошибки запросов не создают несколько переходов.
  if (isUnavailable || window.location.pathname === SERVER_UNAVAILABLE_PATH)
    return;

  isUnavailable = true;
  sessionStorage.setItem(
    RETURN_PATH_KEY,
    `${window.location.pathname}${window.location.search}${window.location.hash}`
  );

  // Отложенный импорт избегает цикла между роутером и API-клиентом.
  void import('@/router/index').then(({ default: router }) => {
    void router.replace({ name: 'server-unavailable' });
  });
};

/** Объединяет проверки для нескольких одновременно зависших запросов. */
const probeServerReady = (): Promise<boolean> => {
  if (!readinessProbe) {
    readinessProbe = checkServerReady().finally(() => {
      readinessProbe = null;
    });
  }

  return readinessProbe;
};

/** Перехватывает только сетевую недоступность основного ERP API. */
export const installServerAvailabilityInterceptor = (): void => {
  if (isInstalled) return;

  const originalFetch = window.fetch.bind(window) as typeof window.fetch;

  window.fetch = async (...args): Promise<Response> => {
    const erpRequest = isErpRequest(args[0]);
    let requestSettled = false;

    // Долгий запрос сам по себе не доказывает сбой: проверяем readiness отдельно.
    const probeTimer = erpRequest
      ? window.setTimeout(() => {
          void probeServerReady().then(ready => {
            if (!requestSettled && !ready) openServerUnavailablePage();
          });
        }, PENDING_REQUEST_PROBE_DELAY_MS)
      : null;

    try {
      const response = await originalFetch(...args);

      // Gateway-ошибки означают, что ERP не готов обслуживать запросы.
      if (erpRequest && UNAVAILABLE_STATUSES.has(response.status)) {
        openServerUnavailablePage();
      }

      return response;
    } catch (error) {
      // Отмена запроса пользователем не означает падение сервера.
      if (erpRequest && error instanceof TypeError) {
        openServerUnavailablePage();
      }

      throw error;
    } finally {
      requestSettled = true;

      if (probeTimer !== null) {
        clearTimeout(probeTimer);
      }
    }
  };

  isInstalled = true;
};

/** Проверяет публичный endpoint готовности без участия авторизации. */
export const checkServerReady = async (): Promise<boolean> => {
  try {
    const response = await fetch(READY_URL, {
      cache: 'no-store',
      credentials: 'include',
      signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) return false;

    // HTML от прокси не может ошибочно считаться восстановлением ERP.
    const data: unknown = await response.json();

    return (
      typeof data === 'object' &&
      data !== null &&
      'status' in data &&
      data.status === 'ok'
    );
  } catch {
    return false;
  }
};

/** Перезагружает прежний экран после восстановления сервера. */
export const restoreAfterServerReady = (): void => {
  const savedPath = sessionStorage.getItem(RETURN_PATH_KEY);
  sessionStorage.removeItem(RETURN_PATH_KEY);

  // Возврат ограничен относительным путём текущего приложения.
  const returnPath =
    savedPath?.startsWith('/') &&
    !savedPath.startsWith('//') &&
    !savedPath.startsWith(SERVER_UNAVAILABLE_PATH)
      ? savedPath
      : '/';

  window.location.replace(returnPath);
};
