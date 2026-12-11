import { ref } from 'vue';
import type { Router } from 'vue-router';

export const isNewBuildAvailable = ref(false);

/** Запускает проверку опубликованной версии без прерывания работы пользователя. */
export const installBuildVersionCheck = (router: Router): void => {
  // В режиме разработки отдельного файла версии нет.
  if (!import.meta.env.PROD) return;

  let checking = false;

  /** Сравнивает текущую сборку с опубликованной, игнорируя временные сбои сети. */
  const checkVersion = async (): Promise<void> => {
    // Достаточно одного запроса и одного уведомления на вкладку.
    if (checking || isNewBuildAvailable.value) return;

    checking = true;

    try {
      // Параметр и cache исключают повторное использование сохранённого ответа.
      const url = new URL(
        `${import.meta.env.BASE_URL}app-version.json`,
        window.location.origin
      );
      url.searchParams.set('_', String(Date.now()));
      const response = await fetch(url, { cache: 'no-store' });

      if (!response.ok) return;

      const data: unknown = await response.json();

      // HTML-ответы fallback и некорректные данные не считаются обновлением.
      if (
        data &&
        typeof data === 'object' &&
        'version' in data &&
        typeof data.version === 'string' &&
        data.version.length > 0 &&
        data.version !== __APP_BUILD_VERSION__
      ) {
        isNewBuildAvailable.value = true;
      }
    } catch {
      // Проверка повторится при следующем переходе или по таймеру.
    } finally {
      checking = false;
    }
  };

  // Проверяем версию после перехода, при возвращении во вкладку и раз в минуту.
  router.afterEach(() => {
    void checkVersion();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void checkVersion();
  });
  window.setInterval(() => {
    void checkVersion();
  }, 60_000);
  void checkVersion();
};
