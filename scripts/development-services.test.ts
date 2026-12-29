import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { loadConfigFromFile } from 'vite';
import { ref, shallowRef } from 'vue';
import { SeverityNumber } from '@opentelemetry/api-logs';
import { startPageRequest } from '../src/extensions/loader/use-page-loader';
import { getServiceTelemetryRoute } from '../src/utils/api/service-telemetry-route';

/** Исполняет настоящий модуль с env конкретной сборки и контролируемыми границами. */
function loadModule<T>(
  path: string,
  env: Record<string, string | boolean> = {},
  dependencies: Record<string, unknown> = {}
): T {
  const moduleDependencies = {
    '@/extensions/loader/use-page-loader': { startPageRequest },
    '@/utils/api/service-telemetry-route': { getServiceTelemetryRoute },
    '@/stores/permissions': {
      usePermissionsStore: (): { isLoaded: boolean } => ({ isLoaded: true })
    },
    '@/utils/api/http-request-telemetry': {
      trackedServiceFetch: (
        _route: string,
        input: RequestInfo | URL,
        init?: RequestInit
      ): Promise<Response> => fetch(input, init)
    },
    '@/telemetry/otel-logs': {
      telemetryLog: (): void => {},
      telemetryError: (): void => {}
    },
    '@opentelemetry/api-logs': { SeverityNumber },
    ...dependencies
  };

  // Vite подставляет import.meta.env при сборке; здесь проверяем обе ветки явно.
  const source = readFileSync(path, 'utf8').replaceAll(
    'import.meta.env',
    JSON.stringify(env)
  );
  const module = { exports: {} };
  const script = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true
    }
  }).outputText;

  runInNewContext(script, {
    exports: module.exports,
    module,
    require: (name: string): unknown => {
      // Не допускаем незаметного вызова реальной внешней зависимости.
      if (!(name in moduleDependencies))
        throw new Error(`Unexpected import: ${name}`);

      return moduleDependencies[name];
    },
    fetch,
    URL,
    URLSearchParams,
    window: { location: new URL('http://localhost:8080/') },
    console
  });

  return module.exports as T;
}

/** Загружает настройки без общего dev-offline, если тест не задаёт иное. */
function loadServices(
  env: Record<string, string | boolean> = {}
): typeof import('../src/utils/development-services') {
  // Окружение из локального .env не влияет на проверку значений по умолчанию.
  return loadModule<typeof import('../src/utils/development-services')>(
    'src/utils/development-services.ts',
    env
  );
}

/** Сигнализирует любую попытку работы с отключённой зависимостью. */
function unexpectedCall(): never {
  throw new Error('Disabled service was called');
}

/** Загружает HTTP-обёртки с настоящим fetch и изолированной ERP-сессией. */
function loadBoard(
  enabled: boolean,
  baseUrl = 'http://127.0.0.1:1'
): typeof import('../src/utils/api/board-api').boardApi {
  // Guards остаются отдельной проверяемой политикой; этот тест проверяет транспорт.
  return loadModule<typeof import('../src/utils/api/board-api')>(
    'src/utils/api/board-api.ts',
    { DEV: true, VITE_BOARD_SERVICE_URL: baseUrl },
    {
      '@/utils/development-services': { IS_BOARD_SERVICE_ENABLED: enabled },
      '@/utils/permissions/permission-policies': { PROJECTS_PERMISSIONS: {} },
      '@/utils/permissions/permission-request-guard': {
        guardPermissionRequest: (): null => null
      },
      '@/utils/permissions/board-request-action': {
        getBoardRequestAction: (): string => 'view'
      },
      '@/stores/auth': {
        useAuthStore: (): object => ({ _sessionRevision: 1 })
      },
      '@/utils/path': { __esModule: true, default: 'http://localhost:5000/' }
    }
  ).boardApi;
}

describe('development service switches', () => {
  it('requests readable ERP responses before opening local card and board links', async (): Promise<void> => {
    // Проверяем настройки запуска без обращения к реальному серверу.
    const loaded = await loadConfigFromFile(
      { command: 'serve', mode: 'development' },
      resolve('vite.config.mjs')
    );
    const proxy = loaded?.config.server?.proxy?.['/dev-erp-api'];

    if (!proxy || typeof proxy === 'string') {
      throw new Error('Не найдены настройки локального подключения к СЭП');
    }

    // WebKit отклоняет ответ с нестандартным Content-Encoding до чтения JSON.
    expect(proxy.headers?.compress).toBe('no-compress');
    expect(proxy.rewrite?.('/dev-erp-api/api/users/get/table/config/1')).toBe(
      '/api/users/get/table/config/1'
    );
    expect(proxy.rewrite?.('/dev-erp-api/auth/login')).toBe('/api/auth/login');
  });

  it('allows planning reads without project permission and retains card/write guards', async (): Promise<void> => {
    const requests: string[] = [];
    const board = loadModule<typeof import('../src/utils/api/board-api')>(
      'src/utils/api/board-api.ts',
      { DEV: false, VITE_BOARD_SERVICE_URL: 'http://board.invalid' },
      {
        '@/utils/development-services': { IS_BOARD_SERVICE_ENABLED: true },
        '@/utils/permissions/permission-policies': {
          EXECUTOR_PLANNING_VIEW_POLICY: 'planning',
          PROJECTS_PERMISSIONS: {
            view: 'project-view',
            update: 'project-update'
          }
        },
        '@/utils/permissions/permission-request-guard': {
          guardPermissionRequest: (policy: unknown): object | null =>
            policy === 'planning'
              ? null
              : { ok: false, status: 403, data: null }
        },
        '@/utils/permissions/board-request-action': {
          getBoardRequestAction: (method: string): string =>
            method === 'PUT' ? 'update' : 'view'
        },
        '@/stores/auth': {
          useAuthStore: (): object => ({ _sessionRevision: 1 })
        },
        '@/utils/path': { __esModule: true, default: 'http://localhost:5000/' },
        '@/utils/api/http-request-telemetry': {
          trackedServiceFetch: async (
            _route: string,
            url: string
          ): Promise<Response> => {
            requests.push(url);
            return Response.json([]);
          }
        }
      }
    ).boardApi;

    expect((await board.get('/tasks/by-executor?erpUserId=71')).status).toBe(
      200
    );
    expect(
      (await board.get('/tasks/executor-workload?erpUserIds=71')).status
    ).toBe(200);
    for (const path of [
      '/projects',
      '/tasks/personal',
      '/tasks/1',
      '/tasks/by-executor/other',
      '/tasks/executor-workload-extra'
    ]) {
      expect((await board.get(path)).status).toBe(403);
    }
    expect(
      (await board.put('/tasks/1', { startDate: '2026-11-09T08:00:00Z' }))
        .status
    ).toBe(403);
    expect((await board.put('/tasks/by-executor', {})).status).toBe(403);
    expect(requests).toHaveLength(2);
  });

  it('preserves defaults and ignores new flags in production', () => {
    expect(loadServices({ DEV: true }).IS_BOARD_SERVICE_ENABLED).toBe(true);
    const production = loadServices({
      DEV: false,
      VITE_DEV_EXTERNAL_SERVICES_ENABLED: 'false',
      VITE_BOARD_SERVICE_ENABLED: 'false',
      VITE_FILE_SERVICE_ENABLED: 'false'
    });
    expect(production.IS_BOARD_SERVICE_ENABLED).toBe(true);
    expect(production.IS_FILE_SERVICE_ENABLED).toBe(true);
  });

  it('makes the master switch override individual true values', () => {
    const services = loadServices({
      DEV: true,
      VITE_DEV_EXTERNAL_SERVICES_ENABLED: 'false',
      VITE_BOARD_SERVICE_ENABLED: 'true'
    });
    expect(services.IS_BOARD_SERVICE_ENABLED).toBe(false);
    expect(services.IS_FILE_SERVICE_ENABLED).toBe(false);
    expect(services.IS_CALENDAR_SERVICE_ENABLED).toBe(false);
    expect(services.IS_KNOWLEDGE_BASE_SERVICE_ENABLED).toBe(false);
    const notifications = loadModule<
      typeof import('../src/utils/notification-service')
    >(
      'src/utils/notification-service.ts',
      { DEV: true, VITE_NOTIFICATION_SERVICE_ENABLED: 'true' },
      { '@/utils/development-services': services }
    );
    expect(notifications.IS_NOTIFICATION_SERVICE_ENABLED).toBe(false);
  });

  it('disables one service independently and preserves the old notification flag', () => {
    const services = loadServices({
      DEV: true,
      VITE_BOARD_SERVICE_ENABLED: '0'
    });
    expect(services.IS_BOARD_SERVICE_ENABLED).toBe(false);
    expect(services.IS_FILE_SERVICE_ENABLED).toBe(true);
    const notifications = loadModule<
      typeof import('../src/utils/notification-service')
    >(
      'src/utils/notification-service.ts',
      { DEV: false, VITE_NOTIFICATION_SERVICE_ENABLED: 'false' },
      { '@/utils/development-services': services }
    );
    expect(notifications.IS_NOTIFICATION_SERVICE_ENABLED).toBe(false);
  });

  it('blocks every board HTTP method before fetch, including writes and dev login', async () => {
    const board = loadBoard(false);
    for (const result of await Promise.all([
      board.get('/projects'),
      board.post('/projects', { name: 'Do not create' }),
      board.put('/projects/1', {}),
      board.patch('/projects/1', {}),
      board.delete('/projects/1')
    ])) {
      expect(result).toEqual({ ok: false, status: 503, data: null });
    }
  });

  it('keeps notifications empty and refuses settings writes without calling either API', async () => {
    const api = loadModule<typeof import('../src/api/notification-api')>(
      'src/api/notification-api.ts',
      {},
      {
        '@/utils/notification-service': {
          IS_NOTIFICATION_SERVICE_ENABLED: false
        },
        '@/utils/api/notification-api': {
          __esModule: true,
          default: {
            get: unexpectedCall,
            post: unexpectedCall,
            patch: unexpectedCall
          }
        },
        '@/utils/api/server-api': {
          __esModule: true,
          default: { post: unexpectedCall }
        }
      }
    ).default();
    expect(await api.fetchNotifications()).toEqual([]);
    expect(await api.fetchUnreadCount()).toEqual({ count: 0 });
    expect(await api.fetchUserSettings(1)).toBeNull();
    expect(await api.enrichNotifications([])).toEqual([]);
    expect(await api.markAsRead('test')).toEqual({ success: false });
    expect(await api.markAllAsRead()).toEqual({
      success: false,
      affectedCount: 0
    });
    await expect(
      api.createUserSettings({ userId: 1, settings: {} })
    ).rejects.toThrow('отключён');
    await expect(api.updateUserSettings(1, { settings: {} })).rejects.toThrow(
      'отключён'
    );
  });

  it('blocks calendar reads and writes before checking permissions or calling fetch', async () => {
    const calendar = loadModule<typeof import('../src/utils/api/calendar-api')>(
      'src/utils/api/calendar-api.ts',
      {},
      {
        '@/utils/development-services': { IS_CALENDAR_SERVICE_ENABLED: false },
        '@/utils/permissions/permission-policies': {},
        '@/utils/permissions/permission-request-guard': {
          guardPermissionRequest: unexpectedCall
        }
      }
    ).calendarApi;
    for (const result of await Promise.all([
      calendar.get('/events'),
      calendar.post('/events', {}),
      calendar.patch('/events/1', {}),
      calendar.delete('/events/1')
    ])) {
      expect(result).toEqual({ ok: false, status: 503, data: null });
    }
  });

  it('keeps knowledge-base health, sessions and writes local when disabled', async () => {
    const knowledgeBase = loadModule<
      typeof import('../src/utils/api/knowledge-base-api')
    >(
      'src/utils/api/knowledge-base-api.ts',
      {},
      {
        '@/utils/development-services': {
          IS_KNOWLEDGE_BASE_SERVICE_ENABLED: false
        }
      }
    ).knowledgeBaseApi;
    for (const result of await Promise.all([
      knowledgeBase.getHealth(),
      knowledgeBase.getRealtimeSession(),
      knowledgeBase.getDocuments(),
      knowledgeBase.updateDocument(1, { title: 'Do not save' })
    ])) {
      expect(result).toEqual({ ok: false, status: 503, data: null });
    }
  });

  it('does not create the board menu socket, focus listeners or polling timers', () => {
    const connection = loadModule<
      typeof import('../src/views/TaskBoard/composables/useTaskActivityConnection')
    >(
      'src/views/TaskBoard/composables/useTaskActivityConnection.ts',
      {},
      {
        '@/utils/development-services': { IS_BOARD_SERVICE_ENABLED: false },
        vue: { onUnmounted: unexpectedCall, watch: unexpectedCall },
        'socket.io-client': { io: unexpectedCall },
        '@/stores/auth': { useAuthStore: unexpectedCall },
        '@/stores/permissions': { usePermissionsStore: unexpectedCall },
        '@/stores/task-activity': { useTaskActivityStore: unexpectedCall }
      }
    );
    expect(connection.useTaskActivityConnection()).toBeUndefined();
  });

  it('does not create a reconnecting board socket when connect or joinBoard is called', () => {
    const connection = loadModule<
      typeof import('../src/views/TaskBoard/composables/useBoardSocket')
    >(
      'src/views/TaskBoard/composables/useBoardSocket.ts',
      {},
      {
        '@/utils/development-services': { IS_BOARD_SERVICE_ENABLED: false },
        vue: {
          ref,
          shallowRef,
          onUnmounted: (): void => {},
          watch: (): void => {}
        },
        'socket.io-client': { io: unexpectedCall },
        '@/stores/auth': {
          useAuthStore: (): object => ({ _sessionRevision: 1 })
        }
      }
    ).useBoardSocket();
    connection.connect();
    connection.joinBoard(1);
    expect(connection.socket.value).toBeNull();
    expect(connection.connectionState.value).toBe('disconnected');
  });

  it('uses image fallbacks but preserves data and blob previews', () => {
    const images = loadModule<typeof import('../src/utils/image-source')>(
      'src/utils/image-source.ts',
      {},
      {
        './development-services': { IS_FILE_SERVICE_ENABLED: false },
        './file-source': { getFileReadUrl: unexpectedCall },
        '@pksep/zod-shared': { isImage: unexpectedCall }
      }
    );
    expect(images.getImageSource('avatar.jpg')).toBeNull();
    expect(
      images.getImageSource('http://localhost:9000/sep-local/avatar.jpg')
    ).toBeNull();
    expect(images.getImageSource('blob:local')).toBe('blob:local');
    expect(images.getImageSource('data:image/png;base64,AA==')).toBe(
      'data:image/png;base64,AA=='
    );
  });

  it('skips storage HEAD/GET and keeps local file previews', async () => {
    const files = loadModule<typeof import('../src/extensions/file/use-file')>(
      'src/extensions/file/use-file.ts',
      {},
      {
        '@/utils/development-services': { IS_FILE_SERVICE_ENABLED: false },
        '@/utils/file-source': { getFileReadUrl: unexpectedCall },
        '@/stores/file-availability': {
          useFileAvailabilityStore: unexpectedCall
        },
        '@/utils/api/image-api': {
          __esModule: true,
          default: { get: unexpectedCall, head: unexpectedCall }
        },
        '@pksep/reqi': {},
        './file-load-cache': { __esModule: true, default: (): object => ({}) }
      }
    ).default();
    expect(
      await files.getLoadFile(
        'http://localhost:9000/sep-local/avatar.jpg',
        'img'
      )
    ).toBeNull();
    expect(await files.getLoadFile('blob:local', 'img')).toBe('blob:local');
    expect(await files.getFileSize('avatar.jpg')).toBeNull();
    expect(await files.getFileSize('blob:local')).toBeNull();
    await files.downloadFile('avatar.jpg');
  });

  it.skipIf(!process.env.DEV_SERVICES_SIM_URL)(
    'preserves enabled board HTTP against the local Postman simulation',
    async () => {
      const board = loadBoard(
        true,
        `${process.env.DEV_SERVICES_SIM_URL}/board`
      );
      const result = await board.get('/projects');
      expect(result.ok).toBe(true);
      expect(result.status).toBe(200);
      expect(result.data).toEqual([]);
    }
  );
});
