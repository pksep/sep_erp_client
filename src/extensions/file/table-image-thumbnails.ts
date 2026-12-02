import { fetchDocumentThumbnailPaths } from '@/api/documents';
import type {
  FetchTableImageThumbnailPaths,
  ITableImageThumbnailCacheEntry,
  ITableImageThumbnailRequest,
  TableImageThumbnailLoader
} from './interface/table-image';

/** Объединяет обложки таблиц в ограниченные пакеты и кеширует их в текущей сессии. */
export function createTableImageThumbnailLoader(
  fetchPaths: FetchTableImageThumbnailPaths
): TableImageThumbnailLoader {
  const cache = new Map<string, ITableImageThumbnailCacheEntry>();
  const pending = new Map<string, ITableImageThumbnailRequest>();
  const queued = new Map<string, ITableImageThumbnailRequest>();
  let session = '';
  let generation = 0;
  let scheduled = false;

  /** Читает максимум 100 путей за запрос, не создавая запрос на каждую строку. */
  const flush = async (): Promise<void> => {
    while (queued.size) {
      const batch = Array.from(queued).slice(0, 100);
      const requestGeneration = generation;
      batch.forEach(([path]) => queued.delete(path));
      let thumbnails: Record<string, string> = {};
      let failed = false;

      try {
        thumbnails = await fetchPaths(batch.map(([path]) => path));
      } catch {
        // Ошибка метаданных не мешает таблице показать оригиналы.
        failed = true;
      }

      for (const [path, request] of batch) {
        const thumbnail =
          Object.hasOwn(thumbnails, path) &&
          typeof thumbnails[path] === 'string' &&
          thumbnails[path]
            ? thumbnails[path]
            : null;

        if (requestGeneration === generation) {
          // Отсутствующие миниатюры проверяются чаще: их может подготовить очередь.
          const lifetime = failed ? 5000 : thumbnail ? 300000 : 30000;
          cache.set(path, {
            path: thumbnail,
            expiresAt: Date.now() + lifetime
          });

          // Ограничиваем память при длительной работе с большими таблицами.
          if (cache.size > 1000) cache.delete(cache.keys().next().value);
          if (pending.get(path) === request) pending.delete(path);
        }

        request.resolve(requestGeneration === generation ? thumbnail : null);
      }
    }

    scheduled = false;
  };

  /** Возвращает общий результат для одинаковых путей внутри одной сессии. */
  return (path: string, sessionKey: string): Promise<string | null> => {
    if (session !== sessionKey) {
      session = sessionKey;
      generation++;
      cache.clear();
      pending.clear();
      queued.forEach(request => request.resolve(null));
      queued.clear();
    }

    const cached = cache.get(path);

    if (cached && cached.expiresAt > Date.now())
      return Promise.resolve(cached.path);

    const existing = pending.get(path);

    if (existing) return existing.promise;

    let resolveRequest: ITableImageThumbnailRequest['resolve'];
    const promise = new Promise<string | null>(resolve => {
      resolveRequest = resolve;
    });
    const request = { promise, resolve: resolveRequest };
    pending.set(path, request);
    queued.set(path, request);

    if (!scheduled) {
      scheduled = true;
      // Vue успевает создать остальные ячейки до формирования общего пакета.
      queueMicrotask((): void => {
        void flush();
      });
    }

    return promise;
  };
}

export const loadTableImageThumbnail = createTableImageThumbnailLoader(
  fetchDocumentThumbnailPaths
);
