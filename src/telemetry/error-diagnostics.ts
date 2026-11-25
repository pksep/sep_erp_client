import type { IErrorDiagnostics } from './interface/error-diagnostics.interface';
import type { TelemetryAttributes } from './interface/otel-logs.interface';

const requestContexts = new WeakMap<object, TelemetryAttributes>();
const MAX_CAUSES = 5;

/** Читает диагностическое поле, даже если сторонний объект содержит getter. */
const readProperty = (value: unknown, key: string): unknown => {
  if (typeof value !== 'object' || value === null) return undefined;

  try {
    return Reflect.get(value, key);
  } catch {
    // Ошибка диагностики не должна создавать новое необработанное исключение.
    return undefined;
  }
};

/** Сохраняет текст причины, не сериализуя тела запросов и произвольные объекты. */
const getReasonMessage = (reason: unknown): string => {
  if (typeof reason === 'string') return reason.trim();

  if (['number', 'boolean', 'bigint', 'symbol'].includes(typeof reason)) {
    return String(reason);
  }

  const message = readProperty(reason, 'message');

  return typeof message === 'string' ? message.trim() : '';
};

/** Выбирает существующий requestId из исключения или метаданных HTTP-ответа. */
const getReasonRequestId = (reason: unknown): string | undefined => {
  const response = readProperty(reason, 'response');
  const data = readProperty(reason, 'data');
  const responseData = readProperty(response, 'data');
  const headers = readProperty(response, 'headers');
  const candidates = [
    readProperty(reason, 'requestId'),
    readProperty(reason, 'reqId'),
    readProperty(data, 'requestId'),
    readProperty(data, 'reqId'),
    readProperty(responseData, 'requestId'),
    readProperty(responseData, 'reqId'),
    headers instanceof Headers
      ? headers.get('x-request-id')
      : readProperty(headers, 'x-request-id')
  ];

  for (const candidate of candidates) {
    if (
      typeof candidate === 'string' &&
      /^[a-zA-Z0-9_.:-]{1,128}$/.test(candidate)
    ) {
      return candidate;
    }
  }

  return undefined;
};

/** Связывает исключение с запросом без изменения объекта, включая frozen Error. */
export const rememberTelemetryRequestContext = (
  error: unknown,
  attributes: TelemetryAttributes
): void => {
  if (typeof error !== 'object' || error === null) return;

  // Не используем «последний запрос»: параллельные Promise имеют свой контекст.
  requestContexts.set(error, { ...attributes });
};

/** Собирает текст, доступный стек и цепочку cause в пределах контракта сервера. */
export const getErrorDiagnostics = (error: unknown): IErrorDiagnostics => {
  const visited = new Set<unknown>();
  const messages: string[] = [];
  const stacks: string[] = [];
  let attributes: TelemetryAttributes = {};
  let hasStack = false;
  let reason = error;

  // Ограничение глубины и проверка циклов защищают от некорректной цепочки cause.
  for (let depth = 0; depth < MAX_CAUSES && reason != null; depth += 1) {
    if (visited.has(reason)) break;

    visited.add(reason);
    const message = getReasonMessage(reason).slice(0, 2048);
    const stack = readProperty(reason, 'stack');

    if (message) messages.push(message);

    if (typeof stack === 'string' && stack.trim()) {
      stacks.push(stack.trim().slice(0, 8192));
      hasStack = true;
    } else if (message) {
      stacks.push(message);
    }

    if (typeof reason === 'object') {
      // Контекст внешней ошибки имеет приоритет над контекстом её причины.
      attributes = { ...requestContexts.get(reason), ...attributes };
    }

    const requestId = getReasonRequestId(reason);

    if (!attributes['http.request_id'] && requestId) {
      attributes['http.request_id'] = requestId;
    }

    reason = readProperty(reason, 'cause');
  }

  return {
    message: messages.join('\nCaused by: ').slice(0, 2048) || 'Client error',
    ...(hasStack && { stack: stacks.join('\nCaused by: ').slice(0, 8192) }),
    attributes
  };
};
