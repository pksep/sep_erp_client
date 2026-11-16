import { Reqi } from '@pksep/reqi';
import { withAuthGuard } from '@/utils/api/with-auth-guard';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { isTelemetryEnabled, telemetryError } from '@/telemetry/otel-logs';
import { installServerApiResponseTiming } from '@/utils/api/server-api-response-timing';
import { getServiceTelemetryRoute } from '@/utils/api/service-telemetry-route';
import {
  recordHttpFetchFailure,
  recordHttpResponse
} from '@/utils/api/http-request-telemetry';

const NOTIFICATION_SERVICE_URL =
  import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:3001';

const notificationApi = new Reqi(NOTIFICATION_SERVICE_URL + '/api', {
  credentials: 'include'
});

notificationApi.request.use(request => {
  const user = localStorage.getItem('auth')
    ? JSON.parse(localStorage.getItem('auth'))
    : null;

  const token = user?.token || null;

  if (token) {
    request.headers.set('Authorization', `Bearer ${token}`);
  }

  return request;
});

withAuthGuard(notificationApi);

if (isTelemetryEnabled) {
  // Наблюдаем только запросы этого экземпляра Reqi, без запросов экспортёра.
  installServerApiResponseTiming(
    notificationApi,
    (request, response, duration): void => {
      recordHttpResponse(
        getServiceTelemetryRoute(
          '/notification-api',
          request.url,
          NOTIFICATION_SERVICE_URL + '/api'
        ),
        request.method,
        response,
        duration
      );
    },
    (error, request, duration): void => {
      recordHttpFetchFailure(error);

      if (!isAbortError(error)) {
        telemetryError('http.client.error', error, {
          'http.request.method': request.method,
          'http.route': getServiceTelemetryRoute(
            '/notification-api',
            request.url,
            NOTIFICATION_SERVICE_URL + '/api'
          ),
          duration_ms: Math.min(duration, 86400000)
        });
      }
    }
  );
}

export default notificationApi;
