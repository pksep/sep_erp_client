import { logs, SeverityNumber } from '@opentelemetry/api-logs';
import { resourceFromAttributes } from '@opentelemetry/resources';
import {
  BatchLogRecordProcessor,
  LoggerProvider
} from '@opentelemetry/sdk-logs';
import {
  ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION
} from '@opentelemetry/semantic-conventions';
import type {
  ITelemetryRateWindow,
  TelemetryAttributes,
  TelemetryRouteProvider
} from '@/telemetry/interface/otel-logs.interface';
import {
  ErpLogExporter,
  resolveErpTelemetryEndpoint
} from '@/telemetry/erp-log-exporter';
import PATH_TO_SERVER from '@/utils/path';

const RATE_WINDOW_MS = 30_000;
const MAX_EVENTS_PER_WINDOW = 5;
const MAX_RATE_KEYS = 100;
const rateWindows = new Map<string, ITelemetryRateWindow>();
const seenErrors = new WeakSet<object>();
const knownErrorTypes = new Set([
  'Error',
  'TypeError',
  'RangeError',
  'ReferenceError',
  'SyntaxError',
  'URIError',
  'AbortError',
  'HttpError',
  'ServerError',
  'ClientError'
]);
const knownApiResources = new Set([
  'actions',
  'actions-chain',
  'assemble',
  'auth',
  'authorization',
  'cbed',
  'comments',
  'companies',
  'contacts',
  'deficits',
  'deliveries',
  'detal',
  'documents',
  'equipment',
  'excel-exports',
  'exclusion',
  'expenditure',
  'external',
  'instrument',
  'inventary',
  'marks',
  'material',
  'metaloworking',
  'movement-object',
  'moving',
  'neo4j',
  'online-board',
  'operation',
  'planning',
  'product',
  'production-model',
  'production-task',
  'rack',
  'roles',
  'sclad',
  'settings',
  'shipments',
  'specification',
  'stock-order',
  'supply',
  'tech-process',
  'users',
  'waybill'
]);

let routeProvider: TelemetryRouteProvider | undefined;
let isInstalled = false;
let provider: LoggerProvider | undefined;
let exporter: ErpLogExporter | undefined;

const endpoint = resolveErpTelemetryEndpoint(PATH_TO_SERVER);

if (import.meta.env.VITE_OTEL_LOGS_ENABLED !== 'false' && endpoint) {
  try {
    exporter = new ErpLogExporter(endpoint.href);

    provider = new LoggerProvider({
      resource: resourceFromAttributes({
        [ATTR_SERVICE_NAME]: 'sep-erp-client',
        [ATTR_SERVICE_VERSION]: import.meta.env.VITE_APP_VERSION || 'local',
        [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]:
          import.meta.env.VITE_APP_ENV || 'development',
        'service.namespace': 'erp',
        'app.component': 'web'
      }),
      processors: [
        new BatchLogRecordProcessor({
          exporter,
          scheduledDelayMillis: 3000,
          maxExportBatchSize: 50,
          maxQueueSize: 512,
          exportTimeoutMillis: 5000
        })
      ]
    });

    logs.setGlobalLoggerProvider(provider);
  } catch {
    // Неверная настройка SDK отключает только логирование.
    provider = undefined;
  }
}

export const isTelemetryEnabled = provider !== undefined;

/** Возобновляет отправку после успешного входа с новой ERP-сессией. */
export const resumeTelemetryAfterLogin = (): void => {
  exporter?.resumeAfterLogin();
};

const logger = logs.getLogger('sep-erp-client');

/** Узнаёт запрос самого экспортёра, чтобы не менять UI при сбое gateway. */
export const isTelemetryExportRequest = (input: RequestInfo | URL): boolean => {
  if (!endpoint) return false;

  try {
    const rawUrl = input instanceof Request ? input.url : String(input);
    const requestUrl = new URL(rawUrl, window.location.href);

    return (
      requestUrl.origin === endpoint.origin &&
      requestUrl.pathname === endpoint.pathname
    );
  } catch {
    return false;
  }
};

/** Возвращает безопасный шаблон маршрута приложения. */
const getAppRoute = (): string => {
  // Vue Router отдаёт шаблон с параметрами, а не фактический URL пользователя.
  return routeProvider?.() || '/unknown';
};

/** Ограничивает повторяющиеся события и число ключей в памяти браузера. */
const shouldEmit = (
  eventName: string,
  attributes: TelemetryAttributes
): boolean => {
  // Ключ содержит только заранее выбранные диагностические признаки.
  const key = [
    eventName,
    attributes['app.route'] || getAppRoute(),
    attributes['http.route'] || '',
    attributes['socket.service'] || '',
    attributes['exception.type'] || '',
    attributes['http.response.status_code'] || ''
  ].join('|');
  const now = Date.now();
  const current = rateWindows.get(key);

  if (!current || now >= current.expiresAt) {
    if (!current && rateWindows.size >= MAX_RATE_KEYS) rateWindows.clear();

    rateWindows.set(key, { count: 1, expiresAt: now + RATE_WINDOW_MS });

    return true;
  }

  if (current.count >= MAX_EVENTS_PER_WINDOW) return false;

  current.count += 1;

  return true;
};

/** Отправляет одно безопасное диагностическое событие через OpenTelemetry Logs. */
export const telemetryLog = (
  severityNumber: SeverityNumber,
  eventName: string,
  message: string,
  attributes: TelemetryAttributes = {}
): void => {
  // Без настройки gateway приложение работает без фоновых запросов логирования.
  if (!provider || !shouldEmit(eventName, attributes)) return;

  logger.emit({
    severityNumber,
    severityText: SeverityNumber[severityNumber],
    body: message,
    attributes: {
      ...attributes,
      'event.name': eventName,
      'app.route': getAppRoute()
    }
  });
};

/** Сразу отправляет критический сбой запуска без текста исключения и stack. */
export const telemetryFatal = (eventName: string, message: string): void => {
  if (!provider) return;

  // Событие проходит ту же очистку и ограничение частоты, что и остальные логи.
  telemetryLog(SeverityNumber.FATAL, eventName, message);

  // При неуспешном запуске не ждём обычного интервала batch processor.
  void provider.forceFlush().catch(() => {
    // Недоступность ERP не должна менять обработку исходного сбоя.
  });
};

/** Возвращает только известный тип ошибки, не раскрывая сообщение или stack. */
const getErrorType = (error: unknown): string => {
  // Имя ошибки может быть задано приложением, поэтому допускаем лишь известные типы.
  if (!(error instanceof Error) || !knownErrorTypes.has(error.name)) {
    return 'Error';
  }

  return error.name;
};

/** Записывает ошибку один раз для одного объекта исключения. */
export const telemetryError = (
  eventName: string,
  error: unknown,
  attributes: TelemetryAttributes = {}
): void => {
  if (!provider) return;

  // Одна ошибка не дублируется между Reqi, Vue и глобальным обработчиком.
  if (typeof error === 'object' && error !== null) {
    if (seenErrors.has(error)) return;

    seenErrors.add(error);
  }

  telemetryLog(SeverityNumber.ERROR, eventName, 'Client error', {
    'exception.type': getErrorType(error),
    ...attributes
  });
};

/** Устанавливает обработчик необработанных ошибок браузера. */
export const installGlobalErrorTelemetry = (
  getRoute: TelemetryRouteProvider
): void => {
  // Повторный вызов не должен добавлять дополнительные обработчики.
  if (isInstalled) return;

  routeProvider = getRoute;

  if (!provider) return;

  window.addEventListener('error', event => {
    // Текст ошибки и stack могут содержать данные пользователя: их не отправляем.
    telemetryError('browser.error', event.error, {
      'code.lineno': event.lineno || 0,
      'code.column': event.colno || 0
    });
  });

  // Браузерный BatchLogRecordProcessor сам сбрасывает очередь при скрытии страницы.
  isInstalled = true;
};

/** Строит обобщённый шаблон API-маршрута без query и значений параметров. */
export const toApiRouteTemplate = (url: string): string => {
  // Сохраняем только известное имя ресурса; остальные значения всегда скрыты.
  const segments = url.split(/[?#]/, 1)[0].split('/').filter(Boolean);
  const resource = knownApiResources.has(segments[0])
    ? segments[0]
    : ':resource';
  const parameters = segments.slice(1).map(() => ':segment');

  return ['/api', resource, ...parameters].join('/');
};
