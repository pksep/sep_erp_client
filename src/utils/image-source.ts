import { isImage } from '@pksep/zod-shared';
import { getFileReadUrl } from './file-source';
import { IS_FILE_SERVICE_ENABLED } from './development-services';

/** Возвращает адрес изображения по тем же правилам, что и экранный BaseImage. */
export const getImageSource = (source?: string | null): string | null => {
  if (!source) return null;

  // Локальные превью не требуют обращения к файловому хранилищу.
  if (source.startsWith('blob:') || source.startsWith('data:')) return source;

  // BaseImage сразу использует существующую заглушку, не отправляя GET в MinIO.
  if (!IS_FILE_SERVICE_ENABLED) return null;

  return isImage(source) ? getFileReadUrl(source) : null;
};
