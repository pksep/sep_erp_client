import { ExportResultCode } from '@opentelemetry/core';
import { SeverityNumber } from '@opentelemetry/api-logs';
import type { ExportResult } from '@opentelemetry/core';
import type {
  LogRecordExporter,
  ReadableLogRecord
} from '@opentelemetry/sdk-logs';
import type { IClientTelemetryEvent } from '@/telemetry/interface/erp-log-exporter.interface';
import { getClientTelemetryContext } from '@/telemetry/client-context';
import { showUnstableConnectionWarningOnce } from '@/telemetry/unstable-connection-warning';

const MAX_EVENTS = 50;
const MAX_BYTES = 64 * 1024;
const MAX_PENDING_EVENTS = 512;
const DEFAULT_RETRY_SECONDS = 2;
const MAX_TIMER_DELAY = 2 ** 31 - 1;
const encoder = new TextEncoder();
const allowedMessages = new Set([
  'Application started',
  'Client error',
  'WebSocket reconnect failed',
  'Application bootstrap failed',
  'HTTP response received',
  'HTTP request failure rate',
  'VPN assessment'
]);
const clientErrorEventNames = new Set([
  'vue.error',
  'browser.error',
  'browser.unhandled_rejection',
  'http.client.error',
  'websocket.connect_error'
]);
const allowedEventNames = new Set([
  ...clientErrorEventNames,
  'app.started',
  'app.bootstrap_failed',
  'http.client.response',
  'http.client.failure_rate',
  'websocket.reconnect_failed',
  'client.vpn_assessment'
]);
const allowedMethods = new Set([
  'GET',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'HEAD',
  'OPTIONS'
]);

/** Проверяет буквальное notRussia=true в ответе сервера. */
const hasNotRussia = (value: unknown): boolean => {
  if (typeof value !== 'object' || value === null || !('events' in value))
    return false;

  if (!Array.isArray(value.events)) return false;

  return value.events.some(
    (event: unknown): boolean =>
      typeof event === 'object' &&
      event !== null &&
      'notRussia' in event &&
      event.notRussia === true
  );
};

/** Строит endpoint на том же ERP backend, что обслуживает обычные API-запросы. */
export const resolveErpTelemetryEndpoint = (
  serverBase: string
): URL | undefined => {
  try {
    const endpoint = new URL('api/telemetry/events', serverBase);

    return ['http:', 'https:'].includes(endpoint.protocol)
      ? endpoint
      : undefined;
  } catch {
    // Некорректный адрес ERP отключает только отправку телеметрии.
    return undefined;
  }
};

/** Преобразует уровень OpenTelemetry в уровень ERP. */
const toLevel = (severity?: SeverityNumber): IClientTelemetryEvent['level'] => {
  if (severity === undefined) return 'info';

  if (severity >= SeverityNumber.FATAL) return 'fatal';
  if (severity >= SeverityNumber.ERROR) return 'error';
  if (severity >= SeverityNumber.WARN) return 'warn';
  if (severity >= SeverityNumber.INFO) return 'info';
  if (severity >= SeverityNumber.DEBUG) return 'debug';

  return 'trace';
};

/** Выбирает только безопасные, заранее определённые поля записи. */
export const toClientTelemetryEvent = (
  record: ReadableLogRecord
): IClientTelemetryEvent | undefined => {
  const attributes = record.attributes;
  const name = attributes['event.name'];

  // Принимаем только известные события собственного логгера приложения.
  if (
    record.instrumentationScope.name !== 'sep-erp-client' ||
    typeof name !== 'string' ||
    !allowedEventNames.has(name)
  ) {
    return undefined;
  }

  const event: IClientTelemetryEvent = {
    name,
    level: toLevel(record.severityNumber),
    ...getClientTelemetryContext()
  };
  const message = record.body;
  const route = attributes['http.route'] || attributes['app.route'];
  const method = attributes['http.request.method'];
  const status = attributes['http.response.status_code'];
  const duration = attributes.duration_ms;
  const totalRequests = attributes['http.total_requests'];
  const failedRequests = attributes['http.failed_requests'];
  const failureRate = attributes['http.failure_rate'];
  const windowMs = attributes['http.window_ms'];
  const requestId = attributes['http.request_id'];
  const stack = attributes['exception.stacktrace'];
  const exceptionType = attributes['exception.type'];
  const vueComponent = attributes['vue.component'];
  const socketService = attributes['socket.service'];
  const geoTimeZone = attributes['geo.time_zone'];
  const geoStatus = attributes['geo.status'];
  const vpnUsed = attributes['vpn.used'];
  const latitude = attributes['geo.latitude'];
  const longitude = attributes['geo.longitude'];
  const traceId = record.spanContext?.traceId;

  // Текст ошибок ограничен контрактом; сервер очищает секреты и query перед записью.
  if (clientErrorEventNames.has(name)) {
    event.message =
      (typeof message === 'string' ? message.trim().slice(0, 2048) : '') ||
      'Client error';

    if (typeof stack === 'string' && stack.trim()) {
      event.stack = stack.trim().slice(0, 8192);
    }

    // Сохраняем выбранные имена отдельно от текста, без произвольных атрибутов.
    if (
      typeof exceptionType === 'string' &&
      /^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(exceptionType)
    ) {
      event.exceptionType = exceptionType;
    }

    if (
      name === 'vue.error' &&
      typeof vueComponent === 'string' &&
      /^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(vueComponent)
    ) {
      event.vueComponent = vueComponent;
    }

    if (
      name === 'websocket.connect_error' &&
      socketService === 'notifications'
    ) {
      event.socketService = socketService;
    }
  } else if (typeof message === 'string' && allowedMessages.has(message)) {
    event.message = message;
  }

  // Неизвестные атрибуты и URL с query по-прежнему не включаются в маршрут.
  if (
    name !== 'http.client.failure_rate' &&
    typeof route === 'string' &&
    /^\/[a-zA-Z0-9_/.:-]{0,2047}$/.test(route)
  ) {
    event.route = route;
  }
  if (typeof method === 'string' && allowedMethods.has(method)) {
    event.method = method as IClientTelemetryEvent['method'];
  }
  if (
    typeof status === 'number' &&
    Number.isInteger(status) &&
    status >= 100 &&
    status <= 599
  ) {
    event.status = status;
  }
  if (
    typeof duration === 'number' &&
    Number.isFinite(duration) &&
    duration >= 0 &&
    duration <= 86400000
  ) {
    event.duration = duration;
  }
  // Дополнительные интервалы не создают новых событий и не меняют failure rate.
  if (name === 'http.client.response' || name === 'http.client.error') {
    for (const [field, attribute] of [
      ['serverDuration', 'http.server.duration_ms'],
      ['authDuration', 'http.auth.duration_ms']
    ] as const) {
      const value = attributes[attribute];

      if (
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 0 &&
        value <= 86400000
      ) {
        event[field] = value;
      }
    }
  }
  // Агрегатные поля принимаем только у известного события и в заданных границах.
  if (name === 'http.client.failure_rate') {
    if (
      typeof totalRequests === 'number' &&
      Number.isSafeInteger(totalRequests) &&
      totalRequests >= 1 &&
      typeof failedRequests === 'number' &&
      Number.isSafeInteger(failedRequests) &&
      failedRequests >= 0 &&
      failedRequests <= totalRequests &&
      typeof failureRate === 'number' &&
      Number.isFinite(failureRate) &&
      failureRate >= 0 &&
      failureRate <= 1 &&
      typeof windowMs === 'number' &&
      Number.isInteger(windowMs) &&
      windowMs >= 1 &&
      windowMs <= 86400000
    ) {
      event.totalRequests = totalRequests;
      event.failedRequests = failedRequests;
      event.failureRate = failureRate;
      event.windowMs = windowMs;
    } else {
      return undefined;
    }
  }
  if (
    typeof requestId === 'string' &&
    /^[a-zA-Z0-9_.:-]{1,128}$/.test(requestId)
  ) {
    event.requestId = requestId;
  }
  if (typeof traceId === 'string' && /^[a-fA-F0-9]{32}$/.test(traceId)) {
    event.traceId = traceId;
  }
  if (name === 'client.vpn_assessment') {
    if (
      typeof geoTimeZone === 'string' &&
      geoTimeZone.length <= 64 &&
      /^[A-Za-z_+-]+(?:\/[A-Za-z0-9_+-]+){0,2}$/.test(geoTimeZone)
    ) {
      event.geoTimeZone = geoTimeZone;
    }
    if (
      geoStatus === 'granted' ||
      geoStatus === 'denied' ||
      geoStatus === 'unavailable' ||
      geoStatus === 'timeout' ||
      geoStatus === 'error'
    ) {
      event.geoStatus = geoStatus;
    }
    if (typeof vpnUsed === 'boolean') event.vpnUsed = vpnUsed;
    if (
      geoStatus === 'granted' &&
      typeof latitude === 'number' &&
      Number.isFinite(latitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      typeof longitude === 'number' &&
      Number.isFinite(longitude) &&
      longitude >= -180 &&
      longitude <= 180
    ) {
      event.latitude = latitude;
      event.longitude = longitude;
    }
  }

  return event;
};

/** Считывает Retry-After сервера в секундах или как HTTP-date. */
const retryDelay = (header: string | null): number => {
  const seconds = header === null ? NaN : Number(header);

  if (Number.isFinite(seconds) && seconds >= 0) {
    return seconds * 1000;
  }

  const date = header === null ? NaN : Date.parse(header);

  return Number.isFinite(date)
    ? Math.max(date - Date.now(), 0)
    : DEFAULT_RETRY_SECONDS * 1000;
};

/** Отправляет JSON batches в ERP без повторной инструментализации fetch. */
export class ErpLogExporter implements LogRecordExporter {
  private retryAfter = 0;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;
  private pendingBatches: IClientTelemetryEvent[][] = [];
  private pendingEventCount = 0;
  private sending: Promise<void> | undefined;
  private unauthorized = false;
  private stopped = false;
  private sessionGeneration = 0;

  constructor(private readonly endpoint: string) {}

  /** Передаёт не более 50 событий и 64 КиБ на запрос. */
  export(
    records: ReadableLogRecord[],
    callback: (result: ExportResult) => void
  ): void {
    if (this.stopped || this.unauthorized) {
      callback({ code: ExportResultCode.SUCCESS });

      return;
    }

    const events = records
      .map(toClientTelemetryEvent)
      .filter((event): event is IClientTelemetryEvent => event !== undefined)
      .slice(0, MAX_PENDING_EVENTS - this.pendingEventCount);

    // Во время 429 сохраняем события, но не растим очередь без ограничения.
    this.enqueue(events);

    // Пауза не удерживает callback SDK дольше его exportTimeoutMillis.
    void this.forceFlush().then(
      () => callback({ code: ExportResultCode.SUCCESS }),
      () => callback({ code: ExportResultCode.SUCCESS })
    );
  }

  /** Сохраняет batches с учётом числа событий и UTF-8 байт. */
  private enqueue(events: IClientTelemetryEvent[]): void {
    let batch: IClientTelemetryEvent[] = [];

    for (const event of events) {
      const candidate = [...batch, event];
      const bytes = encoder.encode(
        JSON.stringify({ events: candidate })
      ).byteLength;

      if (candidate.length > MAX_EVENTS || bytes > MAX_BYTES) {
        if (batch.length) {
          this.pendingBatches.push(batch);
          this.pendingEventCount += batch.length;
        }

        batch = [event];

        // Один слишком большой event пропускаем, не отправляя ошибочный запрос.
        if (
          encoder.encode(JSON.stringify({ events: batch })).byteLength >
          MAX_BYTES
        ) {
          batch = [];
        }
      } else {
        batch = candidate;
      }
    }

    if (batch.length) {
      this.pendingBatches.push(batch);
      this.pendingEventCount += batch.length;
    }
  }

  /** Последовательно отправляет очередь, сохраняя отклонённый при 429 batch. */
  private async send(): Promise<void> {
    while (this.pendingBatches.length && !this.stopped && !this.unauthorized) {
      if (Date.now() < this.retryAfter) {
        this.scheduleRetry();

        return;
      }

      if (this.retryTimer !== undefined) clearTimeout(this.retryTimer);

      this.retryTimer = undefined;
      this.retryAfter = 0;

      const batch = this.pendingBatches[0];
      const sessionGeneration = this.sessionGeneration;
      const accepted = await this.post(batch);

      // Завершение старого запроса не удаляет события новой ERP-сессии.
      if (this.stopped) return;

      if (sessionGeneration !== this.sessionGeneration) continue;

      if (!accepted && this.retryAfter > 0) {
        this.scheduleRetry();

        return;
      }

      if (!accepted) {
        // Остальные ошибки сохраняют прежнее поведение best effort без повтора.
        this.clearPending();

        return;
      }

      this.pendingBatches.shift();
      this.pendingEventCount -= batch.length;
    }
  }

  /** Планирует один повтор; новые события не сокращают паузу сервера. */
  private scheduleRetry(): void {
    if (this.retryTimer !== undefined || this.stopped || this.unauthorized)
      return;

    // Длинный Retry-After разбиваем на допустимые для браузера интервалы.
    const delay = Math.min(
      Math.max(this.retryAfter - Date.now(), 0),
      MAX_TIMER_DELAY
    );

    this.retryTimer = setTimeout((): void => {
      this.retryTimer = undefined;
      void this.forceFlush();
    }, delay);
  }

  /** Освобождает память и отменяет повтор при остановке или смене сессии. */
  private clearPending(): void {
    this.pendingBatches = [];
    this.pendingEventCount = 0;

    if (this.retryTimer !== undefined) clearTimeout(this.retryTimer);

    this.retryTimer = undefined;
  }

  /** Публикует один batch на ERP API с обычными сессионными cookies. */
  private async post(events: IClientTelemetryEvent[]): Promise<boolean> {
    if (this.stopped || this.unauthorized || Date.now() < this.retryAfter)
      return false;

    const sessionGeneration = this.sessionGeneration;

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events }),
        signal: AbortSignal.timeout(5000)
      });

      // 401 останавливает отправку до новой ERP-сессии, 429 — на срок сервера.
      if (
        response.status === 401 &&
        sessionGeneration === this.sessionGeneration
      ) {
        this.unauthorized = true;
      }
      if (
        response.status === 429 &&
        sessionGeneration === this.sessionGeneration
      ) {
        this.retryAfter =
          Date.now() +
          Math.max(
            DEFAULT_RETRY_SECONDS * 1000,
            retryDelay(response.headers.get('Retry-After'))
          );
      }

      if (response.status !== 200) return false;

      // Ответ старого запроса после нового входа не меняет состояние баннера.
      if (sessionGeneration === this.sessionGeneration) {
        const hasVpn = events.some(
          event =>
            event.name === 'client.vpn_assessment' && event.vpnUsed === true
        );

        if (hasVpn) showUnstableConnectionWarningOnce();

        try {
          const result: unknown = await response.json();

          if (
            sessionGeneration === this.sessionGeneration &&
            hasNotRussia(result)
          ) {
            showUnstableConnectionWarningOnce();
          }
        } catch {
          // Ошибка чтения ответа не отменяет успешную отправку телеметрии.
        }
      }

      return true;
    } catch {
      // Логирование best effort; сетевые исключения не попадают в UI и телеметрию.
      return false;
    }
  }

  /** Возобновляет доставку после успешной ERP-авторизации. */
  resumeAfterLogin(): void {
    this.sessionGeneration += 1;
    this.unauthorized = false;
    // Старые события нельзя отправлять с cookies другого пользователя.
    this.clearPending();
  }

  /** Запускает одну отправку очереди, сохраняя паузу после 429. */
  forceFlush(): Promise<void> {
    if (!this.sending) {
      this.sending = this.send().finally((): void => {
        this.sending = undefined;
      });
    }

    return this.sending;
  }

  /** Останавливает отправку при завершении работы SDK. */
  async shutdown(): Promise<void> {
    this.stopped = true;
    this.clearPending();
  }
}
