import { isHttpError } from '@pksep/reqi';
import type {
  FileAvailability,
  FileAvailabilityReader,
  FileAvailabilityStore
} from '@/stores/interface/file-availability';

/** Объединяет проверку вложений карточки за один цикл отрисовки. */
export function createFileAvailability(
  root: string,
  owner: () => string | null,
  read: FileAvailabilityReader
): FileAvailabilityStore {
  const active = new Map<string, Promise<FileAvailability | undefined>>();
  const pending = new Map<
    string,
    (item: FileAvailability | undefined) => void
  >();
  const bucket = root.match(/\/api\/s3\/([a-z0-9][a-z0-9.-]{2,62})\/$/)?.[1];
  let batchOwner: string | null = null;
  let scheduled = false;

  /** Ответом старой сессии нельзя заполнять интерфейс нового пользователя. */
  const flush = async (): Promise<void> => {
    const session = batchOwner;
    const entries = [...pending.entries()];
    pending.clear();
    scheduled = false;

    for (let start = 0; start < entries.length; start += 32) {
      const group = entries.slice(start, start + 32);
      const result = new Map<string, FileAvailability>();
      let useIndividualRead = false;

      try {
        if (owner() === session && bucket) {
          // Принимаем только ключи своей порции и сверяем их независимо от порядка.
          const rows = await read(
            bucket,
            group.map(([key]) => key)
          );
          // При неполном ответе отдельно проверяем только строки без корректных данных.
          useIndividualRead = true;
          for (const item of rows) {
            if (typeof item?.key !== 'string') continue;

            // Явный отказ сохраняется даже при противоречивом повторе того же ключа.
            const previous = result.get(item.key);
            if (previous && previous.state !== 'available') continue;

            if (
              item.state === 'missing' ||
              item.state === 'unavailable' ||
              (item.state === 'available' &&
                typeof item.contentType === 'string' &&
                Number.isSafeInteger(item.size) &&
                item.size >= 0)
            )
              result.set(item.key, item);
          }
        }
      } catch (error: unknown) {
        // Обычный защищённый маршрут остаётся доступен при сбое пакетного.
        // Явный отказ в доступе и ответ об отсутствии самого файла сохраняем.
        useIndividualRead = isHttpError(error)
          ? error.status === 404 || (error.status >= 500 && error.status < 600)
          : error instanceof TypeError ||
            error instanceof SyntaxError ||
            (error instanceof DOMException &&
              (error.name === 'TimeoutError' || error.name === 'AbortError'));
      }

      for (const [key, complete] of group) {
        const current = session === owner();
        const row = current ? result.get(key) : undefined;

        complete(
          current && useIndividualRead ? row : { key, state: 'unavailable' }
        );
      }
    }
  };

  /** Ссылки вне штатного хранилища, превью и подписанные URL не пересылаются серверу. */
  const check = (url: string): Promise<FileAvailability | undefined> => {
    const session = owner();
    if (!session || !bucket || !url.startsWith(root))
      return Promise.resolve(undefined);

    const key = url.slice(root.length);
    if (
      !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.[a-z0-9]{1,12}$/i.test(
        key
      )
    )
      return Promise.resolve(undefined);

    if (batchOwner !== session) {
      for (const [path, complete] of pending)
        complete({ key: path, state: 'unavailable' });
      pending.clear();
      active.clear();
      batchOwner = session;
    }

    const existing = active.get(key);
    if (existing) return existing;

    const lookup = new Promise<FileAvailability | undefined>(resolve => {
      pending.set(key, resolve);
    }).finally(() => {
      // Ошибка и отсутствие объекта допускают новую попытку.
      if (active.get(key) === lookup) active.delete(key);
    });
    active.set(key, lookup);

    if (!scheduled) {
      scheduled = true;
      queueMicrotask(() => void flush());
    }

    return lookup;
  };

  return { check, session: owner };
}
