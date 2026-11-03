import type {
  RevisionEntityTypes,
  RevisionUpdateDtoZodType
} from '@pksep/zod-shared';
import type { IModalRightProps } from '@/UI/interfaces/modal-right';
import type { ITableRevisionPaginationProps } from './interfaces';

/** Параметры открытия ревизии из строки складской спецификации. */
export interface IModalRevisionProps extends IModalRightProps {
  entityId?: number;
  typeObject: RevisionEntityTypes;
}

/** События закрытия окна и успешного сохранения складского остатка. */
export interface IModalRevisionEmits {
  (event: 'unmount-close'): void;
  (event: 'unmount-update', data: RevisionUpdateDtoZodType): void;
}

/** Локальные фильтры и строки, изолированные от открытой страницы склада. */
export interface IModalRevisionState {
  typeObject: RevisionEntityTypes;
  entityId: number | null;
  searchString: string;
  page: number;
  items: ITableRevisionPaginationProps['items'];
  totalCount: number;
  isLoading: boolean;
  isPaginating: boolean;
  isScrolling: boolean;
  isSaving: boolean;
  isFetchError: boolean;
  selectedItemId: number | null;
}
