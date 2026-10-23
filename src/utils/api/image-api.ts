import { PATH_TO_FILE_CDN } from '@/utils/path';
import { getFileReadUrl } from '@/utils/file-source';
import { Reqi } from '@pksep/reqi';

const fileApi = new Reqi('');
const readRoot = `${PATH_TO_FILE_CDN.split('/api/s3/')[0]}/api/s3/`;

const imageApi = {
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
