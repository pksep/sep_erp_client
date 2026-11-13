const boardRoutes = [
  '/projects',
  '/projects/reorder',
  '/projects/check-prefix/:prefix',
  '/projects/:id',
  '/projects/:id/favorite',
  '/projects/:id/gantt',
  '/projects/:id/boards',
  '/projects/:id/boards/reorder',
  '/boards/:id',
  '/boards/:id/restore',
  '/boards/:id/tasks',
  '/boards/:id/columns',
  '/boards/:id/columns/reorder',
  '/columns/:id',
  '/columns/:id/tasks',
  '/tasks/executor-workload',
  '/tasks/time-report',
  '/tasks/by-executor',
  '/tasks/personal',
  '/tasks/:id',
  '/tasks/:id/history',
  '/tasks/:id/time-entries',
  '/tasks/:id/subtasks',
  '/tasks/:id/move',
  '/tasks/:id/restore',
  '/tasks/:id/attachments/presign',
  '/tasks/:id/attachments/confirm',
  '/tasks/:id/attachments/:attachmentId',
  '/activity/task-feed',
  '/activity/task-feed/counts',
  '/activity/task-feed/read'
];

const notificationRoutes = [
  '/notifications',
  '/notifications/unread-count',
  '/notifications/read-all',
  '/notifications/settings',
  '/notifications/settings/:userId',
  '/notifications/:id/read'
];

/** Возвращает только известный шаблон, исключая ID, поисковые строки и query. */
export const getServiceTelemetryRoute = (
  service: string,
  path: string,
  baseUrl?: string
): string => {
  try {
    let pathname = /^https?:\/\//i.test(path) ? new URL(path).pathname : path;

    if (baseUrl && /^https?:\/\//i.test(path)) {
      const base = new URL(baseUrl, 'https://telemetry.invalid');
      const basePath = base.pathname.replace(/\/+$/, '');

      if (
        /^https?:\/\//i.test(baseUrl) &&
        new URL(path).origin !== base.origin
      ) {
        return service;
      }

      if (
        basePath &&
        (pathname === basePath || pathname.startsWith(`${basePath}/`))
      ) {
        pathname = pathname.slice(basePath.length);
      }
    }

    const clean = pathname
      .split(/[?#]/, 1)[0]
      .replace(/^\/api(?=\/|$)/, '')
      .replace(/\/+$/, '');
    const segments = clean.split('/');
    const templates =
      service === '/board-api'
        ? boardRoutes
        : service === '/notification-api'
          ? notificationRoutes
          : [];
    // Статические маршруты расположены раньше вариантов с параметрами.
    const template = templates.find(candidate => {
      const expected = candidate.split('/');

      return (
        expected.length === segments.length &&
        expected.every((segment, index) =>
          segment.startsWith(':')
            ? segments[index].length > 0
            : segment === segments[index]
        )
      );
    });

    return template ? `${service}${template}` : service;
  } catch {
    return service;
  }
};
