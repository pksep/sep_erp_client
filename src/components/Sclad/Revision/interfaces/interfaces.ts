import { EntityTypes, ModelRevision } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface ITableRevisionProps extends IDataTestidProp {
  typeObject?: EntityTypes;
  selectedItemName: string;
}

export interface ITableRevisionPaginationProps extends IDataTestidProp {
  isTypeChanged: boolean;
  typeObject: EntityTypes;
  totalCount: number;
  items: ModelRevision[];
  title: string;
  searchStringPlaceholder: string;
}

export interface IRevisionEmits {
  (e: 'unmount-click', data: ModelRevision): void;
  (e: 'unmount-dbl-click', data: ModelRevision): void;
  (e: 'unmount', data: ModelRevision): void;
  (e: 'unmount-clear-data'): void;
}
