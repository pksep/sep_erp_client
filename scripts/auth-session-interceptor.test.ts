import { afterAll, beforeEach, describe, expect, it, mock } from 'bun:test';
import { UnauthorizedError } from '@pksep/reqi';

mock.module('../src/utils/path', () => ({ default: 'http://erp.test/' }));

const auth = {
  getAuth: { id: 42, token: 'expired' },
  _sessionRevision: 1,
  refreshAuth: mock(async (): Promise<void> => {
    auth.getAuth.token = 'renewed';
  }),
  handleUnauthorized: mock((): void => {})
};

mock.module('../src/stores/auth', () => ({
  useAuthStore: (): typeof auth => auth
}));

let calls: Request[] = [];
let transport: (request: Request) => Promise<Response>;
const originalWindow = globalThis.window;

Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: {
    location: new URL('http://client.test/warehouse'),
    fetch: async (
      input: RequestInfo | URL,
      options?: RequestInit
    ): Promise<Response> => {
      const request =
        input instanceof Request && !options
          ? input
          : new Request(input, options);
      calls.push(request);

      return transport(request);
    }
  }
});

const { installAuthSessionInterceptor } = await import(
  '../src/utils/api/auth-session-interceptor'
);

installAuthSessionInterceptor();

beforeEach((): void => {
  calls = [];
  auth.getAuth = { id: 42, token: 'expired' };
  auth._sessionRevision = 1;
  auth.refreshAuth.mockReset().mockImplementation(async (): Promise<void> => {
    auth.getAuth.token = 'renewed';
  });
  auth.handleUnauthorized.mockClear();
  transport = async (): Promise<Response> =>
    new Response(null, { status: calls.length === 1 ? 401 : 200 });
});

afterAll((): void => {
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: originalWindow
  });
});

describe('one session recovery path for all products', () => {
  it('keeps the first Request identity used by Reqi telemetry', async (): Promise<void> => {
    const request = new Request('http://erp.test/api/projects');
    await window.fetch(request);

    expect(calls[0]).toBe(request);
  });

  it('does not replace explicitly supplied credentials of another caller', async (): Promise<void> => {
    expect(
      (
        await window.fetch('http://erp.test/api/projects', {
          headers: { Authorization: 'Bearer another-client-token' }
        })
      ).status
    ).toBe(401);
    expect(auth.refreshAuth).not.toHaveBeenCalled();
    expect(calls).toHaveLength(1);
  });
  it.each([
    'http://erp.test/api/projects',
    'http://client.test/calendar-api/events',
    'http://client.test/crm-api/options',
    'https://dev.pksep.ru/board-api/projects',
    'http://localhost:3001/api/notifications'
  ])('renews before retrying %s', async (url): Promise<void> => {
    const response = await window.fetch(url, {
      credentials: 'include',
      headers: { Authorization: 'Bearer expired' }
    });

    expect(response.status).toBe(200);
    expect(calls).toHaveLength(2);
    expect(auth.refreshAuth).toHaveBeenCalledTimes(1);
    expect(calls[1].credentials).toBe('include');
    expect(calls[1].headers.get('Authorization')).toBe('Bearer renewed');
    expect(auth.handleUnauthorized).not.toHaveBeenCalled();
  });

  it('replays a POST body once without losing its content', async (): Promise<void> => {
    const bodies: string[] = [];
    transport = async (request): Promise<Response> => {
      bodies.push(await request.text());

      return new Response(null, { status: bodies.length === 1 ? 401 : 200 });
    };

    const response = await window.fetch('http://erp.test/api/waybill', {
      method: 'POST',
      body: JSON.stringify({ id: 7 })
    });

    expect(response.ok).toBe(true);
    expect(bodies).toEqual(['{"id":7}', '{"id":7}']);
  });

  it('does not loop or log out ERP when a product still rejects renewed access', async (): Promise<void> => {
    transport = async (): Promise<Response> =>
      new Response(null, { status: 401 });
    const response = await window.fetch(
      'https://dev.pksep.ru/board-api/projects'
    );

    expect(response.status).toBe(401);
    expect(calls).toHaveLength(2);
    expect(auth.refreshAuth).toHaveBeenCalledTimes(1);
    expect(auth.handleUnauthorized).not.toHaveBeenCalled();
  });

  it.each([
    'http://erp.test/api/auth/login',
    'http://erp.test/api/auth/refresh',
    'http://erp.test/api/auth/check',
    'http://erp.test/api-other/projects',
    'https://external.test/api/projects'
  ])(
    'does not refresh recursively or for an unrelated URL: %s',
    async (url): Promise<void> => {
      expect((await window.fetch(url)).status).toBe(401);
      expect(auth.refreshAuth).not.toHaveBeenCalled();
      expect(calls).toHaveLength(1);
    }
  );

  it('preserves forbidden responses without refresh or replay', async (): Promise<void> => {
    transport = async (): Promise<Response> =>
      new Response(null, { status: 403 });

    expect((await window.fetch('http://erp.test/api/projects')).status).toBe(
      403
    );
    expect(auth.refreshAuth).not.toHaveBeenCalled();
    expect(calls).toHaveLength(1);
  });

  it('keeps the account on temporary auth failure and does not repeat a mutation', async (): Promise<void> => {
    const error = new Error('auth unavailable');
    auth.refreshAuth.mockRejectedValue(error);

    await expect(
      window.fetch('http://client.test/calendar-api/events', {
        method: 'POST',
        body: '{}'
      })
    ).rejects.toBe(error);
    expect(auth.handleUnauthorized).not.toHaveBeenCalled();
    expect(calls).toHaveLength(1);
  });

  it('propagates a rejected central refresh without retrying or duplicating store logout', async (): Promise<void> => {
    auth.refreshAuth.mockRejectedValue(
      new UnauthorizedError('expired session')
    );

    await expect(
      window.fetch('http://erp.test/api/projects')
    ).rejects.toBeInstanceOf(UnauthorizedError);
    expect(auth.handleUnauthorized).not.toHaveBeenCalled();
    expect(calls).toHaveLength(1);
  });

  it('does not replay an old mutation after an account change during refresh', async (): Promise<void> => {
    auth.refreshAuth.mockImplementation(async (): Promise<void> => {
      auth._sessionRevision++;
      auth.getAuth = { id: 99, token: 'other-account' };
    });

    await expect(
      window.fetch('http://erp.test/api/waybill', {
        method: 'POST',
        body: '{}'
      })
    ).rejects.toHaveProperty('name', 'AbortError');
    expect(calls).toHaveLength(1);
    expect(auth.handleUnauthorized).not.toHaveBeenCalled();
  });

  it('does not rotate again for a delayed 401 sent with an older access token', async (): Promise<void> => {
    transport = async (): Promise<Response> => {
      auth.getAuth.token = 'already-renewed';

      return new Response(null, { status: calls.length === 1 ? 401 : 200 });
    };

    expect((await window.fetch('http://erp.test/api/projects')).ok).toBe(true);
    expect(auth.refreshAuth).not.toHaveBeenCalled();
    expect(calls).toHaveLength(2);
  });

  it('honors cancellation while waiting for refresh', async (): Promise<void> => {
    const controller = new AbortController();
    auth.refreshAuth.mockImplementation(async (): Promise<void> => {
      controller.abort();
    });

    await expect(
      window.fetch('http://erp.test/api/projects', {
        signal: controller.signal
      })
    ).rejects.toHaveProperty('name', 'AbortError');
    expect(calls).toHaveLength(1);
  });
});
