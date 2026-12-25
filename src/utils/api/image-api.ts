import { PATH_TO_FILE_CDN } from '@/utils/path';
import { getFileReadUrl } from '@/utils/file-source';
import { Reqi } from '@pksep/reqi';
import type { FileAvailability } from '@/stores/interface/file-availability';

const fileApi = new Reqi('');
const readRoot = `${PATH_TO_FILE_CDN.split('/api/s3/')[0]}/api/s3/`;

const imageApi = {
  /** Проверяет метаданные только в настроенном сервисе СЭП с его сессией. */
  availability: async (
    bucket: string,
    keys: string[]
  ): Promise<FileAvailability[]> => {
    // Префикс локального прокси остаётся тем же, что при скачивании.
    const result = await fileApi.post<FileAvailability[]>(
      readRoot + 'availability',
      { bucket, keys },
      // В установленной версии Reqi поле параметров именно для POST называется requset.
      {
        parsed: true,
        requset: { credentials: 'include', signal: AbortSignal.timeout(8000) }
      }
    );

    if (!Array.isArray(result))
      throw new Error('СЭП не вернула список файлов.');

    return result;
  },

  /** Скачивает файл с ERP-сессией только через защищённый файловый маршрут. */
  get: (path: string): Promise<Response> => {
    const url = getFileReadUrl(path);

    return fileApi.get(url, {
      request: { credentials: url.startsWith(readRoot) ? 'include' : 'omit' }
    });
  },

  /** Проверяет файл по тому же адресу и с теми же cookie, что и скачивание. */
  head: (path: string): Promise<Response> => {
    const url = getFileReadUrl(path);

    return fileApi.head(url, {
      credentials: url.startsWith(readRoot) ? 'include' : 'omit'
    });
  }
};

export default imageApi;
