// Контракт: TasksController.getExecutorTasks и PersonalTaskPage из board_server.
// Данные синтетические; отбор по составу досок проверяется интеграционными тестами PostgreSQL.
const http = require('node:http');
let completed = false;

/** Возвращает страницу назначений в формате настоящего Board API. */
function respond(req, res) {
  const url = new URL(req.url, 'http://localhost');
  res.setHeader('Content-Type', 'application/json');
  if (
    url.pathname === '/__test/completed' ||
    url.pathname === '/__test/reset'
  ) {
    completed = url.pathname === '/__test/completed';
    res.end('{}');
    return;
  }
  if (url.pathname !== '/tasks/by-executor') {
    res.writeHead(501).end(JSON.stringify({ message: 'Endpoint not modeled' }));
    return;
  }

  const erpUserId = Number(url.searchParams.get('erpUserId'));
  const offset = Number(url.searchParams.get('offset'));
  if (erpUserId === 500) {
    res.writeHead(503).end(JSON.stringify({ message: 'Board unavailable' }));
    return;
  }

  const task = {
    id: erpUserId === 32 ? 200 : offset || completed ? 102 : 101,
    linkedEntity: {
      type: 'detal',
      id: 17,
      name: 'Деталь',
      designation: 'СТАР-17'
    },
    timeNormMinutes: 90,
    title:
      erpUserId === 32
        ? 'Задача другого исполнителя'
        : offset
          ? 'Подготовить документацию'
          : 'Проверить чертёж',
    description: offset ? '' : '<p>Согласовать <strong>размеры</strong></p>',
    startDate: '2026-10-21T08:00:00Z',
    dueDate: offset ? null : '2026-10-22T12:00:00Z',
    assignees: [{ userId: 7, user: { login: 'Тестовый исполнитель' } }]
  };

  // Две страницы гарантируют, что клиент не ограничивается первой порцией.
  res.end(
    JSON.stringify({
      items: [
        { task, projectId: 1, projectPrefix: 'QA', columnStatus: 'queued' }
      ],
      offset: offset + 1,
      hasMore: erpUserId === 31 && offset === 0 && !completed
    })
  );
}

http.createServer(respond).listen(process.env.PORT);
