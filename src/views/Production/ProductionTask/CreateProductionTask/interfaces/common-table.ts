import { StockOrderType } from '@pksep/zod-shared';
import { ITableLoadProps, ITableProps } from '@/UI/interfaces/interfaces';

export interface ICommonTableProps extends ITableLoadProps, ITableProps {
  items: any[];
  typeWorking: StockOrderType;
  changePrioryIdx?: boolean;
  deletePosition?: boolean;
}

export interface ICommonTableEmits {
  (event: 'unmount-change-position', items: any[]): void;
  (event: 'scroll', scrollEvent: Event): void;
  (event: 'unmount-search', searchString: string): void;
  (event: 'unmount-refresh'): void;
}
