import { IDataTestidProp, TableHeaderItem } from '@/utils/types/types';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

export interface IUniTableProps<T> extends IDataTestidProp {
  data: {
    type: ActionEntityTypes;
    header: TableHeaderItem[];
    body: T[];
    placeholder: string;
    searchString?: string;
  };
}

export interface IUniTableEmits<T> {
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-search', str: string): void;
  (e: 'unmount-click', item: T): void;
  (e: 'unmount-dbl-click', item: T): void;
}
