/** Ограниченный кеш результатов и активных запросов файлового сервиса. */
export interface IFileLoadCache<T> {
  get: (key: string) => T | null;
  load: (key: string, loader: () => Promise<T | null>) => Promise<T | null>;
}

/** Дополнительное ограничение объёма кеша бинарных файлов. */
export interface IFileLoadCacheOptions<T> {
  maxBytes: number;
  getSize: (value: T) => number;
  /** Освобождает ресурсы записи после её вытеснения из кеша. */
  onEvict?: (value: T) => void;
}
