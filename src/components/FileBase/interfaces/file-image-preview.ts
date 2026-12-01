import type { IBaseImageProps } from '@/UI/Files/interface';

/** Превью сохраняет правила BaseImage и учитывает изменение содержимого файла. */
export interface IFileImagePreviewProps extends IBaseImageProps {
  version?: string;
}
