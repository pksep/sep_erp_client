import {
  ModelRemain,
  ModelRevision,
  RevisionEntityTypes
} from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import { ITableEmit, ITableLoadProps } from '@/UI/interfaces/interfaces';

export interface IMaterialAliasSnapshotItem {
  alias: string;
  default: boolean;
}

export interface ITableRevisionProps extends IDataTestidProp {
  typeObject?: RevisionEntityTypes;
  entityId?: number;
  selectedItemName?: string;
  initialSearchString?: string;
  queryKey?: string;
}

export interface ITableRevisionPaginationProps
  extends IDataTestidProp,
    ITableLoadProps {
  isTypeChanged: boolean;
  typeObject: RevisionEntityTypes;
  totalCount: number;
  items: (ModelRemain & {
    articl: string;
    attention: boolean;
    modalQuantity: number;
    aliases_snapshot?: IMaterialAliasSnapshotItem[];
  })[];
  title: string;
  searchStringPlaceholder: string;
  initialSearchString?: string;
  queryKey?: string;
  syncQuery?: boolean;
}

export interface IRevisionEmits extends ITableEmit {
  (e: 'unmount-click', data: ModelRevision): void;
  (e: 'unmount-dbl-click', data: any): void;
  (e: 'unmount', data: any): void;
  (e: 'unmount-clear-data'): void;
}
