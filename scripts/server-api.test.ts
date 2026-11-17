import { afterAll, beforeEach, describe, expect, it, mock } from 'bun:test';
import { isUnauthorizedError } from '@pksep/reqi';

mock.module('../src/utils/path', () => ({ default: 'http://erp.test/' }));
mock.module('../src/telemetry/otel-logs', () => ({
  isTelemetryEnabled: false,
  telemetryError: mock((): void => {}),
  toApiRouteTemplate: (url: string): string => url
}));
mock.module('../src/utils/api/http-request-telemetry', () => ({
  recordHttpResponse: mock((): void => {}),
  recordHttpFetchFailure: mock((): void => {})
}));
mock.module('../src/utils/api/forbidden-interceptor', () => ({
  notifyForbiddenResponse: mock((): void => {})
}));
const handleUnauthorized = mock((): void => {});
mock.module('../src/stores/auth', () => ({
  useAuthStore: () => ({ handleUnauthorized })
}));
Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: { location: new URL('http://client.test/warehouse') }
});

const { default: serverApi } = await import('../src/utils/api/server-api');
const originalFetch = globalThis.fetch;

beforeEach((): void => {
  handleUnauthorized.mockClear();
});

afterAll((): void => {
  globalThis.fetch = originalFetch;
});

describe('ERP server API transport', (): void => {
  it('returns the parsed response through the current transport', async (): Promise<void> => {
    const transport = mock(
      async (_input: RequestInfo | URL): Promise<Response> =>
        Response.json({ id: 7 })
    );
    globalThis.fetch = transport;

    expect(await serverApi.get('/product', { parsed: true })).toEqual({
      id: 7
    });
    expect(transport).toHaveBeenCalledTimes(1);
    expect(new Request(transport.mock.calls[0][0]).url).toBe(
      'http://erp.test/api/product'
    );
  });

  it.each([
    new Error('network failure'),
    new DOMException('aborted', 'AbortError')
  ])(
    'preserves network and cancellation errors',
    async (error): Promise<void> => {
      globalThis.fetch = mock(async (): Promise<Response> => {
        throw error;
      });

      await expect(serverApi.get('/product', { parsed: true })).rejects.toBe(
        error
      );
      expect(handleUnauthorized).not.toHaveBeenCalled();
    }
  );

  it('rejects unauthorized requests and invokes the existing session handler', async (): Promise<void> => {
    const sessionEnded = new Promise<void>(resolve => {
      handleUnauthorized.mockImplementation(resolve);
    });
    globalThis.fetch = mock(
      async (): Promise<Response> =>
        Response.json({ message: 'Unauthorized' }, { status: 401 })
    );

    try {
      await serverApi.get('/product', { parsed: true });
      throw new Error('Expected an unauthorized response');
    } catch (error) {
      expect(isUnauthorizedError(error)).toBe(true);
    }
    await sessionEnded;
    expect(handleUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('keeps responses independent when a later request finishes first', async (): Promise<void> => {
    let finishFirst!: (value: Response) => void;
    const first = new Promise<Response>(resolve => {
      finishFirst = resolve;
    });
    let call = 0;
    globalThis.fetch = mock(
      (): Promise<Response> =>
        call++ === 0 ? first : Promise.resolve(Response.json({ id: 2 }))
    );
    const firstResult = serverApi.get('/first', { parsed: true });

    expect(await serverApi.get('/second', { parsed: true })).toEqual({ id: 2 });
    finishFirst(Response.json({ id: 1 }));
    expect(await firstResult).toEqual({ id: 1 });
  });
});
