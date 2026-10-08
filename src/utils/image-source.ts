import { isImage } from '@pksep/zod-shared';
import { PATH_TO_FILE_CDN } from './path';

/** Возвращает адрес изображения по тем же правилам, что и экранный BaseImage. */
export const getImageSource = (source?: string | null): string | null => {
  if (!source) return null;

  // Локальные превью не требуют обращения к файловому хранилищу.
  if (source.startsWith('blob:') || source.startsWith('data:')) return source;

  return isImage(source) ? PATH_TO_FILE_CDN + source : null;
};
