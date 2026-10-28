import PATH_TO_SERVER from '@/utils/path';
import { decompressJson } from '@pksep/zod-shared';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { useAuthStore } from '@/stores/auth';
import { API_ERROR_MESSAGES } from '@/utils/constants/api-error-messages';
import {
  getApiErrorMessage,
  getSafeApiErrorMessage
} from '@/utils/api/api-error-message';

let isInstalled = false;

/** Сетевая ошибка с безопасным message и исходной причиной для диагностики. */
export class ApiFetchError extends TypeError {
  constructor(message: string, cause: unknown) {
    super(message, { cause });
  }
}

/** Проверяет принадлежность запроса ERP API, не меняя транспорт соседних сервисов. */
const isErpApiRequest = (input: RequestInfo | URL): boolean => {
  // Сравниваем origin и границу пути, чтобы /api-other не попал в обработчик.
  const path = input instanceof Request ? input.url : String(input);
  const url = new URL(path, window.location.href);
  const apiUrl = new URL(`${PATH_TO_SERVER}api`, window.location.href);

  return (
    url.origin === apiUrl.origin &&
    (url.pathname === apiUrl.pathname ||
      url.pathname.startsWith(`${apiUrl.pathname}/`))
  );
};

/** Заменяет тело HTTP-ошибки, сохраняя статус и безопасные данные отказа в доступе. */
export const normalizeApiErrorResponse = async (
  response: Response,
  method: string,
  requestUrl?: string
): Promise<Response> => {
  // Успешные ответы, файлы и потоки остаются исходными объектами Response.
  if (response.ok || response.status === 0) return response;

  let body: unknown;

  try {
    // Старый API использует lz-string; исходный поток не потребляется.
    const text = await response.clone().text();
    body = JSON.parse(
      response.headers.get('Content-Encoding') === 'lz-string'
        ? decompressJson(text)
        : text
    );
  } catch {
    // HTML прокси, пустые и повреждённые ответы используют типовую фразу.
    body = undefined;
  }

  const metadata = body && typeof body === 'object' ? body : {};
  const headers = new Headers(response.headers);
  // Ошибка проверки пароля возникает до создания сеанса и не означает его истечение.
  const isLoginFailure =
    response.status === 401 &&
    method.toUpperCase() === 'POST' &&
    requestUrl !== undefined &&
    new URL(requestUrl, window.location.href).pathname.replace(/\/$/, '') ===
      new URL(`${PATH_TO_SERVER}api/auth/login`, window.location.href).pathname;

  // Новое тело — обычный JSON, поэтому исходные длина и сжатие уже неверны.
  headers.delete('Content-Encoding');
  headers.delete('Content-Length');
  headers.set('Content-Type', 'application/json; charset=utf-8');

  return new Response(
    JSON.stringify({
      statusCode: response.status,
      message: isLoginFailure
        ? API_ERROR_MESSAGES.INVALID_CREDENTIALS
        : getSafeApiErrorMessage(response.status, method, body),
      ...('code' in metadata && typeof metadata.code === 'string'
        ? { code: metadata.code }
        : {}),
      ...('reqId' in metadata && typeof metadata.reqId === 'string'
        ? { reqId: metadata.reqId }
        : {}),
      ...(response.status === 403 &&
      'requiredPermissions' in metadata &&
      Array.isArray(metadata.requiredPermissions)
        ? { requiredPermissions: metadata.requiredPermissions }
        : {}),
      ...(response.status === 403 &&
      'requirementMode' in metadata &&
      typeof metadata.requirementMode === 'string'
        ? { requirementMode: metadata.requirementMode }
        : {})
    }),
    { status: response.status, headers }
  );
};

/** Устанавливает единый перехват для Reqi и старых fetch-запросов ERP. */
export const installApiErrorInterceptor = (): void => {
  if (isInstalled) return;

  const originalFetch = window.fetch.bind(window) as typeof window.fetch;

  window.fetch = async (input, options): Promise<Response> => {
    // Оставляем независимые сервисы и загрузку ресурсов в прежнем сценарии.
    if (!isErpApiRequest(input)) return originalFetch(input, options);

    const authStore = useAuthStore();
    const sessionRevision = authStore.getAuth
      ? authStore._sessionRevision
      : null;

    /** Поздний ответ завершённой сессии является отменой, а не сетевым сбоем. */
    const assertCurrentSession = (): void => {
      if (
        sessionRevision !== null &&
        sessionRevision !== authStore._sessionRevision
      ) {
        throw new DOMException('Сеанс запроса завершён', 'AbortError');
      }
    };

    const method = (
      options?.method || (input instanceof Request ? input.method : 'GET')
    ).toUpperCase();
    let response: Response;

    try {
      response = await originalFetch(input, options);
    } catch (error) {
      // Старый запрос не оставляет уведомление после добровольного выхода.
      assertCurrentSession();
      // Пользовательская отмена не превращается в ошибку или повторную отправку.
      if (isAbortError(error)) throw error;

      throw new ApiFetchError(getApiErrorMessage(0, method), error);
    }

    assertCurrentSession();
    const normalizedResponse = await normalizeApiErrorResponse(
      response,
      method,
      input instanceof Request ? input.url : String(input)
    );
    // Разбор тела ошибки также может закончиться уже после выхода.
    assertCurrentSession();

    return normalizedResponse;
  };

  isInstalled = true;
};
