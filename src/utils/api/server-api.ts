import PATH_TO_SERVER from '@/utils/path';
import { startPageRequest } from '@/extensions/loader/use-page-loader';
import {
  isClientError,
  isForbiddenError,
  isHttpError,
  isServerError,
  isUnauthorizedError,
  Reqi
} from '@pksep/reqi';
import { notifyForbiddenResponse } from '@/utils/api/forbidden-interceptor';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { rememberTelemetryRequestContext } from '@/telemetry/error-diagnostics';
import {
  isTelemetryEnabled,
  telemetryError,
  toApiRouteTemplate
} from '@/telemetry/otel-logs';
import { installServerApiResponseTiming } from '@/utils/api/server-api-response-timing';
import {
  recordHttpFetchFailure,
  recordHttpResponse
} from '@/utils/api/http-request-telemetry';
import type {
  ParsedServerApiRequestOptions,
  ParsedServerApiResponse,
  ServerApiRequestOptions
} from '@/utils/api/interface/server-api.interface';

/** Записывает ошибки всех запросов Reqi, сохраняя его публичные методы и ответы. */
class LoggedServerApi extends Reqi {
  /** Отправляет запрос с разбором ответа, как в Reqi. */
  sendRequest<T = unknown>(
    url: string,
    options: ParsedServerApiRequestOptions
  ): Promise<ParsedServerApiResponse<T>>;

  /** Отправляет запрос и возвращает исходный Response, как в Reqi. */
  sendRequest(url: string, options: ServerApiRequestOptions): Promise<Response>;

  /** Записывает ошибку запроса с безопасными атрибутами. */
  async sendRequest<T = unknown>(
    url: string,
    options: ServerApiRequestOptions
  ): Promise<ParsedServerApiResponse<T> | Response> {
    // Все методы Reqi проходят через sendRequest; идентификатор связывает лог с сервером.
    const method = options.request?.method?.toUpperCase() || 'GET';
    const startedAt = performance.now();
    let requestId: string | undefined;
    let requestOptions = options;

    if (isTelemetryEnabled && options.request) {
      // Добавляем безопасный request ID лишь тогда, когда вызывающий код его не задал.
      const headers = new Headers(options.request.headers);
      const existingId = headers.get('x-request-id');

      if (!existingId) {
        // На небезопасном origin randomUUID может отсутствовать: запрос всё равно выполняется.
        requestId = globalThis.crypto?.randomUUID?.();

        if (requestId) {
          headers.set('x-request-id', requestId);
          requestOptions = {
            ...options,
            request: { ...options.request, headers }
          };
        }
      } else if (/^[a-zA-Z0-9_.:-]{1,128}$/.test(existingId)) {
        requestId = existingId;
      }
    }

    // Учитываем весь разбор ответа Reqi, а не только получение HTTP-заголовков.
    const finishPageRequest = startPageRequest();

    try {
      // Используем соответствующую перегрузку Reqi без преобразования результата.
      const result =
        requestOptions.parsed && requestOptions.request
          ? await super.sendRequest<T>(url, {
              request: requestOptions.request,
              parsed: true
            })
          : await super.sendRequest(url, requestOptions);

      return result;
    } catch (error) {
      // HTTP-статусы уже записаны при получении ответа; сетевые и прочие сбои остаются здесь.
      const hasLoggedHttpStatus = isClientError(error) || isServerError(error);

      // Reqi сохраняет только message/status: связываем будущий rejection с запросом.
      rememberTelemetryRequestContext(error, {
        'http.request.method': method,
        ...(isHttpError(error)
          ? { 'http.response.status_code': error.status }
          : {}),
        ...(requestId ? { 'http.request_id': requestId } : {})
      });

      if (!isAbortError(error) && !hasLoggedHttpStatus) {
        telemetryError('http.client.error', error, {
          'http.request.method': method,
          'http.route': toApiRouteTemplate(url),
          ...(isHttpError(error)
            ? { 'http.response.status_code': error.status }
            : {}),
          ...(requestId ? { 'http.request_id': requestId } : {}),
          duration_ms: Math.max(0, Math.round(performance.now() - startedAt))
        });
      }

      throw error;
    } finally {
      // Ошибки и отмена запроса также завершают загрузку страницы.
      finishPageRequest();
    }
  }
}

const serverApi = new LoggedServerApi(PATH_TO_SERVER + 'api', {
  credentials: 'include'
});

if (isTelemetryEnabled) {
  // Измеряем только запросы этого экземпляра Reqi, включая HTTP-ошибки.
  installServerApiResponseTiming(
    serverApi,
    (request, response, duration) => {
      const apiPath = new URL(request.url).pathname.replace(
        /^\/api(?=\/|$)/,
        ''
      );
      recordHttpResponse(
        toApiRouteTemplate(apiPath),
        request.method,
        response,
        duration,
        request.headers.get('x-request-id')
      );
    },
    error => {
      // Отменённый запрос не входит ни в числитель, ни в знаменатель.
      recordHttpFetchFailure(error);
    }
  );
}

serverApi.on('error', async error => {
  // Типизированный перехват остаётся резервом для запросов вне window.fetch.
  if (isForbiddenError(error)) {
    notifyForbiddenResponse();
  }

  if (isUnauthorizedError(error)) {
    if (window.location.pathname === '/login') {
      return;
    }
    const { useAuthStore } = await import('@/stores/auth');
    const authStore = useAuthStore();

    // Ошибка входа без сессии не вызывает переход; активную сессию завершаем один раз.
    authStore.handleUnauthorized();
  }
});

export default serverApi;
