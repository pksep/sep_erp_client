import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { createServer as createHttpServer, type Server } from 'node:http';
import { createServer, type ViteDevServer } from 'vite';
import { localDevelopmentLogin } from './local-development-login';

/** Возвращает адрес реально открытого тестового порта. */
function address(server: Server): string {
  const bound = server.address();
  if (!bound || typeof bound === 'string')
    throw new Error('Test server is not listening');

  return `http://127.0.0.1:${bound.port}`;
}

describe('local development login bridge', () => {
  let upstream: Server;
  let server: Server;
  let vite: ViteDevServer;
  let requests = 0;
  let receivedBody = '';
  let receivedPath = '';

  beforeAll(async (): Promise<void> => {
    upstream = createHttpServer(async (request, response): Promise<void> => {
      requests += 1;
      receivedPath = request.url || '';
      const chunks: Buffer[] = [];
      for await (const chunk of request) chunks.push(Buffer.from(chunk));
      receivedBody = Buffer.concat(chunks).toString();
      response.writeHead(201, {
        'Content-Type': 'application/json',
        'Set-Cookie': [
          'access_token=test; HttpOnly; Path=/',
          'refresh_token=test; HttpOnly; Path=/'
        ]
      });
      response.end(
        JSON.stringify({ id: 1, role: { id: 1 }, login: 'Local tester' })
      );
    });
    await new Promise<void>(resolve =>
      upstream.listen(0, '127.0.0.1', resolve)
    );
    vite = await createServer({
      configFile: false,
      server: { host: '127.0.0.1', middlewareMode: true, watch: null },
      plugins: [
        localDevelopmentLogin({
          enabled: true,
          erpTarget: address(upstream),
          tabel: '001',
          password: 'test-only-secret'
        })
      ]
    });
    server = createHttpServer(vite.middlewares);
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  });

  afterAll(async (): Promise<void> => {
    server?.closeAllConnections();
    upstream?.closeAllConnections();
    await Promise.all([
      new Promise<void>(resolve => server?.close(() => resolve())),
      new Promise<void>(resolve => upstream?.close(() => resolve())),
      vite?.close()
    ]);
  });

  it('uses the canonical ERP login and returns its real session cookies', async (): Promise<void> => {
    const response = await fetch(
      `${address(server)}/__local-development/session`,
      {
        method: 'POST',
        headers: {
          origin: address(server),
          'Content-Type': 'application/json'
        },
        body: '{}'
      }
    );
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      id: 1,
      role: { id: 1 },
      login: 'Local tester'
    });
    expect(receivedPath).toBe('/api/auth/login');
    expect(JSON.parse(receivedBody)).toEqual({
      tabel: '001',
      password: 'test-only-secret',
      saveSession: true
    });
    expect(response.headers.getSetCookie()).toHaveLength(2);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });

  it.each([
    { origin: 'https://external.example' },
    { 'sec-fetch-site': 'cross-site' },
    { host: 'external.example' }
  ])(
    'refuses requests from another site: %j',
    async (headers): Promise<void> => {
      const previous = requests;
      const response = await fetch(
        `${address(server)}/__local-development/session`,
        { method: 'POST', headers }
      );
      expect(response.status).toBe(403);
      expect(requests).toBe(previous);
    }
  );

  it('does not create a session through GET', async (): Promise<void> => {
    const previous = requests;
    const response = await fetch(
      `${address(server)}/__local-development/session`
    );
    expect(response.status).toBe(405);
    expect(requests).toBe(previous);
  });

  it.each([
    { target: 'https://remote.example', host: '127.0.0.1' },
    { target: 'http://127.0.0.1:5000', host: '0.0.0.0' }
  ])(
    'refuses a remotely accessible configuration: %j',
    async ({ target, host }): Promise<void> => {
      await expect(
        createServer({
          configFile: false,
          server: { host, middlewareMode: true, watch: null },
          plugins: [
            localDevelopmentLogin({
              enabled: true,
              erpTarget: target,
              tabel: '001',
              password: 'test-only-secret'
            })
          ]
        })
      ).rejects.toThrow('Автовход требует');
    }
  );
});
