/**
 * Базовый URL сервиса уведомлений.
 * Используем текущее значение по умолчанию, чтобы не менять существующие стенды.
 */
export const NOTIFICATION_SERVICE_URL =
  import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:3001';

/**
 * Нормализовать строковый env-флаг в boolean.
 *
 * @param value Значение env-переменной.
 * @returns `true`, если сервис уведомлений должен быть включен.
 */
const parseBooleanEnv = (value?: string): boolean => {
  // Если флаг не задан, сохраняем текущее поведение приложения.
  if (typeof value !== 'string' || value.trim() === '') {
    return true;
  }

  // Поддерживаем оба популярных варианта явного включения флага.
  return ['true', '1'].includes(value.trim().toLowerCase());
};

/**
 * Флаг доступности отдельного сервиса уведомлений.
 * При `false` фронтенд не открывает websocket соединение
 * и не запрашивает счетчик непрочитанных уведомлений.
 */
export const IS_NOTIFICATION_SERVICE_ENABLED = parseBooleanEnv(
  import.meta.env.VITE_NOTIFICATION_SERVICE_ENABLED
);
