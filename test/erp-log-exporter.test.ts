import { afterEach, expect, test } from 'bun:test';
import { SeverityNumber } from '@opentelemetry/api-logs';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { ExportResultCode, type ExportResult } from '@opentelemetry/core';
import type { ReadableLogRecord } from '@opentelemetry/sdk-logs';
import {
  ErpLogExporter,
  resolveErpTelemetryEndpoint,
  toClientTelemetryEvent
} from '../src/telemetry/erp-log-exporter';
import {
  hideUnstableConnectionWarning,
  isUnstableConnectionWarningVisible,
  resetUnstableConnectionWarningForTests
} from '../src/telemetry/unstable-connection-warning';

const originalFetch = globalThis.fetch;

/** Создаёт запись SDK с диагностическими атрибутами. */
const record = (
  attributes: ReadableLogRecord['attributes']
): ReadableLogRecord => ({
  hrTime: [0, 0],
  hrTimeObserved: [0, 0],
  resource: resourceFromAttributes({}),
  instrumentationScope: { name: 'sep-erp-client' },
  attributes,
  droppedAttributesCount: 0,
  severityNumber: SeverityNumber.ERROR,
  body: 'Client error'
});

/** Дожидается callback exporter после завершения сетевого запроса. */
const exportRecords = (
  exporter: ErpLogExporter,
  records: ReadableLogRecord[]
): Promise<ExportResult> =>
  new Promise(resolve => {
    exporter.export(records, resolve);
  });

afterEach((): void => {
  globalThis.fetch = originalFetch;
  resetUnstableConnectionWarningForTests();
});

test('uses the configured ERP backend instead of the frontend origin', (): void => {
  expect(resolveErpTelemetryEndpoint('http://localhost:5000/')?.href).toBe(
    'http://localhost:5000/api/telemetry/events'
  );
  expect(resolveErpTelemetryEndpoint('https://erp.example/')?.href).toBe(
    'https://erp.example/api/telemetry/events'
  );
  expect(resolveErpTelemetryEndpoint('javascript:alert(1)')).toBeUndefined();
});

test('preserves the exception type and Vue component without unrelated attributes', (): void => {
  expect(
    toClientTelemetryEvent(
      record({
        'event.name': 'vue.error',
        'exception.type': 'TypeError',
        'vue.component': 'ModalProductionTask',
        'socket.service': 'notifications',
        'request.body': 'private',
        authorization: 'private'
      })
    )
  ).toEqual({
    name: 'vue.error',
    level: 'error',
    message: 'Client error',
    exceptionType: 'TypeError',
    vueComponent: 'ModalProductionTask'
  });
});

test('preserves only an allowlisted WebSocket service on connect errors', (): void => {
  expect(
    toClientTelemetryEvent(
      record({
        'event.name': 'websocket.connect_error',
        'exception.type': 'Error',
        'socket.service': 'notifications',
        'vue.component': 'ModalProductionTask'
      })
    )
  ).toEqual({
    name: 'websocket.connect_error',
    level: 'error',
    message: 'Client error',
    exceptionType: 'Error',
    socketService: 'notifications'
  });
});

test.each([
  { 'exception.type': 'Error private text' },
  { 'vue.component': 'https://private.example/' },
  { 'socket.service': 'private arbitrary service' }
])('drops invalid diagnostic names: %j', (attributes): void => {
  expect(
    toClientTelemetryEvent(record({ 'event.name': 'vue.error', ...attributes }))
  ).toEqual({ name: 'vue.error', level: 'error', message: 'Client error' });
});

test.each([
  'vue.error',
  'browser.error',
  'browser.unhandled_rejection',
  'http.client.error',
  'websocket.connect_error'
])('exports the error message for %s', (name): void => {
  expect(
    toClientTelemetryEvent({
      ...record({ 'event.name': name }),
      body: '  Не удалось установить соединение  '
    })
  ).toMatchObject({ name, message: 'Не удалось установить соединение' });
});

test.each([undefined, null, '', ' \n\t ', 42, { message: 'nested' }])(
  'uses Client error when the log body has no text: %j',
  (body): void => {
    expect(
      toClientTelemetryEvent({
        ...record({ 'event.name': 'vue.error' }),
        body
      })
    ).toHaveProperty('message', 'Client error');
  }
);

test('bounds error messages without allowing arbitrary text in other events', (): void => {
  expect(
    toClientTelemetryEvent({
      ...record({ 'event.name': 'vue.error' }),
      body: 'я'.repeat(3000)
    })
  ).toHaveProperty('message', 'я'.repeat(2048));
  expect(
    toClientTelemetryEvent({
      ...record({ 'event.name': 'app.started' }),
      body: 'arbitrary text'
    })
  ).not.toHaveProperty('message');
});

test('sends a bounded rejection stack with its existing requestId', async (): Promise<void> => {
  const requests: Request[] = [];

  globalThis.fetch = async (input, init): Promise<Response> => {
    requests.push(new Request(input, init));

    return new Response(null, { status: 200 });
  };

  await exportRecords(
    new ErpLogExporter('https://erp.example/api/telemetry/events'),
    [
      {
        ...record({
          'event.name': 'browser.unhandled_rejection',
          'app.route': '/production/:id',
          'exception.stacktrace': 's'.repeat(10000),
          'http.request_id': 'request-rejected',
          'request.body': 'private',
          'exception.cause': 'private'
        }),
        body: 'Rejected operation\nCaused by: Failed to fetch'
      }
    ]
  );

  expect(await requests[0].json()).toEqual({
    events: [
      {
        name: 'browser.unhandled_rejection',
        level: 'error',
        message: 'Rejected operation\nCaused by: Failed to fetch',
        stack: 's'.repeat(8192),
        requestId: 'request-rejected',
        route: '/production/:id'
      }
    ]
  });
});

test('sends only allowed fields to ERP with session credentials', async (): Promise<void> => {
  const requests: Request[] = [];
  let credentials: RequestCredentials | undefined;

  globalThis.fetch = async (input, init): Promise<Response> => {
    requests.push(new Request(input, init));
    credentials = init?.credentials;

    return new Response(null, { status: 200 });
  };

  const exporter = new ErpLogExporter(
    'https://erp.example/api/telemetry/events'
  );

  const result = await exportRecords(exporter, [
    record({
      'event.name': 'http.client.error',
      'http.route': '/api/orders/:segment',
      'http.request.method': 'GET',
      'http.response.status_code': 500,
      duration_ms: 42,
      'http.server.duration_ms': 30.5,
      'http.auth.duration_ms': 12.25,
      'http.request_id': 'request-123',
      authorization: 'Bearer secret',
      'request.body': 'personal data'
    })
  ]);

  expect(result.code).toBe(ExportResultCode.SUCCESS);
  expect(requests).toHaveLength(1);
  expect(requests[0].url).toBe('https://erp.example/api/telemetry/events');
  expect(requests[0].method).toBe('POST');
  expect(credentials).toBe('include');
  expect(requests[0].headers.get('Content-Type')).toBe('application/json');
  expect(await requests[0].json()).toEqual({
    events: [
      {
        name: 'http.client.error',
        level: 'error',
        message: 'Client error',
        route: '/api/orders/:segment',
        method: 'GET',
        status: 500,
        duration: 42,
        serverDuration: 30.5,
        authDuration: 12.25,
        requestId: 'request-123'
      }
    ]
  });
});

test.each([-1, NaN, Infinity, 86400001, '20'])(
  'drops invalid server intervals: %s',
  (value): void => {
    const event = toClientTelemetryEvent(
      record({
        'event.name': 'http.client.response',
        'http.server.duration_ms': value,
        'http.auth.duration_ms': value
      })
    );

    expect(event).not.toHaveProperty('serverDuration');
    expect(event).not.toHaveProperty('authDuration');
  }
);

test('adds browser context to an exported event', async (): Promise<void> => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const previousNavigator = Object.getOwnPropertyDescriptor(
    globalThis,
    'navigator'
  );
  let payload: { events: Array<Record<string, unknown>> } | undefined;

  try {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: { screen: { width: 1440, height: 900 } }
    });
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
        userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Firefox/128.0',
        onLine: false
      }
    });
    globalThis.fetch = async (_input, init): Promise<Response> => {
      payload = JSON.parse(String(init?.body));

      return new Response(null, { status: 200 });
    };

    await exportRecords(new ErpLogExporter('/api/telemetry/events'), [
      {
        ...record({ 'event.name': 'app.started' }),
        severityNumber: SeverityNumber.INFO,
        body: 'Application started'
      }
    ]);

    expect(payload?.events[0]).toMatchObject({
      name: 'app.started',
      screenWidth: 1440,
      screenHeight: 900,
      browser: 'Firefox',
      browserVersion: 128,
      os: 'Linux',
      online: false
    });
  } finally {
    if (previousWindow)
      Object.defineProperty(globalThis, 'window', previousWindow);
    else Reflect.deleteProperty(globalThis, 'window');
    if (previousNavigator)
      Object.defineProperty(globalThis, 'navigator', previousNavigator);
    else Reflect.deleteProperty(globalThis, 'navigator');
  }
});

test('exports bootstrap failure as fatal without exception details', async (): Promise<void> => {
  let payload: unknown;

  globalThis.fetch = async (_input, init): Promise<Response> => {
    payload = JSON.parse(String(init?.body));

    return new Response(null, { status: 200 });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');

  await exportRecords(exporter, [
    {
      ...record({
        'event.name': 'app.bootstrap_failed',
        'app.route': '/unknown',
        'exception.stacktrace': 'secret stack',
        'request.body': 'personal data'
      }),
      severityNumber: SeverityNumber.FATAL,
      body: 'Application bootstrap failed'
    }
  ]);

  expect(payload).toEqual({
    events: [
      {
        name: 'app.bootstrap_failed',
        level: 'fatal',
        message: 'Application bootstrap failed',
        route: '/unknown'
      }
    ]
  });
});

test('exports HTTP response duration in milliseconds', async (): Promise<void> => {
  let payload: unknown;

  globalThis.fetch = async (_input, init): Promise<Response> => {
    payload = JSON.parse(String(init?.body));

    return new Response(null, { status: 200 });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');

  await exportRecords(exporter, [
    {
      ...record({
        'event.name': 'http.client.response',
        'http.route': '/api/orders/:segment',
        'http.request.method': 'GET',
        'http.response.status_code': 200,
        duration_ms: 123,
        'http.request_id': 'request-123'
      }),
      severityNumber: SeverityNumber.INFO,
      body: 'HTTP response received'
    }
  ]);

  expect(payload).toEqual({
    events: [
      {
        name: 'http.client.response',
        level: 'info',
        message: 'HTTP response received',
        route: '/api/orders/:segment',
        method: 'GET',
        status: 200,
        duration: 123,
        requestId: 'request-123'
      }
    ]
  });
});

test('exports exact 4xx and 5xx statuses in error events', async (): Promise<void> => {
  let payload: unknown;

  globalThis.fetch = async (_input, init): Promise<Response> => {
    payload = JSON.parse(String(init?.body));

    return new Response(null, { status: 200 });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');

  await exportRecords(
    exporter,
    [404, 503].map(status => ({
      ...record({
        'event.name': 'http.client.error',
        'http.route': '/api/orders/:segment',
        'http.request.method': 'GET',
        'http.response.status_code': status,
        'request.body': 'private'
      }),
      severityNumber: SeverityNumber.ERROR,
      body: 'Client error'
    }))
  );

  expect(payload).toEqual({
    events: [404, 503].map(status => ({
      name: 'http.client.error',
      level: 'error',
      message: 'Client error',
      route: '/api/orders/:segment',
      method: 'GET',
      status
    }))
  });
});

test('exports structured failure rate without private attributes', async (): Promise<void> => {
  let payload: unknown;

  globalThis.fetch = async (_input, init): Promise<Response> => {
    payload = JSON.parse(String(init?.body));

    return new Response(null, { status: 200 });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');

  await exportRecords(exporter, [
    {
      ...record({
        'event.name': 'http.client.failure_rate',
        'http.total_requests': 4,
        'http.failed_requests': 1,
        'http.failure_rate': 0.25,
        'http.window_ms': 60000,
        'request.body': 'personal data'
      }),
      severityNumber: SeverityNumber.INFO,
      body: 'HTTP request failure rate'
    }
  ]);

  expect(payload).toEqual({
    events: [
      {
        name: 'http.client.failure_rate',
        level: 'info',
        message: 'HTTP request failure rate',
        totalRequests: 4,
        failedRequests: 1,
        failureRate: 0.25,
        windowMs: 60000
      }
    ]
  });
});

test('exports coordinates only for a granted geolocation assessment', (): void => {
  const assessment = {
    'event.name': 'client.vpn_assessment',
    'geo.time_zone': 'Europe/Moscow',
    'geo.latitude': 55.75,
    'geo.longitude': 37.62
  };

  expect(
    toClientTelemetryEvent(record({ ...assessment, 'geo.status': 'granted' }))
  ).toMatchObject({
    geoStatus: 'granted',
    geoTimeZone: 'Europe/Moscow',
    latitude: 55.75,
    longitude: 37.62
  });
  expect(
    toClientTelemetryEvent(record({ ...assessment, 'geo.status': 'denied' }))
  ).not.toHaveProperty('latitude');
  expect(
    toClientTelemetryEvent(record({ ...assessment, 'geo.status': 'denied' }))
  ).not.toHaveProperty('longitude');
});

test('omits the legacy VPN flag from geolocation telemetry', (): void => {
  const event = toClientTelemetryEvent(
    record({
      'event.name': 'client.vpn_assessment',
      'geo.status': 'granted',
      'vpn.used': true
    })
  );

  expect(event).toMatchObject({ geoStatus: 'granted' });
  expect(event).not.toHaveProperty('vpnUsed');
});

test('rejects unrelated loggers, event names and URL values', (): void => {
  expect(
    toClientTelemetryEvent({
      ...record({ 'event.name': 'http.client.error' }),
      instrumentationScope: { name: 'other-sdk' }
    })
  ).toBeUndefined();
  expect(
    toClientTelemetryEvent(record({ 'event.name': 'customer.12345' }))
  ).toBeUndefined();
  expect(
    toClientTelemetryEvent(
      record({
        'event.name': 'http.client.error',
        'http.route': '/api/orders/123?token=secret'
      })
    )
  ).not.toHaveProperty('route');
});

test('splits batches by count and UTF-8 size', async (): Promise<void> => {
  const bodies: string[] = [];

  globalThis.fetch = async (_input, init): Promise<Response> => {
    bodies.push(String(init?.body));

    return new Response(null, { status: 200 });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');
  const longRoute = `/${'a'.repeat(2007)}`;

  await exportRecords(
    exporter,
    Array.from({ length: 51 }, () =>
      record({
        'event.name': 'http.client.error',
        'app.route': longRoute
      })
    )
  );

  expect(bodies.length).toBeGreaterThan(1);
  expect(
    bodies.every(body => new TextEncoder().encode(body).byteLength <= 65536)
  ).toBe(true);
  expect(bodies.every(body => JSON.parse(body).events.length <= 50)).toBe(true);
  expect(
    bodies.reduce((sum, body) => sum + JSON.parse(body).events.length, 0)
  ).toBe(51);
});

test('honors Retry-After and resumes after a new session', async (): Promise<void> => {
  let calls = 0;

  globalThis.fetch = async (): Promise<Response> => {
    calls += 1;

    if (calls === 1) {
      return new Response(null, {
        status: 429,
        headers: { 'Retry-After': '120' }
      });
    }

    if (calls === 2) return new Response(null, { status: 401 });

    return new Response(null, { status: 200 });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');
  const records = [record({ 'event.name': 'http.client.error' })];

  await exportRecords(exporter, records);
  await exportRecords(exporter, records);
  expect(calls).toBe(1);
  await exporter.shutdown();

  // Для отдельной сессии проверяем прекращение и возобновление после 401.
  const nextExporter = new ErpLogExporter('/api/telemetry/events');

  await exportRecords(nextExporter, records);
  await exportRecords(nextExporter, records);
  expect(calls).toBe(2);

  nextExporter.resumeAfterLogin();
  await exportRecords(nextExporter, records);
  expect(calls).toBe(3);
});

test('shows the warning once when telemetry returns notRussia=true', async (): Promise<void> => {
  const exporter = new ErpLogExporter('/api/telemetry/events');
  const records = [record({ 'event.name': 'http.client.error' })];
  let result: unknown = { events: [{ notRussia: false }] };

  globalThis.fetch = async (): Promise<Response> =>
    new Response(JSON.stringify(result), { status: 200 });

  await exportRecords(exporter, records);
  expect(isUnstableConnectionWarningVisible.value).toBe(false);

  result = { events: [{ notRussia: null }] };
  await exportRecords(exporter, records);
  expect(isUnstableConnectionWarningVisible.value).toBe(false);

  result = { events: [{ notRussia: 'true' }] };
  await exportRecords(exporter, records);
  expect(isUnstableConnectionWarningVisible.value).toBe(false);

  result = { events: [{ notRussia: true }] };
  await exportRecords(exporter, records);
  expect(isUnstableConnectionWarningVisible.value).toBe(true);

  hideUnstableConnectionWarning();
  await exportRecords(exporter, records);
  expect(isUnstableConnectionWarningVisible.value).toBe(false);
});
