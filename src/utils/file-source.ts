import { PATH_TO_FILE_CDN, PATH_TO_FILE_STORAGE } from './path';
import { resolveFileReadUrl } from './file-url';

/** Возвращает адрес файла в текущем окружении через защищённый маршрут ERP. */
export const getFileReadUrl = (path: string): string =>
  resolveFileReadUrl(path, PATH_TO_FILE_STORAGE, PATH_TO_FILE_CDN);
