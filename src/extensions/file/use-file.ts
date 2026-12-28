import imageApi from '@/utils/api/image-api';
import { getFileReadUrl } from '@/utils/file-source';
import { useFileAvailabilityStore } from '@/stores/file-availability';
import { isNotFoundError } from '@pksep/reqi';
import createFileLoadCache from './file-load-cache';
import { IS_FILE_SERVICE_ENABLED } from '@/utils/development-services';

import type {
  IFileImageResource,
  IFileImageUrlLease,
  IUseFile,
  TExpectedFileType
} from './interface/use-file';

const fileLoadCache = createFileLoadCache();
// Виртуальная сетка может показать больше одной порции файлов; Blob ограничен также по байтам.
const fileSizeCache = createFileLoadCache<number>(100_000);
const MAX_IMAGE_CACHE_BYTES = 64 * 1024 * 1024;
const imageResources = new WeakMap<Blob, IFileImageResource>();
const imageCache = createFileLoadCache<IFileImageResource>(100_000, {
  maxBytes: MAX_IMAGE_CACHE_BYTES,
  getSize: resource => resource.blob.size,
  /** Вытеснённый URL сохраняется только пока его показывает хотя бы одна карточка. */
  onEvict: (resource): void => {
    resource.cached = false;

    if (!resource.users && resource.url) {
      URL.revokeObjectURL(resource.url);
      resource.url = null;
    }
  }
});

/** Читает файлы и метаданные через защищённый файловый маршрут ERP. */
const useFile = (): IUseFile => {
  /** Общий ключ для загрузки и немедленного восстановления данных той же версии файла. */
  const getVersionedFileKey = (filePath: string, version: string): string =>
    JSON.stringify([useFileAvailabilityStore().session(), filePath, version]);

  /** Возвращает уже загруженное изображение без ожидания видимости и сетевого запроса. */
  const getCachedImageBlob = (filePath: string, version = ''): Blob | null =>
    IS_FILE_SERVICE_ENABLED
      ? imageCache.get(getVersionedFileKey(filePath, version))?.blob ?? null
      : null;

  /** Повторный показ тех же байтов использует прежний URL и ресурс изображения браузера. */
  const acquireImageUrl = (blob: Blob): IFileImageUrlLease => {
    let resource = imageResources.get(blob);

    if (!resource) {
      resource = { blob, url: null, users: 0, cached: false };
      imageResources.set(blob, resource);
    }

    const current = resource;
    current.url ??= URL.createObjectURL(blob);
    current.users++;
    let released = false;

    return {
      url: current.url,
      /** Последняя карточка освобождает URL, уже удалённый из ограниченного кеша. */
      release: (): void => {
        if (released) return;

        released = true;
        current.users--;

        if (!current.users && !current.cached && current.url) {
          URL.revokeObjectURL(current.url);
          current.url = null;
        }
      }
    };
  };

  /** Восстанавливает известный размер, включая нулевой, до создания наблюдателя видимости. */
  const getCachedFileSize = (filePath: string, version = ''): number | null =>
    IS_FILE_SERVICE_ENABLED
      ? fileSizeCache.get(getVersionedFileKey(filePath, version))
      : null;

  /** Переиспользует содержимое изображения и объединяет одновременные загрузки. */
  const getImageBlob = (
    filePath: string,
    version = ''
  ): Promise<Blob | null> => {
    if (!IS_FILE_SERVICE_ENABLED || !filePath) return Promise.resolve(null);

    // Учитываем смену сеанса даже для вызовов без версии документа.
    const key = getVersionedFileKey(filePath, version);

    return imageCache
      .load(key, async (): Promise<IFileImageResource | null> => {
        try {
          // Читаем через прежний защищённый маршрут с теми же ERP-cookie.
          const response = await imageApi.get(filePath);

          if (!response.ok) return null;

          const blob = await response.blob();

          // HTML/JSON ошибки не должны сохраняться под видом изображения.
          const isImage =
            !blob.type ||
            blob.type.startsWith('image/') ||
            blob.type === 'application/octet-stream';

          if (!isImage) return null;

          const resource: IFileImageResource = {
            blob,
            url: null,
            users: 0,
            cached: blob.size <= MAX_IMAGE_CACHE_BYTES
          };
          imageResources.set(blob, resource);

          return resource;
        } catch {
          // Неудачная загрузка не кешируется и допускает повторную попытку.
          return null;
        }
      })
      .then(resource =>
        key === getVersionedFileKey(filePath, version)
          ? resource?.blob ?? null
          : null
      );
  };

  /** Получает реальный размер объекта, не скачивая содержимое файла. */
  const getFileSize = async (
    filePath: string,
    version = ''
  ): Promise<number | null> => {
    // Локальные превью и отключённый файловый сервис не требуют HEAD-запросов.
    if (
      !IS_FILE_SERVICE_ENABLED ||
      !filePath ||
      /^(blob:|data:)/i.test(filePath)
    )
      return null;

    const key = getVersionedFileKey(filePath, version);
    const size = await fileSizeCache.load(
      key,
      async (): Promise<number | null> => {
        try {
          // Для карточки получаем реальный размер вместе с остальными вложениями.
          const state = await useFileAvailabilityStore().check(
            getFileReadUrl(filePath)
          );
          if (state)
            return state.state === 'available' &&
              Number.isSafeInteger(state.size) &&
              state.size >= 0
              ? state.size
              : null;

          if (key !== getVersionedFileKey(filePath, version)) return null;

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
      }
    );

    return key === getVersionedFileKey(filePath, version) ? size : null;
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
   * Разделяет готовые адреса и незавершённые запросы по сеансу, URL и типу файла.
   * @param url Исходный URL файла.
   * @param expectedType Ожидаемый тип содержимого.
   * @returns Стабильный ключ кеша.
   */
  const getFileCacheKey = (
    url: string,
    expectedType?: TExpectedFileType
  ): string =>
    JSON.stringify([useFileAvailabilityStore().session(), expectedType, url]);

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
  const getLoadFile = async (
    url: string,
    expectedType?: TExpectedFileType
  ): Promise<string | null> => {
    // В dev-offline сохраняем локальные превью без HEAD-запроса в хранилище.
    if (!IS_FILE_SERVICE_ENABLED) {
      const isLocalPreview = url.startsWith('blob:') || url.startsWith('data:');

      return isLocalPreview ? url : null;
    }

    const key = getFileCacheKey(url, expectedType);
    const checked = await fileLoadCache.load(
      key,
      async (): Promise<string | null> => {
        try {
          const target = getFileReadUrl(url);
          const metadata = await useFileAvailabilityStore().check(target);
          if (metadata?.state === 'missing') return null;
          if (metadata?.state === 'unavailable')
            throw new Error('Хранилище файлов недоступно');

          // Не начинаем одиночное чтение с данными другого сеанса.
          if (key !== getFileCacheKey(url, expectedType)) return null;
          const response = metadata ? null : await imageApi.head(url);
          if (response && !response.ok) return null;

          const contentType = (
            metadata?.state === 'available'
              ? metadata.contentType
              : response?.headers.get('content-type')
          )?.toLowerCase();
          if (
            contentType &&
            (isInvalidBinaryResponse(contentType) ||
              !isMatchedExpectedType(contentType, expectedType))
          ) {
            return null;
          }

          return response?.url || target;
        } catch (error) {
          if (isNotFoundError(error)) {
            return null;
          }

          throw error;
        }
      }
    );

    // Новый вход во время запроса не должен восстанавливать старую ссылку.
    return key === getFileCacheKey(url, expectedType) ? checked : null;
  };

  return {
    downloadFile,
    getFileSize,
    getCachedFileSize,
    getImageBlob,
    getCachedImageBlob,
    acquireImageUrl,
    getCachedFileUrl,
    getLoadFile
  };
};

export default useFile;
