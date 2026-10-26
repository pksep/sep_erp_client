import { expect, spyOn, test } from 'bun:test';
import { logs } from '@opentelemetry/api-logs';
import { Reqi } from '@pksep/reqi';
import type { LoggerProvider } from '@opentelemetry/sdk-logs';
import { ServerApiFailureRate } from '../src/utils/api/server-api-failure-rate';
import { installServerApiResponseTiming } from '../src/utils/api/server-api-response-timing';

test('counts selected requests once and reports HTTP 500 only as error', async (): Promise<void> => {
  const previousTelemetryEnabled = process.env.VITE_OTEL_LOGS_ENABLED;
  const previousServerPath = process.env.VITE_PATH_TO_SERVER;
  const originalFetch = globalThis.fetch;
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const recorded: boolean[] = [];
  const sentEvents: Array<{ name: string; level: string; status?: number }> =
    [];
  const recordSpy = spyOn(
    ServerApiFailureRate.prototype,
    'record'
  ).mockImplementation((failed: boolean): void => {
    recorded.push(failed);
  });
  const networkError = new TypeError('network failed');
  const abortError = new DOMException('aborted', 'AbortError');

  try {
    process.env.VITE_OTEL_LOGS_ENABLED = 'true';
    process.env.VITE_PATH_TO_SERVER = 'https://erp.example';

    const { isTelemetryEnabled } = await import('../src/telemetry/otel-logs');
    const { recordHttpFetchFailure, recordHttpResponse, trackedServiceFetch } =
      await import('../src/utils/api/http-request-telemetry');

    expect(isTelemetryEnabled).toBe(true);

    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: globalThis
    });
    globalThis.fetch = async (input, init): Promise<Response> => {
      const url = String(input instanceof Request ? input.url : input);

      if (url.endsWith('/api/telemetry/events')) {
        const batch = JSON.parse(String(init?.body)) as {
          events: Array<{ name: string; level: string; status?: number }>;
        };

        sentEvents.push(...batch.events);

        return new Response(null, { status: 200 });
      }

      if (url.endsWith('/network-error')) throw networkError;
      if (url.endsWith('/abort')) throw abortError;
      if (url.endsWith('/notifications'))
        return new Response(null, { status: 404 });
      if (url.endsWith('/board')) return new Response(null, { status: 500 });

      return new Response(null, { status: 200 });
    };

    const erpApi = new Reqi('https://erp.example/api');
    const notificationApi = new Reqi('https://notify.example/api');

    installServerApiResponseTiming(
      erpApi,
      (request, response, duration): void => {
        recordHttpResponse('/api/orders', request.method, response, duration);
      },
      recordHttpFetchFailure
    );
    installServerApiResponseTiming(
      notificationApi,
      (request, response, duration): void => {
        recordHttpResponse(
          '/notification-api',
          request.method,
          response,
          duration
        );
      },
      recordHttpFetchFailure
    );

    expect((await erpApi.get('/orders')).status).toBe(200);
    await expect(notificationApi.get('/notifications')).rejects.toHaveProperty(
      'status',
      404
    );
    expect(
      (await trackedServiceFetch('/board-api', 'https://board.example/board'))
        .status
    ).toBe(500);
    expect((await fetch('https://unrelated.example/health')).status).toBe(200);
    await expect(
      trackedServiceFetch(
        '/calendar-api',
        'https://calendar.example/network-error'
      )
    ).rejects.toBe(networkError);
    await expect(
      trackedServiceFetch('/chat-api', 'https://chat.example/abort')
    ).rejects.toBe(abortError);

    await (logs.getLoggerProvider() as LoggerProvider).forceFlush();

    expect(recorded).toEqual([false, true, true, true]);
    expect(
      sentEvents
        .filter(event => event.status === 500)
        .map(event => [event.name, event.level])
    ).toEqual([['http.client.error', 'error']]);
    expect(
      sentEvents
        .filter(event => event.status === 404)
        .map(event => [event.name, event.level])
    ).toEqual([['http.client.error', 'error']]);
    expect(
      sentEvents
        .filter(event => event.status === 200)
        .map(event => [event.name, event.level])
    ).toEqual([['http.client.response', 'info']]);
  } finally {
    if (previousTelemetryEnabled === undefined)
      delete process.env.VITE_OTEL_LOGS_ENABLED;
    else process.env.VITE_OTEL_LOGS_ENABLED = previousTelemetryEnabled;

    if (previousServerPath === undefined)
      delete process.env.VITE_PATH_TO_SERVER;
    else process.env.VITE_PATH_TO_SERVER = previousServerPath;

    recordSpy.mockRestore();
    globalThis.fetch = originalFetch;

    if (originalWindow)
      Object.defineProperty(globalThis, 'window', originalWindow);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});
