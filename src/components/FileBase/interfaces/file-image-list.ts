import type { IDataTestidProp } from '@/utils/types/types';
import type {
  IFileImageCardFile,
  TFileImageCardAction
} from './file-image-card';

export type TFileDisplayMode = 'list' | 'grid';

/** Граница загруженных файлов до запроса следующей порции. */
export interface IFileGridPaginationAnchor {
  count: number;
  lastFileKey: number | string;
  boundaryTop: number;
}

export interface IFileImageListProps extends IDataTestidProp {
  files: IFileImageCardFile[];
  isLoading?: boolean;
  isPaginating?: boolean;
  isErrorFetch?: boolean;
  /** Отличает пустую папку от отсутствия результатов поиска или фильтрации. */
  isFiltered?: boolean;
  hasMore?: boolean;
  canMoveFiles?: boolean;
}

export interface IFileImageListEmit {
  (
    event: 'action',
    action: TFileImageCardAction,
    file: IFileImageCardFile
  ): void;
  (event: 'refresh' | 'loadMore'): void;
}
