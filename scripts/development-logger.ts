import { createLogger, type Logger } from 'vite';

/** Убирает шум недоступных локальных сервисов, сохраняя остальные ошибки Vite. */
export function createDevelopmentLogger(
  mode: string,
  logger: Logger = createLogger()
): Logger {
  // Production и другие режимы сохраняют штатное логирование.
  if (mode !== 'development') return logger;

  const logError = logger.error.bind(logger);

  logger.error = (message, options): void => {
    const isProxyError = /(?:http|ws) proxy (?:socket )?error:/.test(message);

    // Фильтруем только отказ соединения; транспорт и его повторы не меняются.
    if (isProxyError && /\bECONNREFUSED\b/.test(message)) return;

    logError(message, options);
  };

  return logger;
}
