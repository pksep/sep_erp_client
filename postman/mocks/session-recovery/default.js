const http = require('node:http');

// Contracts: ERP /api/auth/refresh, cookie guards in calendar/board and bearer
// guard in notifications. All credentials and profiles below are synthetic.
let mode = 'success';
let access = 'expired';
let refreshes = 0;
let writes = 0;

http
  .createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    response.setHeader('Content-Type', 'application/json');

    if (url.pathname === '/test/reset') {
      mode = url.searchParams.get('mode') || 'success';
      access = 'expired';
      refreshes = 0;
      writes = 0;
      response.end('{}');
      return;
    }

    if (url.pathname === '/test/state') {
      response.end(JSON.stringify({ refreshes, writes }));
      return;
    }

    if (request.method === 'POST' && url.pathname === '/api/auth/refresh') {
      refreshes++;
      if (mode !== 'success') {
        response.writeHead(mode === 'unavailable' ? 503 : 401);
        response.end(JSON.stringify({ message: 'Auth rejected request' }));
        return;
      }

      access = 'synthetic-renewed';
      response.setHeader(
        'Set-Cookie',
        `access_token=${access}; Path=/; HttpOnly`
      );
      response.end(JSON.stringify({ id: 42, role: { id: 2 }, token: access }));
      return;
    }

    if (
      [
        '/api/projects',
        '/api/waybill',
        '/calendar-api/events',
        '/events',
        '/board-api/projects',
        '/notification-service/api/notifications'
      ].includes(url.pathname)
    ) {
      const cookie = request.headers.cookie || '';
      const authenticated = url.pathname.startsWith('/notification-service/')
        ? request.headers.authorization === 'Bearer synthetic-renewed'
        : cookie.includes('access_token=synthetic-renewed');
      if (!authenticated) {
        response
          .writeHead(401)
          .end(JSON.stringify({ message: 'Access expired' }));
        return;
      }
      if (request.method === 'POST') {
        let body = '';
        for await (const chunk of request) body += chunk;
        if (body !== '{"id":7}') {
          response.writeHead(400).end('{"message":"Wrong replay body"}');
          return;
        }
        writes++;
      }
      response.end(JSON.stringify({ ok: true }));
      return;
    }

    response.writeHead(501).end('{"message":"Endpoint not modeled"}');
  })
  .listen(process.env.PORT);
