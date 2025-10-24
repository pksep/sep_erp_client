import {
  EntityTypes,
  ModelRevision,
  ActionEntityTypes
} from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface ITableRevisionProps extends IDataTestidProp {
  typeObject?: EntityTypes | ActionEntityTypes;
  selectedItemName: string;
}

export interface ITableRevisionPaginationProps extends IDataTestidProp {
  isTypeChanged: boolean;
  typeObject: EntityTypes | string;
  totalCount: number;
  items: any[];
  title: string;
  searchStringPlaceholder: string;
}

export interface IRevisionEmits {
  (e: 'unmount-click', data: ModelRevision): void;
  (e: 'unmount-dbl-click', data: any): void;
  (e: 'unmount', data: any): void;
  (e: 'unmount-clear-data'): void;
}
