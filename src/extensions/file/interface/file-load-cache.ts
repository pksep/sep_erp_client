/** Ограниченный кеш результатов и активных запросов файлового сервиса. */
export interface IFileLoadCache<T> {
  get: (key: string) => T | null;
  load: (key: string, loader: () => Promise<T | null>) => Promise<T | null>;
}
