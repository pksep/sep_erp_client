const http = require('node:http');

// Контракт GET /projects: board_server; пустой список доступных проектов.
http.createServer((request, response) => {
  response.setHeader('Content-Type', 'application/json');
  if (request.method === 'GET' && request.url === '/projects') {
    response.end('[]');
    return;
  }
  response.statusCode = 501;
  response.end(JSON.stringify({ message: 'Endpoint not modeled' }));
}).listen(process.env.PORT);
