const DEFAULT_MAX_CACHE_ENTRIES = 250;

/**
 * Создаёт ограниченный кеш успешных проверок файлов и активных запросов.
 * @param maxEntries Максимальное количество успешных результатов в кеше.
 * @returns Методы чтения кеша и дедуплицированной загрузки.
 */
const createFileLoadCache = (
  maxEntries: number = DEFAULT_MAX_CACHE_ENTRIES
) => {
  const successfulUrls = new Map<string, string>();
  const pendingLoads = new Map<string, Promise<string | null>>();

  /**
   * Возвращает успешный результат и обновляет его позицию в LRU-кеше.
   * @param key Ключ исходного URL и ожидаемого типа файла.
   * @returns Проверенный URL или null, если результата нет.
   */
  const get = (key: string): string | null => {
    const cachedUrl = successfulUrls.get(key);

    if (!cachedUrl) {
      return null;
    }

    // Перемещаем использованный результат в конец Map как самый свежий.
    successfulUrls.delete(key);
    successfulUrls.set(key, cachedUrl);

    return cachedUrl;
  };

  /**
   * Сохраняет успешный URL и удаляет самый старый результат при переполнении.
   * @param key Ключ исходного URL и ожидаемого типа файла.
   * @param url Проверенный URL файла.
   */
  const remember = (key: string, url: string): void => {
    successfulUrls.delete(key);
    successfulUrls.set(key, url);

    if (successfulUrls.size <= Math.max(1, maxEntries)) {
      return;
    }

    // Map сохраняет порядок вставки, поэтому первый ключ является самым старым.
    const oldestKey = successfulUrls.keys().next().value;

    if (oldestKey) {
      successfulUrls.delete(oldestKey);
    }
  };

  /**
   * Возвращает кешированный URL или переиспользует активную проверку файла.
   * @param key Ключ исходного URL и ожидаемого типа файла.
   * @param loader Функция сетевой проверки файла.
   * @returns Проверенный URL либо null для отсутствующего файла.
   */
  const load = (
    key: string,
    loader: () => Promise<string | null>
  ): Promise<string | null> => {
    const cachedUrl = get(key);

    if (cachedUrl) {
      return Promise.resolve(cachedUrl);
    }

    const pendingLoad = pendingLoads.get(key);

    if (pendingLoad) {
      return pendingLoad;
    }

    const loadPromise = loader()
      .then(url => {
        // Отрицательный результат не кешируем, чтобы разрешить последующую попытку.
        if (url) {
          remember(key, url);
        }

        return url;
      })
      .finally(() => {
        // После завершения запрос больше не должен блокировать повторную проверку.
        pendingLoads.delete(key);
      });

    pendingLoads.set(key, loadPromise);

    return loadPromise;
  };

  return { get, load };
};

export default createFileLoadCache;
