import type { IDataTestidProp } from '@/utils/types/types';

export interface IFilePaginationProps extends IDataTestidProp {
  /** Номер страницы в запросе документов, начиная с нуля. */
  page: number;
  pageCount: number;
  disabled?: boolean;
  ariaLabel?: string;
}

export interface IFilePaginationEmit {
  (event: 'change', page: number): void;
}
