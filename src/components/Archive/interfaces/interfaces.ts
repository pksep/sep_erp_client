import {
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp, TableHeaderItem } from '@/utils/types/types';
import type { AliasItem } from '@/utils/helpers/alias.utils';
import { ActionEntityTypes } from '@pksep/zod-shared';

export interface TableBodyItem {
  [key: string]: string | number | AliasItem[] | null | undefined;
}

export interface ITable {
  header: TableHeaderItem[];
  body: TableBodyItem[];
}

export interface IArchiveTableProps<T>
  extends IDataTestidProp,
    ITableLoadProps,
    ITableProps {
  dataTourId?: string;
  rowOffset?: number;
  totalCount?: number;
  data: {
    type: ActionEntityTypes;
    header: TableHeaderItem[];
    body: T[];
    placeholder: string;
  };
}

export interface IArchiveTableEmits extends ITableRefreshEmit {
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-search', str: string): void;
  (e: 'unmount-select', id: number | null): void;
}
