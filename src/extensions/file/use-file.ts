import imageApi from '@/utils/api/image-api';
import { isNotFoundError } from '@pksep/reqi';
import createFileLoadCache from './file-load-cache';
import { IS_FILE_SERVICE_ENABLED } from '@/utils/development-services';

import type { IUseFile, TExpectedFileType } from './interface/use-file';

const fileLoadCache = createFileLoadCache();
const fileSizeCache = createFileLoadCache<number>();
const imageCache = createFileLoadCache<Blob>(250, {
  maxBytes: 64 * 1024 * 1024,
  getSize: blob => blob.size
});

/** Читает файлы и метаданные через защищённый файловый маршрут ERP. */
const useFile = (): IUseFile => {
  /** Переиспользует содержимое изображения и объединяет одновременные загрузки. */
  const getImageBlob = (
    filePath: string,
    version = ''
  ): Promise<Blob | null> => {
    if (!IS_FILE_SERVICE_ENABLED || !filePath) return Promise.resolve(null);

    // Версия включает аккаунт и дату изменения документа, не смешивая разные превью.
    const key = JSON.stringify([filePath, version]);

    return imageCache.load(key, async (): Promise<Blob | null> => {
      try {
        // Читаем через прежний защищённый маршрут с теми же ERP-cookie.
        const response = await imageApi.get(filePath);

        if (!response.ok) return null;

        const blob = await response.blob();

        // HTML/JSON ошибки не должны сохраняться под видом изображения.
        return !blob.type ||
          blob.type.startsWith('image/') ||
          blob.type === 'application/octet-stream'
          ? blob
          : null;
      } catch {
        // Неудачная загрузка не кешируется и допускает повторную попытку.
        return null;
      }
    });
  };

  /** Получает реальный размер объекта, не скачивая содержимое файла. */
  const getFileSize = (filePath: string): Promise<number | null> => {
    // Локальные превью и отключённый файловый сервис не требуют HEAD-запросов.
    if (
      !IS_FILE_SERVICE_ENABLED ||
      !filePath ||
      /^(blob:|data:)/i.test(filePath)
    )
      return Promise.resolve(null);

    return fileSizeCache.load(filePath, async (): Promise<number | null> => {
      try {
        const response = await imageApi.head(filePath);

        if (!response.ok) return null;

        const length = response.headers.get('content-length')?.trim();

        // Пустой заголовок не превращаем в ноль, размер ошибки не показываем.
        if (!length || !/^\d+$/.test(length)) return null;

        const bytes = Number(length);

        return Number.isSafeInteger(bytes) ? bytes : null;
      } catch {
        // Недоступные метаданные не должны мешать просмотру остальных карточек.
        return null;
      }
    });
  };

  /**
   * Возвращает путь до файла по наменованию файла
   * @param filePath
   * @returns
   */

  /**
   * Вызывает скачивание файла
   * @param filePath
   * @returns
   */
  const downloadFile = async (
    filePath: string,
    name?: string
  ): Promise<void> => {
    // Не обращаемся к отключённому хранилищу даже при ручном скачивании.
    if (!IS_FILE_SERVICE_ENABLED) return;

    if (filePath === '') {
      return;
    }

    // Предпросмотр и скачивание используют один защищённый маршрут с ERP-cookie.
    const response = await imageApi.get(filePath);

    if (!response.ok)
      throw new Error(`Не удалось скачать файл (${response.status})`);

    const blob = await response.blob();
    const a = document.createElement('a');
    const objectUrl = URL.createObjectURL(blob);
    a.href = objectUrl;
    a.download = name || filePath || 'downloaded-file';
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Браузеру нужно успеть принять blob до освобождения памяти.
    setTimeout((): void => URL.revokeObjectURL(objectUrl), 60_000);
  };

  /**
   * Проверяет, что backend не отдал html/json вместо бинарного файла.
   */
  const isInvalidBinaryResponse = (contentType: string): boolean =>
    contentType.includes('text/html') ||
    contentType.includes('application/json');

  /**
   * Проверяет, подходит ли content-type под ожидаемый тип файла.
   */
  const isMatchedExpectedType = (
    contentType: string,
    expectedType?: TExpectedFileType
  ): boolean => {
    // Если сервер не прислал content-type, не блокируем загрузку по этой причине.
    if (!contentType || !expectedType) {
      return true;
    }

    if (contentType.includes('application/octet-stream')) {
      return true;
    }

    if (expectedType === 'img') {
      return contentType.startsWith('image/');
    }

    if (expectedType === 'pdf') {
      return contentType.includes('application/pdf');
    }

    // Для остальных файлов на этом уровне валидация не требуется.
    return true;
  };

  /**
   * Формирует отдельный ключ кеша для URL и ожидаемого типа файла.
   * @param url Исходный URL файла.
   * @param expectedType Ожидаемый тип содержимого.
   * @returns Стабильный ключ кеша.
   */
  const getFileCacheKey = (
    url: string,
    expectedType?: TExpectedFileType
  ): string => `${expectedType || 'any'}:${url}`;

  /**
   * Синхронно возвращает ранее проверенный URL файла.
   * @param url Исходный URL файла.
   * @param expectedType Ожидаемый тип содержимого.
   * @returns Проверенный URL или null, если кеш ещё пуст.
   */
  const getCachedFileUrl = (
    url: string,
    expectedType?: TExpectedFileType
  ): string | null => fileLoadCache.get(getFileCacheKey(url, expectedType));

  /**
   * Возвращает путь до файла в Minio после базовой проверки ответа.
   */
  const getLoadFile = (
    url: string,
    expectedType?: TExpectedFileType
  ): Promise<string | null> => {
    // В dev-offline сохраняем локальные превью без HEAD-запроса в хранилище.
    if (!IS_FILE_SERVICE_ENABLED) {
      const isLocalPreview = url.startsWith('blob:') || url.startsWith('data:');

      return Promise.resolve(isLocalPreview ? url : null);
    }

    return fileLoadCache.load(getFileCacheKey(url, expectedType), async () => {
      try {
        const isExist = await imageApi.head(url);
        if (!isExist.ok) {
          return null;
        }

        // Проверяем content-type, чтобы не передавать viewer html-страницу 404.
        const contentType = isExist.headers.get('content-type')?.toLowerCase();
        if (
          contentType &&
          (isInvalidBinaryResponse(contentType) ||
            !isMatchedExpectedType(contentType, expectedType))
        ) {
          return null;
        }

        return isExist.url;
      } catch (error) {
        if (isNotFoundError(error)) {
          return null;
        }

        throw error;
      }
    });
  };

  return {
    downloadFile,
    getFileSize,
    getImageBlob,
    getCachedFileUrl,
    getLoadFile
  };
};

export default useFile;
