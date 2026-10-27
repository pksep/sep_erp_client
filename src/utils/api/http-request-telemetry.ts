import { SeverityNumber } from '@opentelemetry/api-logs';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import {
  isTelemetryEnabled,
  telemetryError,
  telemetryLog
} from '@/telemetry/otel-logs';
import { ServerApiFailureRate } from '@/utils/api/server-api-failure-rate';

/** Общая доля ошибок HTTP-клиентов ERP и подключённых сервисов. */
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

/** Записывает один полученный HTTP-ответ с безопасным именем сервиса или маршрута. */
export const recordHttpResponse = (
  route: string,
  method: string,
  response: Response,
  duration: number,
  requestId?: string | null
): void => {
  if (!isTelemetryEnabled) return;

  failureRate.record(response.status >= 400);

  const attributes = {
    'http.request.method': method.toUpperCase(),
    'http.route': route,
    'http.response.status_code': response.status,
    ...(requestId && /^[a-zA-Z0-9_.:-]{1,128}$/.test(requestId)
      ? { 'http.request_id': requestId }
      : {}),
    duration_ms: Math.min(Math.max(0, duration), 86400000)
  };

  if (response.status >= 400 && response.status <= 599) {
    telemetryLog(
      SeverityNumber.ERROR,
      'http.client.error',
      'Client error',
      attributes
    );

    return;
  }

  telemetryLog(
    SeverityNumber.INFO,
    'http.client.response',
    'HTTP response received',
    attributes
  );
};

/** Учитывает сетевой сбой без ответа; отмена запроса не входит в агрегат. */
export const recordHttpFetchFailure = (error: unknown): void => {
  if (isTelemetryEnabled && !isAbortError(error)) failureRate.record(true);
};

/** Измеряет прямой fetch выбранного сервиса, сохраняя его ответ и исключение. */
export const trackedServiceFetch = async (
  route: string,
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> => {
  if (!isTelemetryEnabled) return fetch(input, init);

  const method = (
    init?.method || (input instanceof Request ? input.method : 'GET')
  ).toUpperCase();
  const startedAt = performance.now();
  let response: Response;

  try {
    response = await fetch(input, init);
  } catch (error) {
    try {
      recordHttpFetchFailure(error);

      if (!isAbortError(error)) {
        telemetryError('http.client.error', error, {
          'http.request.method': method,
          'http.route': route,
          duration_ms: Math.min(
            Math.max(0, Math.round(performance.now() - startedAt)),
            86400000
          )
        });
      }
    } catch {
      // Сбой телеметрии не меняет исходную сетевую ошибку.
    }

    throw error;
  }

  try {
    recordHttpResponse(
      route,
      method,
      response,
      Math.round(performance.now() - startedAt)
    );
  } catch {
    // Сбой телеметрии не меняет ответ сервиса.
  }

  return response;
};
