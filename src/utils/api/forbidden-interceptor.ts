import { showMessage } from '@/utils/helpers/show-message';
import type { TForbiddenAccessListener } from '@/utils/api/interface/forbidden-interceptor.interface';
import { API_ERROR_MESSAGES } from '@/utils/constants/api-error-messages';
import { isTelemetryExportRequest } from '@/telemetry/otel-logs';

const FORBIDDEN_STATUS_CODE = 403;
const FORBIDDEN_NOTIFICATION_DEBOUNCE_MS = 1000;
const FORBIDDEN_NOTIFICATION_ID = 'global-forbidden-access';
const FORBIDDEN_NOTIFICATION_TITLE = 'Ограничение доступа';
const FORBIDDEN_NOTIFICATION_MESSAGE = API_ERROR_MESSAGES.PERMISSION_DENIED;

let isInstalled = false;
let lastNotificationAt = 0;
const forbiddenAccessListeners = new Set<TForbiddenAccessListener>();
const forbiddenResponseListeners = new Set<TForbiddenAccessListener>();

/** Подписывает интерфейс на единое событие отказа в доступе. */
export const subscribeForbiddenAccess = (
  listener: TForbiddenAccessListener
): (() => void) => {
  // Set не допускает повторную регистрацию одного обработчика.
  forbiddenAccessListeners.add(listener);

  // Возвращаем функцию безопасной очистки подписки при размонтировании.
  return () => forbiddenAccessListeners.delete(listener);
};

/** Подписывает приложение на ответы 403, фактически полученные от сервера. */
export const subscribeForbiddenResponse = (
  listener: TForbiddenAccessListener
): (() => void) => {
  // Отдельная подписка не реагирует на локально заблокированные действия UI.
  forbiddenResponseListeners.add(listener);

  // Возвращаем функцию очистки для симметричного управления подпиской.
  return () => forbiddenResponseListeners.delete(listener);
};

/** Показывает единое уведомление и объединяет параллельные ответы 403. */
export const showForbiddenNotification = (): void => {
  const now = Date.now();

  // Каждый отказ завершает связанное состояние загрузки независимо от debounce.
  forbiddenAccessListeners.forEach(listener => listener());

  if (now - lastNotificationAt < FORBIDDEN_NOTIFICATION_DEBOUNCE_MS) return;

  lastNotificationAt = now;

  showMessage(
    FORBIDDEN_NOTIFICATION_TITLE,
    FORBIDDEN_NOTIFICATION_MESSAGE,
    'e',
    FORBIDDEN_NOTIFICATION_ID,
    false
  );
};

/** Обрабатывает серверный ответ 403 и уведомляет подписчиков синхронизации. */
export const notifyForbiddenResponse = (): void => {
  // Сохраняем единое уведомление и завершение зависших состояний загрузки.
  showForbiddenNotification();

  // Серверный отказ отдельно запускает обновление матрицы разрешений.
  forbiddenResponseListeners.forEach(listener => listener());
};

/** Устанавливает глобальный перехватчик ответов 403 для всех fetch-клиентов. */
export const installForbiddenInterceptor = (): void => {
  if (isInstalled) return;

  const originalFetch = window.fetch.bind(window) as typeof window.fetch;

  window.fetch = async (...args): Promise<Response> => {
    const response = await originalFetch(...args);

    // Отказ gateway в приёме логов не означает отказ пользователю в ERP.
    if (
      response.status === FORBIDDEN_STATUS_CODE &&
      !isTelemetryExportRequest(args[0])
    ) {
      notifyForbiddenResponse();
    }

    return response;
  };

  isInstalled = true;
};
