import type {
  IFileLoadCache,
  IFileLoadCacheOptions
} from './interface/file-load-cache';

const DEFAULT_MAX_CACHE_ENTRIES = 250;

/**
 * Создаёт ограниченный кеш успешных проверок файлов или их метаданных.
 * @param maxEntries Максимальное количество успешных результатов в кеше.
 * @param options Дополнительный лимит объёма для бинарных данных.
 * @returns Методы чтения кеша и дедуплицированной загрузки.
 */
const createFileLoadCache = <T = string>(
  maxEntries: number = DEFAULT_MAX_CACHE_ENTRIES,
  options?: IFileLoadCacheOptions<T>
): IFileLoadCache<T> => {
  const successfulValues = new Map<string, T>();
  const pendingLoads = new Map<string, Promise<T | null>>();
  let cachedBytes = 0;

  /**
   * Возвращает успешный результат и обновляет его позицию в LRU-кеше.
   * @param key Ключ исходного URL и ожидаемого типа файла.
   * @returns Сохранённый результат или null, если его нет.
   */
  const get = (key: string): T | null => {
    const cachedValue = successfulValues.get(key);

    if (cachedValue === undefined) {
      return null;
    }

    // Перемещаем использованный результат в конец Map как самый свежий.
    successfulValues.delete(key);
    successfulValues.set(key, cachedValue);

    return cachedValue;
  };

  /**
   * Сохраняет успешный результат и удаляет самый старый при переполнении.
   * @param key Ключ исходного URL и ожидаемого типа файла.
   * @param value Проверенный URL или метаданные файла.
   */
  const remember = (key: string, value: T): void => {
    const size = options?.getSize(value) ?? 0;

    // Крупный файл остаётся доступным вызывающей стороне, не вытесняя весь кеш.
    if (options && size > options.maxBytes) return;

    const previous = successfulValues.get(key);

    if (previous !== undefined) cachedBytes -= options?.getSize(previous) ?? 0;

    successfulValues.delete(key);
    successfulValues.set(key, value);
    cachedBytes += size;

    // Удаляем старые записи, пока соблюдены оба ограничения памяти.
    while (
      successfulValues.size > Math.max(1, maxEntries) ||
      (options && cachedBytes > options.maxBytes)
    ) {
      const oldest = successfulValues.entries().next().value;

      if (!oldest) break;

      const [oldestKey, oldestValue] = oldest;
      cachedBytes -= options?.getSize(oldestValue) ?? 0;
      successfulValues.delete(oldestKey);
      options?.onEvict?.(oldestValue);
    }
  };

  /**
   * Возвращает кешированный URL или переиспользует активную проверку файла.
   * @param key Ключ исходного URL и ожидаемого типа файла.
   * @param loader Функция сетевой проверки файла.
   * @returns Проверенный результат либо null для отсутствующих данных.
   */
  const load = (
    key: string,
    loader: () => Promise<T | null>
  ): Promise<T | null> => {
    const cachedValue = get(key);

    if (cachedValue !== null) {
      return Promise.resolve(cachedValue);
    }

    const pendingLoad = pendingLoads.get(key);

    if (pendingLoad) {
      return pendingLoad;
    }

    const loadPromise = loader()
      .then(value => {
        // Отрицательный результат не кешируем, чтобы разрешить последующую попытку.
        if (value !== null) {
          remember(key, value);
        }

        return value;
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
