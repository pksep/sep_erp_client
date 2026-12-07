import { afterAll, beforeEach, describe, expect, it, mock } from 'bun:test';

const originalFetch = globalThis.fetch;
const originalDev = process.env.DEV;
const originalDevAuth = process.env.VITE_BOARD_DEV_AUTH_ENABLED;
const requests: string[] = [];

process.env.DEV = 'true';
process.env.VITE_BOARD_DEV_AUTH_ENABLED = 'true';
mock.module('../src/utils/path', () => ({ default: 'http://localhost:5000/' }));
mock.module('../src/stores/auth', () => ({
  useAuthStore: () => ({ _sessionRevision: 1 })
}));
mock.module('../src/stores/permissions', () => ({
  usePermissionsStore: (): { isLoaded: boolean } => ({ isLoaded: true })
}));
mock.module('../src/utils/permissions/permission-request-guard', () => ({
  guardPermissionRequest: (): null => null
}));
Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: { location: new URL('http://localhost:8080/') }
});

const { boardApi } = await import('../src/utils/api/board-api');

beforeEach(() => {
  requests.length = 0;
  process.env.DEV = 'true';
  process.env.VITE_BOARD_DEV_AUTH_ENABLED = 'true';
  globalThis.fetch = mock(
    async (input: RequestInfo | URL): Promise<Response> => {
      const url = String(input);
      requests.push(url);

      if (url === '/dev-erp-api/auth/login') return Response.json({ ok: true });

      return Response.json({ message: 'Unauthorized' }, { status: 401 });
    }
  );
});

afterAll(() => {
  globalThis.fetch = originalFetch;
  if (originalDev === undefined) delete process.env.DEV;
  else process.env.DEV = originalDev;
  if (originalDevAuth === undefined)
    delete process.env.VITE_BOARD_DEV_AUTH_ENABLED;
  else process.env.VITE_BOARD_DEV_AUTH_ENABLED = originalDevAuth;
});

describe('Board development login preserves local ERP cookies', () => {
  it.each([
    'http://localhost:5000/',
    'http://127.0.0.1:5000/',
    'http://127.0.0.2:5000/',
    'http://[::1]:5000/',
    'http://erp.localhost:5000/'
  ])(
    'does not log into remote ERP when ERP is %s',
    async (url): Promise<void> => {
      mock.module('../src/utils/path', () => ({ default: url }));

      const result = await boardApi.get('/projects');

      expect(result.status).toBe(401);
      expect(requests).toHaveLength(1);
      expect(requests).not.toContain('/dev-erp-api/auth/login');
    }
  );

  it('preserves the explicitly enabled login and one retry for remote ERP', async (): Promise<void> => {
    mock.module('../src/utils/path', () => ({
      default: 'https://dev.example.test/'
    }));

    const result = await boardApi.get('/projects');

    expect(result.status).toBe(401);
    expect(requests).toHaveLength(3);
    expect(requests[1]).toBe('/dev-erp-api/auth/login');
    expect(requests[0]).toBe(requests[2]);
  });

  it('keeps dev login disabled when the flag is off', async (): Promise<void> => {
    mock.module('../src/utils/path', () => ({
      default: 'https://dev.example.test/'
    }));
    process.env.VITE_BOARD_DEV_AUTH_ENABLED = 'false';

    await boardApi.get('/projects');

    expect(requests).toHaveLength(1);
  });
});
