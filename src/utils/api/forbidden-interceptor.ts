import { showMessage } from '@/utils/helpers/show-message';

const FORBIDDEN_STATUS_CODE = 403;
const FORBIDDEN_NOTIFICATION_DEBOUNCE_MS = 1000;
const FORBIDDEN_NOTIFICATION_ID = 'global-forbidden-access';
const FORBIDDEN_NOTIFICATION_TITLE = 'Ограничение доступа';
const FORBIDDEN_NOTIFICATION_MESSAGE =
  'Доступ запрещён. У текущей роли недостаточно разрешений для выполнения этого действия.';

let isInstalled = false;
let lastNotificationAt = 0;

/** Показывает единое уведомление и объединяет параллельные ответы 403. */
export const showForbiddenNotification = (): void => {
  const now = Date.now();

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

/** Устанавливает глобальный перехватчик ответов 403 для всех fetch-клиентов. */
export const installForbiddenInterceptor = (): void => {
  if (isInstalled) return;

  const originalFetch = window.fetch.bind(window) as typeof window.fetch;

  window.fetch = async (...args): Promise<Response> => {
    const response = await originalFetch(...args);

    if (response.status === FORBIDDEN_STATUS_CODE) {
      showForbiddenNotification();
    }

    return response;
  };

  isInstalled = true;
};
