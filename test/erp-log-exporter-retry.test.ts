import {
  afterEach,
  beforeEach,
  expect,
  mock,
  setSystemTime,
  spyOn,
  test
} from 'bun:test';
import { ExportResultCode, type ExportResult } from '@opentelemetry/core';
import { SeverityNumber } from '@opentelemetry/api-logs';
import { resourceFromAttributes } from '@opentelemetry/resources';
import type { ReadableLogRecord } from '@opentelemetry/sdk-logs';
import { ErpLogExporter } from '../src/telemetry/erp-log-exporter';

const originalFetch = globalThis.fetch;
const originalSetTimeout = globalThis.setTimeout;
const originalClearTimeout = globalThis.clearTimeout;
const retries = new Map<
  ReturnType<typeof setTimeout>,
  { at: number; run: () => void }
>();

/** Создаёт различимые события для проверки порядка и отсутствия дублей. */
const record = (requestId = 'original'): ReadableLogRecord => ({
  hrTime: [0, 0],
  hrTimeObserved: [0, 0],
  resource: resourceFromAttributes({}),
  instrumentationScope: { name: 'sep-erp-client' },
  attributes: {
    'event.name': 'http.client.error',
    'http.request_id': requestId
  },
  droppedAttributesCount: 0,
  severityNumber: SeverityNumber.ERROR,
  body: 'Client error'
});

/** Ожидает callback SDK, который не должен ждать окончания Retry-After. */
const exportRecords = (
  exporter: ErpLogExporter,
  records: ReadableLogRecord[] = [record()]
): Promise<ExportResult> =>
  new Promise(resolve => {
    exporter.export(records, resolve);
  });

/** Запускает сохранённый таймер в назначенное время без реального ожидания. */
const runRetry = async (exporter: ErpLogExporter): Promise<void> => {
  const next = retries.entries().next().value;

  expect(next).toBeDefined();

  if (!next) throw new Error('Expected a retry timer');

  const [timer, retry] = next;

  retries.delete(timer);
  originalClearTimeout(timer);
  setSystemTime(new Date(retry.at));
  retry.run();

  // Ждём только сетевую попытку, а не следующий возможный Retry-After.
  await exporter.forceFlush();
};

beforeEach((): void => {
  setSystemTime(new Date('2026-11-16T06:57:33Z'));

  // Подменяем только публичные таймеры; AbortSignal.timeout остаётся настоящим.
  spyOn(globalThis, 'setTimeout').mockImplementation(
    (handler, delay = 0, ...args): ReturnType<typeof setTimeout> => {
      const timer = originalSetTimeout((): void => {}, 0);

      retries.set(timer, {
        at: Date.now() + delay,
        run: (): void => {
          if (typeof handler === 'function') handler(...args);
        }
      });

      return timer;
    }
  );
  spyOn(globalThis, 'clearTimeout').mockImplementation(timer => {
    retries.delete(timer);
    originalClearTimeout(timer);
  });
});

afterEach((): void => {
  for (const timer of retries.keys()) originalClearTimeout(timer);

  retries.clear();
  mock.restore();
  setSystemTime();
  globalThis.fetch = originalFetch;
});

test.each([
  [undefined, 2000],
  ['', 2000],
  ['invalid', 2000],
  ['0', 2000],
  ['1', 2000],
  ['3', 3000],
  ['120', 120000],
  ['Mon, 16 Nov 2026 07:00:00 GMT', 147000]
])(
  'automatically retries the same body after Retry-After=%s',
  async (header, delay): Promise<void> => {
    const bodies: string[] = [];

    globalThis.fetch = async (_input, init): Promise<Response> => {
      bodies.push(String(init?.body));

      return new Response(null, {
        status: bodies.length === 1 ? 429 : 200,
        headers: typeof header === 'string' ? { 'Retry-After': header } : {}
      });
    };

    const exporter = new ErpLogExporter('/api/telemetry/events');

    expect((await exportRecords(exporter)).code).toBe(ExportResultCode.SUCCESS);
    expect(bodies).toHaveLength(1);
    expect(retries.size).toBe(1);
    expect(retries.values().next().value?.at).toBe(Date.now() + Number(delay));

    await exporter.forceFlush();
    expect(bodies).toHaveLength(1);

    await runRetry(exporter);
    expect(bodies).toHaveLength(2);
    expect(bodies[1]).toBe(bodies[0]);
    expect(retries.size).toBe(0);
  }
);

test('retains split batches and events arriving during repeated 429 responses', async (): Promise<void> => {
  const bodies: string[] = [];

  globalThis.fetch = async (_input, init): Promise<Response> => {
    bodies.push(String(init?.body));

    return new Response(null, { status: bodies.length <= 2 ? 429 : 200 });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');

  await exportRecords(
    exporter,
    Array.from({ length: 51 }, (_, index) => record(`initial-${index}`))
  );
  await exportRecords(exporter, [record('during-pause')]);
  expect(bodies).toHaveLength(1);
  expect(retries.size).toBe(1);

  await runRetry(exporter);
  expect(bodies).toHaveLength(2);
  expect(bodies[1]).toBe(bodies[0]);
  expect(retries.size).toBe(1);

  await runRetry(exporter);
  expect(bodies.map(body => JSON.parse(body).events.length)).toEqual([
    50, 50, 50, 1, 1
  ]);
  expect(bodies[2]).toBe(bodies[0]);
  expect(
    bodies
      .slice(2)
      .flatMap(body => JSON.parse(body).events.map(event => event.requestId))
  ).toEqual([
    ...Array.from({ length: 51 }, (_, index) => `initial-${index}`),
    'during-pause'
  ]);
  expect(retries.size).toBe(0);
});

test('bounds retained events while preserving older batches', async (): Promise<void> => {
  const acceptedIds: string[] = [];
  let calls = 0;

  globalThis.fetch = async (_input, init): Promise<Response> => {
    calls += 1;

    if (calls === 1) return new Response(null, { status: 429 });

    const body = String(init?.body);
    const events = JSON.parse(body).events;

    expect(events.length).toBeLessThanOrEqual(50);
    expect(new TextEncoder().encode(body).byteLength).toBeLessThanOrEqual(
      65536
    );
    acceptedIds.push(...events.map(event => event.requestId));

    return new Response(null, { status: 200 });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');

  await exportRecords(exporter);
  await exportRecords(
    exporter,
    Array.from({ length: 600 }, (_, index) => record(`queued-${index}`))
  );
  expect(calls).toBe(1);

  await runRetry(exporter);
  expect(acceptedIds).toEqual([
    'original',
    ...Array.from({ length: 511 }, (_, index) => `queued-${index}`)
  ]);
});

test('keeps UTF-8 size limits when retrying batches with large error stacks', async (): Promise<void> => {
  const bodies: string[] = [];

  globalThis.fetch = async (_input, init): Promise<Response> => {
    bodies.push(String(init?.body));

    return new Response(null, { status: bodies.length === 1 ? 429 : 200 });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');

  await exportRecords(
    exporter,
    Array.from({ length: 7 }, (_, index) => ({
      ...record(`large-${index}`),
      attributes: {
        ...record(`large-${index}`).attributes,
        'exception.stacktrace': 'я'.repeat(8192)
      },
      body: 'я'.repeat(2048)
    }))
  );
  await runRetry(exporter);

  expect(bodies[1]).toBe(bodies[0]);
  expect(
    bodies.every(body => new TextEncoder().encode(body).byteLength <= 65536)
  ).toBe(true);
  expect(
    bodies
      .slice(1)
      .reduce((sum, body) => sum + JSON.parse(body).events.length, 0)
  ).toBe(7);
});

test('stops retries on 401 and starts the next session without old events', async (): Promise<void> => {
  const bodies: string[] = [];

  globalThis.fetch = async (_input, init): Promise<Response> => {
    bodies.push(String(init?.body));

    return new Response(null, {
      status: bodies.length === 1 ? 429 : bodies.length === 2 ? 401 : 200
    });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');

  await exportRecords(exporter);
  await exportRecords(exporter, [record('during-pause')]);
  await runRetry(exporter);
  await exportRecords(exporter, [record('unauthorized')]);
  expect(bodies).toHaveLength(2);
  expect(retries.size).toBe(0);

  exporter.resumeAfterLogin();
  await exportRecords(exporter, [record('new-session')]);
  expect(bodies).toHaveLength(3);
  expect(JSON.parse(bodies[2]).events.map(event => event.requestId)).toEqual([
    'new-session'
  ]);
});

test('cancels pending retries on shutdown', async (): Promise<void> => {
  let calls = 0;

  globalThis.fetch = async (): Promise<Response> => {
    calls += 1;

    return new Response(null, { status: 429 });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');

  await exportRecords(exporter);
  expect(retries.size).toBe(1);

  await exporter.shutdown();
  expect(retries.size).toBe(0);

  setSystemTime(new Date(Date.now() + 60000));
  await exporter.forceFlush();
  await exportRecords(exporter);
  expect(calls).toBe(1);
});

test('serializes concurrent exports and preserves both batches after 429', async (): Promise<void> => {
  const bodies: string[] = [];
  const response = Promise.withResolvers<Response>();

  globalThis.fetch = async (_input, init): Promise<Response> => {
    bodies.push(String(init?.body));

    return bodies.length === 1
      ? response.promise
      : new Response(null, { status: 200 });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');
  const first = exportRecords(exporter, [record('first')]);
  const second = exportRecords(exporter, [record('second')]);

  expect(bodies).toHaveLength(1);
  response.resolve(new Response(null, { status: 429 }));
  await Promise.all([first, second]);
  expect(retries.size).toBe(1);

  await runRetry(exporter);
  expect(bodies[1]).toBe(bodies[0]);
  expect(bodies.map(body => JSON.parse(body).events[0].requestId)).toEqual([
    'first',
    'first',
    'second'
  ]);
});

test('ignores an old 429 response after login to a different session', async (): Promise<void> => {
  const bodies: string[] = [];
  const response = Promise.withResolvers<Response>();

  globalThis.fetch = async (_input, init): Promise<Response> => {
    bodies.push(String(init?.body));

    return bodies.length === 1
      ? response.promise
      : new Response(null, { status: 200 });
  };

  const exporter = new ErpLogExporter('/api/telemetry/events');
  const previous = exportRecords(exporter, [record('old-session')]);

  exporter.resumeAfterLogin();

  const current = exportRecords(exporter, [record('new-session')]);

  response.resolve(
    new Response(null, { status: 429, headers: { 'Retry-After': '120' } })
  );
  await Promise.all([previous, current]);

  expect(bodies.map(body => JSON.parse(body).events[0].requestId)).toEqual([
    'old-session',
    'new-session'
  ]);
  expect(retries.size).toBe(0);
});

test.each([400, 503, 'network'])(
  'does not retry other failures: %s',
  async (failure): Promise<void> => {
    let calls = 0;

    globalThis.fetch = async (): Promise<Response> => {
      calls += 1;

      if (failure === 'network') throw new TypeError('Failed to fetch');

      return new Response(null, { status: Number(failure) });
    };

    const exporter = new ErpLogExporter('/api/telemetry/events');

    expect((await exportRecords(exporter)).code).toBe(ExportResultCode.SUCCESS);
    await exporter.forceFlush();
    expect(calls).toBe(1);
    expect(retries.size).toBe(0);
  }
);
