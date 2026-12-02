import { IDataTestidProp } from '@/utils/types/types';
import type { IBaseImageProps } from '@/UI/Files/interface';

export interface ITableImagePreviewProps extends IBaseImageProps {
  thumbnailPath?: string | null;
}

export interface ITableImageProps extends IDataTestidProp {
  avaPath: string | null | undefined;
  avaAlt: string | null | undefined;
  /** undefined запускает пакетный поиск; null означает отсутствие миниатюры. */
  thumbnailPath?: string | null;
  scrolledElement?: HTMLElement | undefined | null;
}
