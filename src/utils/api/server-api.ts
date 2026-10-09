import PATH_TO_SERVER from '@/utils/path';
import { SeverityNumber } from '@opentelemetry/api-logs';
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
import {
  isTelemetryEnabled,
  telemetryError,
  telemetryLog,
  toApiRouteTemplate
} from '@/telemetry/otel-logs';
import { installServerApiResponseTiming } from '@/utils/api/server-api-response-timing';
import { ServerApiFailureRate } from '@/utils/api/server-api-failure-rate';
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
      } else if (/^[a-f\d-]{36}$/i.test(existingId)) {
        requestId = existingId;
      }
    }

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
    }
  }
}

const serverApi = new LoggedServerApi(PATH_TO_SERVER + 'api', {
  credentials: 'include'
});

if (isTelemetryEnabled) {
  const failureRate = new ServerApiFailureRate(snapshot => {
    telemetryLog(
      SeverityNumber.INFO,
      'http.client.failure_rate',
      'HTTP request failure rate',
      {
        'http.total_requests': snapshot.totalRequests,
        'http.failed_requests': snapshot.failedRequests,
        'http.failure_rate': snapshot.failureRate,
        'http.window_ms': snapshot.windowMs
      }
    );
  });

  // Измеряем только запросы этого экземпляра Reqi, включая HTTP-ошибки.
  installServerApiResponseTiming(
    serverApi,
    (request, response, duration) => {
      failureRate.record(response.status >= 400);
      const apiPath = new URL(request.url).pathname.replace(
        /^\/api(?=\/|$)/,
        ''
      );
      const requestId = request.headers.get('x-request-id');
      const attributes = {
        'http.request.method': request.method,
        'http.route': toApiRouteTemplate(apiPath),
        'http.response.status_code': response.status,
        ...(requestId && /^[a-zA-Z0-9_.:-]{1,128}$/.test(requestId)
          ? { 'http.request_id': requestId }
          : {}),
        duration_ms: Math.min(duration, 86400000)
      };

      telemetryLog(
        SeverityNumber.INFO,
        'http.client.response',
        'HTTP response received',
        attributes
      );

      if (response.status >= 400 && response.status <= 599) {
        // Код берём из Response: Reqi может выбросить 5xx без свойства status.
        telemetryLog(
          SeverityNumber.ERROR,
          'http.client.error',
          'Client error',
          attributes
        );
      }
    },
    error => {
      // Отменённый запрос не входит ни в числитель, ни в знаменатель.
      if (!isAbortError(error)) failureRate.record(true);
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
