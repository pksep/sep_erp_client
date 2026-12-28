import { PATH_TO_FILE_CDN } from '@/utils/path';
import { getFileReadUrl } from '@/utils/file-source';
import { HttpError, Reqi } from '@pksep/reqi';
import type { FileAvailability } from '@/stores/interface/file-availability';

const fileApi = new Reqi('');
const availabilityApi = new Reqi('');
const readRoot = `${PATH_TO_FILE_CDN.split('/api/s3/')[0]}/api/s3/`;

/** Сохраняем статус общей проверки до разбора тела ошибки, даже если JSON повреждён. */
availabilityApi.response.use((response: Response): Response => {
  if (!response.ok) throw new HttpError(response.status, response.statusText);

  return response;
});

const imageApi = {
  /** Проверяет метаданные только в настроенном сервисе СЭП с его сессией. */
  availability: async (
    bucket: string,
    keys: string[]
  ): Promise<FileAvailability[]> => {
    // Префикс локального прокси остаётся тем же, что при скачивании.
    const result = await availabilityApi.post<FileAvailability[]>(
      readRoot + 'availability',
      { bucket, keys },
      // В установленной версии Reqi поле параметров именно для POST называется requset.
      {
        parsed: true,
        requset: { credentials: 'include', signal: AbortSignal.timeout(8000) }
      }
    );

    if (!Array.isArray(result))
      throw new TypeError('СЭП не вернула список файлов.');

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
