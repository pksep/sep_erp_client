import { expect, test } from 'bun:test';
import { Reqi } from '@pksep/reqi';
import { installServerApiResponseTiming } from '../src/utils/api/server-api-response-timing';
import { ServerApiFailureRate } from '../src/utils/api/server-api-failure-rate';
import { isAbortError } from '../src/utils/helpers/is-abort-error';
import type { IServerApiFailureRateSnapshot } from '../src/utils/api/interface/server-api.interface';

test('measures each ServerApi response at fetch completion without reading its body', async (): Promise<void> => {
  const originalFetch = globalThis.fetch;
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const pending = new Map<string, (response: Response) => void>();
  const received: Array<{ path: string; status: number; duration: number }> =
    [];
  const snapshots: IServerApiFailureRateSnapshot[] = [];
  const failureRate = new ServerApiFailureRate(snapshot =>
    snapshots.push(snapshot)
  );

  try {
    // В браузере window.fetch и глобальный fetch указывают на одну функцию.
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: globalThis
    });
    globalThis.fetch = (input): Promise<Response> =>
      new Promise(resolve => {
        pending.set(
          new URL(String(input instanceof Request ? input.url : input))
            .pathname,
          resolve
        );
      });

    const api = new Reqi('https://erp.example/api');

    installServerApiResponseTiming(api, (request, response, duration): void => {
      failureRate.record(response.status >= 400);
      received.push({
        path: new URL(request.url).pathname,
        status: response.status,
        duration
      });
    });

    const first = api.sendRequest('/first', { request: { method: 'GET' } });
    const second = api.sendRequest('/second', { request: { method: 'GET' } });
    const failed = api.sendRequest('/failed', { request: { method: 'GET' } });
    const unavailable = api.sendRequest('/unavailable', {
      request: { method: 'GET' }
    });
    const unrelated = fetch('https://other.example/health');

    // Reqi выполняет асинхронный request interceptor до вызова fetch.
    await new Promise<void>(resolve => setTimeout(resolve, 0));

    expect([...pending.keys()].sort()).toEqual([
      '/api/failed',
      '/api/first',
      '/api/second',
      '/api/unavailable',
      '/health'
    ]);

    pending.get('/api/second')?.(
      new Response('{"ok":true}', {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
    );
    pending.get('/health')?.(new Response(null, { status: 204 }));
    pending.get('/api/first')?.(new Response(null, { status: 201 }));
    pending.get('/api/failed')?.(new Response('Not found', { status: 404 }));
    pending.get('/api/unavailable')?.(
      new Response('Unavailable', { status: 503 })
    );

    expect((await first).status).toBe(201);
    expect(await (await second).json()).toEqual({ ok: true });
    expect((await unrelated).status).toBe(204);
    await expect(failed).rejects.toHaveProperty('status', 404);
    await expect(unavailable).rejects.toThrow();
    expect(received.map(item => item.path).sort()).toEqual([
      '/api/failed',
      '/api/first',
      '/api/second',
      '/api/unavailable'
    ]);
    expect(received.map(item => item.status).sort()).toEqual([
      200, 201, 404, 503
    ]);
    expect(received.every(item => item.duration >= 0)).toBe(true);
    failureRate.flush();
    expect(snapshots).toEqual([
      {
        totalRequests: 4,
        failedRequests: 2,
        failureRate: 0.5,
        windowMs: 60000
      }
    ]);
  } finally {
    // Восстанавливаем глобальный fetch для остальных тестов.
    globalThis.fetch = originalFetch;

    if (originalWindow)
      Object.defineProperty(globalThis, 'window', originalWindow);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});

test('reports transport failures once and leaves unrelated fetches alone', async (): Promise<void> => {
  const originalFetch = globalThis.fetch;
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const failures: unknown[] = [];
  const networkError = new TypeError('network failed');
  const abortError = new DOMException('aborted', 'AbortError');
  const snapshots: IServerApiFailureRateSnapshot[] = [];
  const failureRate = new ServerApiFailureRate(snapshot =>
    snapshots.push(snapshot)
  );

  try {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: globalThis
    });
    globalThis.fetch = async (input): Promise<Response> => {
      if (
        String(input instanceof Request ? input.url : input).includes('abort')
      ) {
        throw abortError;
      }

      throw networkError;
    };

    const api = new Reqi('https://erp.example/api');

    installServerApiResponseTiming(
      api,
      (): void => {},
      error => {
        failures.push(error);

        if (!isAbortError(error)) failureRate.record(true);
      }
    );

    await expect(
      api.sendRequest('/failed', { request: { method: 'GET' } })
    ).rejects.toThrow();
    await expect(fetch('https://other.example/health')).rejects.toBe(
      networkError
    );
    await expect(
      api.sendRequest('/abort', { request: { method: 'GET' } })
    ).rejects.toThrow();
    expect(failures).toEqual([networkError, abortError]);
    failureRate.flush();
    expect(snapshots).toEqual([
      {
        totalRequests: 1,
        failedRequests: 1,
        failureRate: 1,
        windowMs: 60000
      }
    ]);
  } finally {
    globalThis.fetch = originalFetch;

    if (originalWindow)
      Object.defineProperty(globalThis, 'window', originalWindow);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});
