import { isUnauthorizedError, Reqi } from '@pksep/reqi';
import { useAuthStore } from '@/stores/auth';

/**
 * Проверяет, является ли URL запросом на обновление токена.
 */
const isRefreshRequest = (url: string) => url.includes('/auth/refresh');

/**
 * Обертка для Reqi, добавляющая автоматическое обновление токена (Silent Refresh).
 */
export const withAuthGuard = (api: Reqi) => {
  // Сохраняем оригинальный метод sendRequest
  const originalSendRequest = api.sendRequest.bind(api);

  // Переопределяем sendRequest для перехвата 401 ошибок
  api.sendRequest = async function (url: string, options: any): Promise<any> {
    try {
      // Пытаемся выполнить запрос обычным способом
      return await originalSendRequest(url, options);
    } catch (error: any) {
      // Если получили 401 и это не сам запрос на рефреш
      if (isUnauthorizedError(error) && !isRefreshRequest(url)) {
        const authStore = useAuthStore();

        try {
          // Пытаемся обновить токен (атомарно через стор)
          await authStore.refreshAuth();

          // Если токен успешно обновлен, повторяем оригинальный запрос
          return await originalSendRequest(url, options);
        } catch (refreshError) {
          // Если рефреш тоже упал — разлогиниваем пользователя
          console.error(
            'Не удалось автоматически обновить сессию:',
            refreshError
          );
          authStore.unAuth();
          window.location.replace('/');
          throw refreshError;
        }
      }

      // Если это другая ошибка или рефреш не нужен, прокидываем дальше
      throw error;
    }
  };
};
