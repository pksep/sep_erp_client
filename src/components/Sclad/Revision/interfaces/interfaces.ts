import { ModelRevision, RevisionEntityTypes } from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface ITableRevisionProps extends IDataTestidProp {
  typeObject?: RevisionEntityTypes;
  entityId?: number;
  selectedItemName?: string;
  initialSearchString?: string;
  queryKey?: string;
}

export interface ITableRevisionPaginationProps extends IDataTestidProp {
  isTypeChanged: boolean;
  typeObject: RevisionEntityTypes;
  totalCount: number;
  items: any[];
  title: string;
  searchStringPlaceholder: string;
  initialSearchString?: string;
  queryKey?: string;
}

export interface IRevisionEmits {
  (e: 'unmount-click', data: ModelRevision): void;
  (e: 'unmount-dbl-click', data: any): void;
  (e: 'unmount', data: any): void;
  (e: 'unmount-clear-data'): void;
}
