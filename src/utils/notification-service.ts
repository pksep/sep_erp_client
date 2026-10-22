import {
  isDevelopmentServiceEnabled,
  parseServiceEnabled
} from '@/utils/development-services';

/**
 * Базовый URL сервиса уведомлений.
 * Используем текущее значение по умолчанию, чтобы не менять существующие стенды.
 */
export const NOTIFICATION_SERVICE_URL =
  import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:3001';

/**
 * Флаг доступности отдельного сервиса уведомлений.
 * При `false` фронтенд не открывает websocket соединение
 * и не запрашивает счетчик непрочитанных уведомлений.
 */
export const IS_NOTIFICATION_SERVICE_ENABLED =
  parseServiceEnabled(import.meta.env.VITE_NOTIFICATION_SERVICE_ENABLED) &&
  isDevelopmentServiceEnabled(
    import.meta.env.VITE_NOTIFICATION_SERVICE_ENABLED
  );
