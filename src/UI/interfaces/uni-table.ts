import {
  ClassValue,
  IDataTestidProp,
  TableHeaderItem
} from '@/utils/types/types';
import { ActionEntityTypes } from '@pksep/zod-shared';
import type {
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit
} from '@/UI/interfaces/interfaces';
import type { IPermissionDisabledDirectiveValue } from '@/utils/directives/interface/v-permission-disabled.interface';

export interface IUniTableProps<T extends { styleClass?: ClassValue }>
  extends IDataTestidProp,
    ITableLoadProps,
    ITableProps {
  data: {
    type: ActionEntityTypes;
    header: TableHeaderItem[];
    body: T[];
    placeholder: string;
    searchString?: string;
  };
  translationPrefix?: string;
  dataTourId?: string;
  /** Скрывается, если поиск размещён в панели владельца таблицы. */
  showSearch?: boolean;
  usePageWindow?: boolean;
  linkCellLabels?: string[];
  linkPermission?: IPermissionDisabledDirectiveValue;
}

export interface IUniTableEmits<T> extends ITableRefreshEmit {
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-search', str: string): void;
  (e: 'unmount-click', item: T): void;
  (e: 'unmount-dbl-click', item: T): void;
  (e: 'unmount-select', item: Set<number>): void;
}
