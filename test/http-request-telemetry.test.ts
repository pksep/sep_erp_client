import { expect, spyOn, test } from 'bun:test';
import { logs } from '@opentelemetry/api-logs';
import { Reqi } from '@pksep/reqi';
import type { LoggerProvider } from '@opentelemetry/sdk-logs';
import { ServerApiFailureRate } from '../src/utils/api/server-api-failure-rate';
import { installServerApiResponseTiming } from '../src/utils/api/server-api-response-timing';

test('reports HTTP failures once and preserves diagnostic event bursts', async (): Promise<void> => {
  const previousTelemetryEnabled = process.env.VITE_OTEL_LOGS_ENABLED;
  const previousServerPath = process.env.VITE_PATH_TO_SERVER;
  const previousCdnPath = process.env.VITE_PATH_TO_FILE_CDN;
  const originalFetch = globalThis.fetch;
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const originalLocation = Object.getOwnPropertyDescriptor(
    globalThis,
    'location'
  );
  const recorded: boolean[] = [];
  const sentEvents: Array<{
    name: string;
    level: string;
    message?: string;
    stack?: string;
    route?: string;
    status?: number;
    requestId?: string;
    serverDuration?: number;
    authDuration?: number;
  }> = [];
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
    // Импорт URL-конфигурации не должен требовать window.location в Node-тесте.
    process.env.VITE_PATH_TO_FILE_CDN = 'https://cdn.example';

    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: globalThis
    });
    Object.defineProperty(globalThis, 'location', {
      configurable: true,
      value: new URL('https://erp.example')
    });

    const { isTelemetryEnabled, telemetryError, installGlobalErrorTelemetry } =
      await import('../src/telemetry/otel-logs');
    const {
      recordHttpFetchFailure,
      recordHttpResponse,
      trackedServiceFetch,
      readServerTiming
    } = await import('../src/utils/api/http-request-telemetry');

    expect(isTelemetryEnabled).toBe(true);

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
      if (url.endsWith('/orders'))
        return new Response(null, {
          status: 200,
          headers: {
            'x-request-id': 'erp-request-123',
            'server-timing': 'app;dur=250.000, auth;dur=50.000'
          }
        });
      if (url.endsWith('/notifications'))
        return new Response(null, { status: 404 });
      if (url.endsWith('/board'))
        return new Response('unchanged', {
          status: 500,
          headers: {
            'x-request-id': 'board-request-123',
            'server-timing': 'app;dur=300.5, auth;dur=210.25'
          }
        });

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
    const boardResponse = await trackedServiceFetch(
      '/board-api',
      'https://board.example/board'
    );
    expect(boardResponse.status).toBe(500);
    expect(await boardResponse.text()).toBe('unchanged');
    expect(
      readServerTiming(
        new Response(null, {
          headers: {
            'server-timing': 'app;dur=-1, auth;dur=Infinity, sql;dur=12'
          }
        })
      )
    ).toEqual({});
    expect(
      readServerTiming(
        new Response(null, { headers: { 'server-timing': 'app;dur=86400001' } })
      )
    ).toEqual({});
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
      sentEvents.find(event => event.route === '/api/orders')
    ).toMatchObject({
      name: 'http.client.response',
      requestId: 'erp-request-123',
      serverDuration: 250,
      authDuration: 50
    });
    expect(sentEvents.find(event => event.status === 500)).toMatchObject({
      requestId: 'board-request-123',
      serverDuration: 300.5,
      authDuration: 210.25
    });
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
    expect(
      sentEvents.find(event => event.route === '/calendar-api')?.message
    ).toBe('network failed');

    // Один маршрут и тип ошибки не должны ограничивать серию пятью событиями.
    const burstCount = 60;

    for (let index = 0; index < burstCount; index += 1) {
      recordHttpResponse(
        '/diagnostics/http',
        'GET',
        new Response(null, { status: 200 }),
        index
      );
      recordHttpResponse(
        '/diagnostics/http',
        'GET',
        new Response(null, { status: 500 }),
        index
      );

      const error = new Error(`Diagnostic error ${index}`);
      const attributes = { 'http.route': '/diagnostics/errors' };

      telemetryError('vue.error', error, attributes);
      telemetryError('vue.error', error, attributes);
    }

    await (logs.getLoggerProvider() as LoggerProvider).forceFlush();

    for (const status of [200, 500]) {
      expect(
        sentEvents.filter(
          event =>
            event.route === '/diagnostics/http' && event.status === status
        )
      ).toHaveLength(burstCount);
    }
    expect(
      sentEvents
        .filter(event => event.route === '/diagnostics/errors')
        .map(event => event.message)
    ).toEqual(
      Array.from(
        { length: burstCount },
        (_, index) => `Diagnostic error ${index}`
      )
    );

    // Проверяем всю цепочку от исключения до JSON, отправленного exporter.
    const errorCases = [
      [new Error('Ошибка компонента'), 'Ошибка компонента'],
      ['  Promise rejected  ', 'Promise rejected'],
      [{ message: 'Socket disconnected' }, 'Socket disconnected'],
      [new Error(), 'Client error'],
      [{ message: ' \n\t ' }, 'Client error'],
      [{ message: 42 }, 'Client error'],
      [undefined, 'Client error'],
      [null, 'Client error']
    ] as const;

    for (const [index, [error]] of errorCases.entries()) {
      const attributes = { 'http.route': `/errors/${index}` };

      telemetryError('vue.error', error, attributes);

      // Повторное сообщение того же объекта исключения не создаёт второй лог.
      if (typeof error === 'object' && error !== null) {
        telemetryError('vue.error', error, attributes);
      }
    }

    // ErrorEvent может не содержать error: сохраняем доступный текст message.
    const browserWindow = new EventTarget();
    Object.defineProperty(globalThis, 'window', { value: browserWindow });
    installGlobalErrorTelemetry((): string => '/errors/browser');
    const browserError = new Event('error');
    Object.defineProperty(browserError, 'message', {
      value: 'Browser error without exception'
    });
    browserWindow.dispatchEvent(browserError);

    await (logs.getLoggerProvider() as LoggerProvider).forceFlush();

    for (const [index, [, message]] of errorCases.entries()) {
      expect(
        sentEvents.filter(event => event.route === `/errors/${index}`)
      ).toMatchObject([{ name: 'vue.error', level: 'error', message }]);
    }
    expect(
      sentEvents.find(event => event.name === 'browser.error')
    ).toMatchObject({ message: 'Browser error without exception' });

    // Проверяем содержимое события unhandledrejection до серверной очистки.
    const cause = Object.assign(new TypeError('Original promise failure'), {
      requestId: 'request-promise-123'
    });
    const rejected = new Error('Rejected operation', { cause });

    telemetryError('browser.unhandled_rejection', rejected);
    telemetryError('browser.unhandled_rejection', rejected);
    telemetryError('browser.unhandled_rejection', 'Rejected string');

    await (logs.getLoggerProvider() as LoggerProvider).forceFlush();

    const rejections = sentEvents.filter(
      event => event.name === 'browser.unhandled_rejection'
    );

    expect(rejections).toHaveLength(2);
    expect(rejections[0]).toMatchObject({
      message: 'Rejected operation\nCaused by: Original promise failure',
      requestId: 'request-promise-123',
      route: '/errors/browser'
    });
    expect(rejections[0].stack).toContain('Original promise failure');
    expect(rejections[0].stack).toContain('Caused by:');
    expect(rejections[1]).toMatchObject({ message: 'Rejected string' });
    expect(rejections[1]).not.toHaveProperty('stack');
    expect(rejections[1]).not.toHaveProperty('requestId');

    // Ответ ERP имеет приоритет при замене ID, старый сервер использует fallback.
    for (const [route, responseId, suppliedId, expectedId] of [
      ['/correlation/server', 'server-id', 'browser-id', 'server-id'],
      ['/correlation/fallback', 'invalid id', 'browser-id', 'browser-id'],
      ['/correlation/generated', 'server-id', 'invalid id', 'server-id'],
      ['/correlation/legacy', null, 'browser-id', 'browser-id']
    ]) {
      recordHttpResponse(
        route,
        'POST',
        new Response(null, {
          status: 500,
          headers: responseId ? { 'x-request-id': responseId } : {}
        }),
        800,
        suppliedId
      );

      await (logs.getLoggerProvider() as LoggerProvider).forceFlush();
      expect(sentEvents.find(event => event.route === route)).toMatchObject({
        name: 'http.client.error',
        status: 500,
        requestId: expectedId
      });
    }
  } finally {
    if (previousTelemetryEnabled === undefined)
      delete process.env.VITE_OTEL_LOGS_ENABLED;
    else process.env.VITE_OTEL_LOGS_ENABLED = previousTelemetryEnabled;

    if (previousServerPath === undefined)
      delete process.env.VITE_PATH_TO_SERVER;
    else process.env.VITE_PATH_TO_SERVER = previousServerPath;

    if (previousCdnPath === undefined) delete process.env.VITE_PATH_TO_FILE_CDN;
    else process.env.VITE_PATH_TO_FILE_CDN = previousCdnPath;

    recordSpy.mockRestore();
    globalThis.fetch = originalFetch;

    if (originalWindow)
      Object.defineProperty(globalThis, 'window', originalWindow);
    else Reflect.deleteProperty(globalThis, 'window');

    if (originalLocation)
      Object.defineProperty(globalThis, 'location', originalLocation);
    else Reflect.deleteProperty(globalThis, 'location');
  }
});
