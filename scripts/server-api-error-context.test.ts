import { afterAll, expect, mock, test } from 'bun:test';
import { getErrorDiagnostics } from '../src/telemetry/error-diagnostics';

mock.module('../src/utils/path', () => ({ default: 'https://erp.test/' }));
mock.module('../src/telemetry/otel-logs', () => ({
  isTelemetryEnabled: true,
  telemetryError: mock((): void => {}),
  toApiRouteTemplate: (url: string): string => url
}));
mock.module('../src/utils/api/http-request-telemetry', () => ({
  recordHttpResponse: mock((): void => {}),
  recordHttpFetchFailure: mock((): void => {})
}));
mock.module('../src/utils/api/server-api-response-timing', () => ({
  installServerApiResponseTiming: mock((): void => {})
}));
mock.module('../src/utils/api/forbidden-interceptor', () => ({
  notifyForbiddenResponse: mock((): void => {})
}));

const { default: serverApi } = await import('../src/utils/api/server-api');
const originalFetch = globalThis.fetch;

afterAll((): void => {
  globalThis.fetch = originalFetch;
});

test('retains distinct request IDs on rejected parallel HTTP requests', async (): Promise<void> => {
  const requests: Request[] = [];

  globalThis.fetch = async (input, init): Promise<Response> => {
    requests.push(new Request(input, init));

    return Response.json({ message: 'Request failed' }, { status: 500 });
  };

  const results = await Promise.allSettled(
    ['request-first', 'request-second'].map(requestId =>
      serverApi.get('/production-task', {
        parsed: true,
        request: { headers: { 'x-request-id': requestId } }
      })
    )
  );

  for (const [index, result] of results.entries()) {
    if (result.status !== 'rejected') throw new Error('Expected rejection');

    const diagnostics = getErrorDiagnostics(result.reason);

    expect(diagnostics.message).toBe('Request failed');
    expect(diagnostics.stack).toContain('Request failed');
    expect(diagnostics.attributes).toMatchObject({
      'http.request_id': requests[index].headers.get('x-request-id'),
      'http.request.method': 'GET',
      'http.response.status_code': 500
    });
  }
  expect(requests.map(request => request.headers.get('x-request-id'))).toEqual([
    'request-first',
    'request-second'
  ]);
});

test('keeps a generated ERP requestId on an HTTP rejection', async (): Promise<void> => {
  let requestId: string | null = null;

  globalThis.fetch = async (input, init): Promise<Response> => {
    requestId = new Request(input, init).headers.get('x-request-id');

    return Response.json({ message: 'Create failed' }, { status: 500 });
  };

  const [result] = await Promise.allSettled([
    serverApi.post('/production-task/', {}, { parsed: true })
  ]);

  if (result.status !== 'rejected') throw new Error('Expected rejection');

  expect(requestId).toMatch(/^[a-f\d-]{36}$/i);
  expect(getErrorDiagnostics(result.reason).attributes['http.request_id']).toBe(
    requestId
  );
});
