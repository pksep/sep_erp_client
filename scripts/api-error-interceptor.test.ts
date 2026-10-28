import { beforeEach, describe, expect, it, mock } from 'bun:test';
import { compressJson } from '@pksep/zod-shared';
import {
  isBadRequestError,
  isServerError,
  isUnauthorizedError,
  Reqi
} from '@pksep/reqi';
import { API_ERROR_MESSAGES } from '../src/utils/constants/api-error-messages';

mock.module('../src/utils/path', () => ({ default: 'http://erp.test/' }));
const showMessage = mock((): void => {});
mock.module('../src/utils/index.ts', () => ({ showMessage }));
const authStore = {
  getAuth: { id: 42 } as { id: number } | null,
  _sessionRevision: 1
};
mock.module('../src/stores/auth', () => ({ useAuthStore: () => authStore }));

let transport: typeof fetch = async (): Promise<Response> => Response.json({});
let callCount = 0;

Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: {
    location: new URL('http://client.test/warehouse'),
    fetch: async (
      input: RequestInfo | URL,
      options?: RequestInit
    ): Promise<Response> => {
      callCount += 1;

      return transport(input, options);
    }
  }
});

Object.defineProperty(globalThis, 'document', {
  configurable: true,
  value: { dispatchEvent: (): boolean => true }
});

const { ApiFetchError, installApiErrorInterceptor, normalizeApiErrorResponse } =
  await import('../src/utils/api/error-interceptor');

installApiErrorInterceptor();
globalThis.fetch = window.fetch;

const api = new Reqi('http://erp.test/api');
const { default: Req } = await import('../src/utils/req');

/** Получает настоящую ошибку транспорта без подмены поведения Reqi. */
const catchRequest = async (method = 'POST'): Promise<Error> => {
  try {
    await api.sendRequest('/waybill/create', {
      request: { method, body: method === 'GET' ? undefined : {} },
      parsed: true
    });
  } catch (error) {
    if (error instanceof Error) return error;

    throw error;
  }

  throw new Error('Expected the request to fail');
};

beforeEach(() => {
  callCount = 0;
  showMessage.mockClear();
  authStore.getAuth = { id: 42 };
  authStore._sessionRevision = 1;
});

describe('ERP error interceptor', () => {
  it.each(['/auth/login', '/auth/login/?redirect=/'])(
    'shows invalid credentials for login through Reqi: %s',
    async (url): Promise<void> => {
      authStore.getAuth = null;
      transport = async (): Promise<Response> =>
        Response.json(
          {
            message: API_ERROR_MESSAGES.SESSION_EXPIRED,
            code: 'SESSION_EXPIRED'
          },
          { status: 401 }
        );

      try {
        await api.sendRequest(url, {
          request: { method: 'POST', body: {} },
          parsed: true
        });
        throw new Error('Expected login to fail');
      } catch (error) {
        expect(isUnauthorizedError(error)).toBe(true);
        expect((error as Error).message).toBe(
          API_ERROR_MESSAGES.INVALID_CREDENTIALS
        );
      }

      expect(callCount).toBe(1);
    }
  );

  it('recognizes login sent as a Request object with a non-JSON error', async (): Promise<void> => {
    authStore.getAuth = null;
    transport = async (): Promise<Response> =>
      new Response('Unauthorized', { status: 401 });

    const response = await fetch(
      new Request('http://erp.test/api/auth/login', {
        method: 'POST'
      })
    );

    expect(response.status).toBe(401);
    expect((await response.json()).message).toBe(
      API_ERROR_MESSAGES.INVALID_CREDENTIALS
    );
  });

  it.each(['/auth/refresh', '/users/42', '/auth/login-other'])(
    'preserves session-expired errors outside login: %s',
    async (path): Promise<void> => {
      transport = async (): Promise<Response> =>
        Response.json({ message: 'Unauthorized' }, { status: 401 });

      const response = await fetch(`http://erp.test/api${path}`, {
        method: 'POST'
      });

      expect((await response.json()).message).toBe(
        API_ERROR_MESSAGES.SESSION_EXPIRED
      );
    }
  );

  it('preserves the login lockout status', async (): Promise<void> => {
    transport = async (): Promise<Response> =>
      Response.json({ message: 'Too many requests' }, { status: 429 });

    const response = await fetch('http://erp.test/api/auth/login', {
      method: 'POST'
    });

    expect(response.status).toBe(429);
    expect((await response.json()).message).toBe(
      API_ERROR_MESSAGES.TOO_MANY_REQUESTS
    );
  });

  it('replaces a completed transaction failure before Reqi and component notifications', async (): Promise<void> => {
    transport = async (): Promise<Response> =>
      Response.json(
        {
          message:
            'Transaction cannot be rolled back because it has been finished with state: commit',
          stack: 'private stack',
          sql: 'SELECT secret',
          reqId: 'receipt-123'
        },
        { status: 500 }
      );

    const error = await catchRequest();

    expect(isServerError(error)).toBe(true);
    expect(error.message).toBe(API_ERROR_MESSAGES.SAVE_RESULT_UNKNOWN);
    expect(callCount).toBe(1);
  });

  it('removes diagnostic fields and preserves the request reference', async (): Promise<void> => {
    const response = await normalizeApiErrorResponse(
      Response.json(
        {
          message: 'SequelizeDatabaseError',
          stack: 'secret',
          sql: 'private SQL',
          reqId: 'test-42'
        },
        { status: 500 }
      ),
      'GET'
    );

    expect(await response.json()).toEqual({
      statusCode: 500,
      message: API_ERROR_MESSAGES.LOAD_FAILED,
      reqId: 'test-42'
    });
  });

  it('turns a proxy HTML response into a usable typed error', async (): Promise<void> => {
    transport = async (): Promise<Response> =>
      new Response('<html>nginx: private upstream address</html>', {
        status: 502,
        headers: { 'Content-Type': 'text/html' }
      });

    const error = await catchRequest('GET');

    expect(isServerError(error)).toBe(true);
    expect(error.message).toBe(API_ERROR_MESSAGES.LOAD_FAILED);
  });

  it('handles compressed legacy errors without leaving stale encoding headers', async (): Promise<void> => {
    const response = await normalizeApiErrorResponse(
      new Response(
        compressJson(
          JSON.stringify({ message: 'SQL failed', reqId: 'compressed' })
        ),
        {
          status: 500,
          headers: { 'Content-Encoding': 'lz-string', 'Content-Length': '999' }
        }
      ),
      'POST'
    );

    expect(response.headers.get('Content-Encoding')).toBeNull();
    expect(response.headers.get('Content-Length')).toBeNull();
    expect(await response.json()).toEqual({
      statusCode: 500,
      message: API_ERROR_MESSAGES.SAVE_RESULT_UNKNOWN,
      reqId: 'compressed'
    });
  });

  it('keeps concrete business restrictions and the BadRequestError type', async (): Promise<void> => {
    transport = async (): Promise<Response> =>
      Response.json(
        { message: 'Количество превышает доступный остаток' },
        { status: 400 }
      );

    const error = await catchRequest();

    expect(isBadRequestError(error)).toBe(true);
    expect(error.message).toBe('Количество превышает доступный остаток');
  });

  it('masks technical text wrapped in a 400 status', async (): Promise<void> => {
    transport = async (): Promise<Response> =>
      Response.json(
        { message: 'Ошибка: SequelizeDatabaseError: SELECT secret' },
        { status: 400 }
      );

    expect((await catchRequest()).message).toBe(
      API_ERROR_MESSAGES.VALIDATION_ERROR
    );
  });

  it('keeps role metadata for the existing permission handlers', async (): Promise<void> => {
    const requiredPermissions = [
      { resource: 'warehouse.receipts', action: 'create' }
    ];
    const response = await normalizeApiErrorResponse(
      Response.json(
        {
          message: 'Forbidden',
          code: 'PERMISSION_DENIED',
          requiredPermissions,
          requirementMode: 'anyOf'
        },
        { status: 403 }
      ),
      'POST'
    );

    expect(await response.json()).toEqual({
      statusCode: 403,
      message: API_ERROR_MESSAGES.PERMISSION_DENIED,
      code: 'PERMISSION_DENIED',
      requiredPermissions,
      requirementMode: 'anyOf'
    });
  });

  it.each(['POST', 'PUT', 'PATCH', 'DELETE'])(
    'does not retry a lost %s response and retains its cause for diagnosis',
    async (method): Promise<void> => {
      const cause = new TypeError('Failed to fetch: secret network detail');
      transport = async (): Promise<Response> => {
        throw cause;
      };

      const error = await catchRequest(method);

      expect(error).toBeInstanceOf(ApiFetchError);
      expect(error.message).toBe(API_ERROR_MESSAGES.SAVE_RESULT_UNKNOWN);
      expect(error.cause).toBe(cause);
      expect(callCount).toBe(1);
    }
  );

  it('uses the connection phrase for a failed read', async (): Promise<void> => {
    transport = async (): Promise<Response> => {
      throw new TypeError('Failed to fetch');
    };

    expect((await catchRequest('GET')).message).toBe(
      API_ERROR_MESSAGES.NETWORK_ERROR
    );
  });

  it('passes user cancellation through unchanged', async (): Promise<void> => {
    const cancellation = new DOMException('Cancelled', 'AbortError');
    transport = async (): Promise<Response> => {
      throw cancellation;
    };

    expect(await catchRequest()).toBe(cancellation);
    expect(callCount).toBe(1);
  });

  it('cancels a late network failure after logout without a legacy notification', async (): Promise<void> => {
    transport = async (): Promise<Response> => {
      authStore.getAuth = null;
      authStore._sessionRevision += 1;
      throw new TypeError('Failed to fetch');
    };

    await expect(Req('api/users/42')).rejects.toMatchObject({
      name: 'AbortError'
    });
    expect(showMessage).not.toHaveBeenCalled();
    expect(callCount).toBe(1);
  });

  it.each([200, 401, 500])(
    'discards a late %s response from a completed session',
    async (status): Promise<void> => {
      transport = async (): Promise<Response> => {
        authStore.getAuth = null;
        authStore._sessionRevision += 1;
        return Response.json({ id: 42 }, { status });
      };

      expect(await catchRequest('GET')).toMatchObject({ name: 'AbortError' });
      expect(showMessage).not.toHaveBeenCalled();
    }
  );

  it('discards an old account failure after a new login', async (): Promise<void> => {
    transport = async (): Promise<Response> => {
      authStore.getAuth = { id: 99 };
      authStore._sessionRevision += 1;
      throw new TypeError('Failed to fetch');
    };

    expect(await catchRequest('GET')).toMatchObject({ name: 'AbortError' });
    expect(showMessage).not.toHaveBeenCalled();
  });

  it('keeps network errors on the login form visible', async (): Promise<void> => {
    authStore.getAuth = null;
    transport = async (): Promise<Response> => {
      throw new TypeError('Failed to fetch');
    };

    const error = await catchRequest();
    expect(error).toBeInstanceOf(ApiFetchError);
    expect(error.message).toBe(API_ERROR_MESSAGES.SAVE_RESULT_UNKNOWN);
  });

  it('cancels an error if logout happens while reading its body', async (): Promise<void> => {
    const response = Response.json({ message: 'Failure' }, { status: 500 });
    response.clone = (): Response => {
      const clone = Response.json({ message: 'Failure' }, { status: 500 });
      clone.text = async (): Promise<string> => {
        authStore._sessionRevision += 1;
        return JSON.stringify({ message: 'Failure' });
      };
      return clone;
    };
    transport = async (): Promise<Response> => response;

    expect(await catchRequest('GET')).toMatchObject({ name: 'AbortError' });
  });

  it('preserves successful Response identity and body', async (): Promise<void> => {
    const response = Response.json({ id: 23856 });
    transport = async (): Promise<Response> => response;

    const result = await fetch('http://erp.test/api/waybill/23856');

    expect(result).toBe(response);
    expect(await result.json()).toEqual({ id: 23856 });
  });

  it('leaves an independent service response untouched', async (): Promise<void> => {
    const response = Response.json(
      { message: 'Board validation' },
      { status: 400 }
    );
    transport = async (): Promise<Response> => response;

    expect(await fetch('http://board.test/api/tasks')).toBe(response);
    expect(await fetch('http://erp.test/api-other/tasks')).toBe(response);
  });

  it('installs once even if bootstrap is called again', async (): Promise<void> => {
    const installedFetch = window.fetch;
    installApiErrorInterceptor();
    transport = async (): Promise<Response> => Response.json({ id: 1 });

    expect(window.fetch).toBe(installedFetch);
    await fetch('http://erp.test/api/waybill/1');
    expect(callCount).toBe(1);
  });

  it('shows the safe phrase for a legacy compressed error normalized to JSON', async (): Promise<void> => {
    transport = async (): Promise<Response> =>
      new Response(compressJson(JSON.stringify({ message: 'SQL failed' })), {
        status: 500,
        headers: { 'Content-Encoding': 'lz-string' }
      });

    const result = await Req('api/waybill/create', { method: 'POST' });

    expect(result).toBeNull();
    expect(showMessage).toHaveBeenCalledTimes(1);
    expect(showMessage).toHaveBeenCalledWith(
      '',
      API_ERROR_MESSAGES.SAVE_RESULT_UNKNOWN,
      'e'
    );
  });

  it('does not duplicate the global forbidden notification in legacy Req', async (): Promise<void> => {
    transport = async (): Promise<Response> =>
      Response.json({ message: 'Forbidden' }, { status: 403 });

    expect(await Req('api/waybill/create', { method: 'POST' })).toBeNull();
    expect(showMessage).not.toHaveBeenCalled();
  });
});
