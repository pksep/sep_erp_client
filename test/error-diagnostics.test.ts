import { expect, test } from 'bun:test';
import {
  getErrorDiagnostics,
  rememberTelemetryRequestContext
} from '../src/telemetry/error-diagnostics';

test.each(['Promise rejected', 42, false, 123n, Symbol('failure')])(
  'preserves a primitive rejection reason: %s',
  (reason): void => {
    const diagnostics = getErrorDiagnostics(reason);

    expect(diagnostics.message).toBe(String(reason));
    expect(diagnostics.stack).toBeUndefined();
    expect(diagnostics.attributes).not.toHaveProperty('http.request_id');
  }
);

test('retains the original cause and both real stacks', (): void => {
  const cause = Object.assign(new TypeError('Failed to fetch'), {
    requestId: 'request-original'
  });
  const error = new Error('Не удалось загрузить данные', { cause });
  const diagnostics = getErrorDiagnostics(error);

  expect(diagnostics.message).toBe(
    'Не удалось загрузить данные\nCaused by: Failed to fetch'
  );
  expect(diagnostics.stack).toContain(error.stack || '');
  expect(diagnostics.stack).toContain(cause.stack || '');
  expect(diagnostics.attributes['http.request_id']).toBe('request-original');
});

test('associates frozen errors with their own request without mutation', (): void => {
  const first = Object.freeze(new Error('first request'));
  const second = Object.freeze(new Error('second request'));

  rememberTelemetryRequestContext(first, {
    'http.request_id': 'request-first',
    'http.request.method': 'POST',
    'http.response.status_code': 500
  });
  rememberTelemetryRequestContext(second, {
    'http.request_id': 'request-second'
  });

  expect(getErrorDiagnostics(first).attributes).toEqual({
    'http.request_id': 'request-first',
    'http.request.method': 'POST',
    'http.response.status_code': 500
  });
  expect(getErrorDiagnostics(second).attributes['http.request_id']).toBe(
    'request-second'
  );
  expect(first).not.toHaveProperty('requestId');
});

test.each([
  { reqId: 'request-direct' },
  { data: { reqId: 'request-direct', body: 'private' } },
  { response: { data: { requestId: 'request-direct' } } },
  { response: { headers: new Headers({ 'x-request-id': 'request-direct' }) } },
  { response: { headers: { 'x-request-id': 'request-direct' } } }
])('reads only a valid existing requestId: %j', (metadata): void => {
  const diagnostics = getErrorDiagnostics({
    message: 'Request failed',
    ...metadata
  });

  expect(diagnostics.attributes['http.request_id']).toBe('request-direct');
  expect(diagnostics.message).toBe('Request failed');
  expect(JSON.stringify(diagnostics)).not.toContain('private');
});

test.each([
  undefined,
  null,
  {},
  { message: '   ' },
  { requestId: 'invalid?secret' }
])('falls back when the reason has no diagnostic text: %j', (reason): void => {
  expect(getErrorDiagnostics(reason)).toEqual({
    message: 'Client error',
    attributes: {}
  });
});

test('bounds text and stack without serializing unrelated rejection data', (): void => {
  const diagnostics = getErrorDiagnostics({
    message: 'м'.repeat(3000),
    stack: 'с'.repeat(10000),
    authorization: 'Bearer private',
    body: { password: 'private' }
  });

  expect(diagnostics.message).toHaveLength(2048);
  expect(diagnostics.stack).toHaveLength(8192);
  expect(JSON.stringify(diagnostics)).not.toContain('private');
});

test('handles cyclic causes and throwing diagnostic getters', (): void => {
  const cyclic = new Error('cyclic');
  cyclic.cause = cyclic;

  expect(getErrorDiagnostics(cyclic).message).toBe('cyclic');
  expect(
    getErrorDiagnostics(
      Object.defineProperty({}, 'message', {
        get: (): never => {
          throw new Error('getter failed');
        }
      })
    ).message
  ).toBe('Client error');
});
