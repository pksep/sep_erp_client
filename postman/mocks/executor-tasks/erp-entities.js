// Синтетический ответ существующего POST /detal/one; реальные данные не используются.
const http = require('node:http');

/** Возвращает актуальную картинку и обозначение прикреплённой детали. */
function respond(req, res) {
  res.setHeader('Content-Type', 'application/json');
  if (req.url !== '/detal/one') {
    res.writeHead(501).end(JSON.stringify({ message: 'Endpoint not modeled' }));
    return;
  }

  res.end(
    JSON.stringify({
      id: 17,
      designation: 'АКТ-17',
      ava_path: '/images/actual-detail.png'
    })
  );
}

http.createServer(respond).listen(process.env.PORT);
