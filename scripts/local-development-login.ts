import type { Plugin, ResolvedConfig } from 'vite';
import type { ILocalDevelopmentLoginOptions } from './interface/local-development-login';

const loopbackHosts = new Set(['127.0.0.1', 'localhost', '[::1]']);

/** Создаёт только локальный мост к штатному входу ERP, не передавая пароль браузеру. */
export function localDevelopmentLogin(
  options: ILocalDevelopmentLoginOptions
): Plugin {
  let config: ResolvedConfig;

  return {
    name: 'local-development-login',
    apply: 'serve',
    configResolved(resolved): void {
      config = resolved;
      if (!options.enabled) return;

      const target = new URL(options.erpTarget);
      if (
        !loopbackHosts.has(target.hostname) ||
        target.protocol !== 'http:' ||
        !loopbackHosts.has(String(config.server.host)) ||
        !options.tabel ||
        !options.password
      ) {
        throw new Error(
          'Автовход требует локальный сервер, локальную ERP и настроенную тестовую учётную запись'
        );
      }
    },
    configureServer(server): void {
      if (!options.enabled) return;

      server.middlewares.use(async (request, response, next): Promise<void> => {
        if (request.url !== '/__local-development/session') {
          next();
          return;
        }

        response.setHeader('Cache-Control', 'no-store');
        const host = request.headers.host || '';
        const remote = request.socket.remoteAddress;
        const localAddress =
          remote === '127.0.0.1' ||
          remote === '::1' ||
          remote === '::ffff:127.0.0.1';
        const origin = request.headers.origin;
        const allowedOrigin = `http://${host}`;
        let localHost = false;
        try {
          localHost = loopbackHosts.has(new URL(allowedOrigin).hostname);
        } catch {
          // Некорректный Host не должен превращаться в необработанную ошибку сервера.
        }

        if (
          !localAddress ||
          !localHost ||
          (origin && origin !== allowedOrigin) ||
          request.headers['sec-fetch-site'] === 'cross-site'
        ) {
          response.statusCode = 403;
          response.end();
          return;
        }
        if (request.method !== 'POST') {
          response.statusCode = 405;
          response.end();
          return;
        }

        request.resume();
        try {
          const upstream = await fetch(
            new URL('/api/auth/login', options.erpTarget),
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                compress: 'no-compress',
                'Accept-Encoding': 'identity'
              },
              body: JSON.stringify({
                tabel: options.tabel,
                password: options.password,
                saveSession: true
              }),
              signal: AbortSignal.timeout(15000),
              redirect: 'error'
            }
          );
          const body = Buffer.from(await upstream.arrayBuffer());
          response.statusCode = upstream.status;
          response.setHeader(
            'Content-Type',
            upstream.headers.get('content-type') || 'application/json'
          );
          const cookies = upstream.headers.getSetCookie();
          if (cookies.length) response.setHeader('Set-Cookie', cookies);
          response.end(body);
        } catch {
          response.statusCode = 503;
          response.setHeader('Content-Type', 'application/json');
          response.end(
            JSON.stringify({
              message:
                'Локальная ERP ещё запускается. Повторите открытие страницы после запуска окружения.'
            })
          );
        }
      });
    }
  };
}
