import { expect, test } from 'bun:test';
import { getServiceTelemetryRoute } from '../src/utils/api/service-telemetry-route';

test.each([
  [
    '/board-api',
    '/columns/2424/tasks?search=secret#name',
    '/board-api/columns/:id/tasks'
  ],
  [
    '/board-api',
    '/tasks/executor-workload?date=private',
    '/board-api/tasks/executor-workload'
  ],
  [
    '/board-api',
    '/projects/check-prefix/private-value',
    '/board-api/projects/check-prefix/:prefix'
  ],
  [
    '/board-api',
    '/tasks/7/attachments/private-uuid',
    '/board-api/tasks/:id/attachments/:attachmentId'
  ],
  [
    '/notification-api',
    'https://notify.example/api/notifications/?offset=20',
    '/notification-api/notifications'
  ],
  [
    '/notification-api',
    '/api/notifications/unread-count',
    '/notification-api/notifications/unread-count'
  ],
  [
    '/notification-api',
    '/api/notifications/private-uuid/read',
    '/notification-api/notifications/:id/read'
  ],
  [
    '/notification-api',
    '/api/notifications/settings/123',
    '/notification-api/notifications/settings/:userId'
  ],
  ['/notification-api', '/api/private/search/value', '/notification-api'],
  ['/board-api', '/private-name', '/board-api'],
  ['/board-api', 'https://[invalid', '/board-api']
])('normalizes %s %s without user values', (service, path, expected): void => {
  expect(getServiceTelemetryRoute(service, path)).toBe(expected);
});

test('handles a configured reverse-proxy prefix without logging its values', (): void => {
  expect(
    getServiceTelemetryRoute(
      '/notification-api',
      'https://erp.example/notification-api/api/notifications/unread-count?private=1',
      '/notification-api/api'
    )
  ).toBe('/notification-api/notifications/unread-count');
  expect(
    getServiceTelemetryRoute(
      '/notification-api',
      'https://erp.example/notification-api/api/notifications/unread-count?private=1',
      'https://erp.example/notification-api/api'
    )
  ).toBe('/notification-api/notifications/unread-count');
  expect(
    getServiceTelemetryRoute(
      '/notification-api',
      'https://other.example/api/notifications',
      'https://erp.example/api'
    )
  ).toBe('/notification-api');
});
