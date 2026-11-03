import { afterAll, beforeEach, describe, expect, it, mock } from 'bun:test';

let tick: () => Promise<void>;
let cleanup: () => void;
const previousWindow = globalThis.window;
const previousFetch = globalThis.fetch;
const clearIntervalMock = mock(() => undefined);
const removeListener = mock(() => undefined);
const authStore = {
  getAuth: { id: 42, token: 'old', role: { id: 2 } },
  _sessionRevision: 1,
  handleUnauthorized: mock(() => undefined),
  updateAuth: mock(() => undefined)
};

mock.module('vue', () => ({
  onUnmounted: (callback: () => void): void => {
    cleanup = callback;
  },
  watch: (): void => {}
}));
mock.module('@/stores/auth', () => ({
  useAuthStore: (): typeof authStore => authStore
}));
mock.module('@/utils/path', () => ({ default: 'http://localhost:5050/' }));

Object.defineProperty(globalThis, 'window', {
  configurable: true,
  writable: true,
  value: {
    setInterval(callback: () => Promise<void>): number {
      tick = callback;
      return 1;
    },
    clearInterval: clearIntervalMock,
    addEventListener: (): void => {},
    removeEventListener: removeListener
  }
});

const { useCentralSessionHeartbeat } = await import(
  '../src/extensions/use-central-session-heartbeat'
);

afterAll(() => {
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: previousWindow
  });
  globalThis.fetch = previousFetch;
});

beforeEach(() => {
  authStore._sessionRevision = 1;
  authStore.getAuth.token = 'old';
  authStore.handleUnauthorized.mockClear();
  authStore.updateAuth.mockClear();
  useCentralSessionHeartbeat();
});

describe('central device heartbeat', () => {
  it('logs out a remotely revoked current session', async (): Promise<void> => {
    globalThis.fetch = mock(
      async (): Promise<Response> => new Response('', { status: 401 })
    );
    await tick();
    expect(authStore.handleUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('does not log out the new account after a delayed old 401', async (): Promise<void> => {
    let resolveResponse!: (response: Response) => void;
    const response = new Promise<Response>(resolve => {
      resolveResponse = resolve;
    });
    globalThis.fetch = mock((): Promise<Response> => response);
    const checking = tick();
    authStore._sessionRevision++;
    resolveResponse(new Response('', { status: 401 }));
    await checking;
    expect(authStore.handleUnauthorized).not.toHaveBeenCalled();
  });

  it('keeps notification bearer consumers on the refreshed token', async (): Promise<void> => {
    globalThis.fetch = mock(
      async (): Promise<Response> =>
        new Response(JSON.stringify({ ok: true, token: 'rotated' }))
    );
    await tick();
    expect(authStore.updateAuth).toHaveBeenCalledWith({
      auth: { ...authStore.getAuth, token: 'rotated' }
    });
  });

  it('does not mistake auth downtime for revoked credentials', async (): Promise<void> => {
    globalThis.fetch = mock(
      async (): Promise<Response> => new Response('', { status: 503 })
    );
    await tick();
    expect(authStore.handleUnauthorized).not.toHaveBeenCalled();
    expect(authStore.updateAuth).not.toHaveBeenCalled();
  });

  it.each([200, 401])(
    'does not overwrite or end a renewed session on a delayed %s',
    async (status): Promise<void> => {
      let resolveResponse!: (response: Response) => void;
      globalThis.fetch = mock(
        (): Promise<Response> =>
          new Promise(resolve => {
            resolveResponse = resolve;
          })
      );
      const checking = tick();
      authStore.getAuth.token = 'newer';
      resolveResponse(
        new Response(JSON.stringify({ token: 'stale-response' }), { status })
      );
      await checking;
      expect(authStore.handleUnauthorized).not.toHaveBeenCalled();
      expect(authStore.updateAuth).not.toHaveBeenCalled();
    }
  );

  it('releases the timer and focus listener on unmount', (): void => {
    cleanup();
    expect(clearIntervalMock).toHaveBeenCalledWith(1);
    expect(removeListener).toHaveBeenCalledWith('focus', tick);
  });
});
