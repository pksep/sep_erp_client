import { StockOrderType } from '@pksep/zod-shared';
import { ITableLoadProps, ITableProps } from '@/UI/interfaces/interfaces';
import { IProductionTaskItem } from './production-task-extenstions';

export interface ICommonTableProps extends ITableLoadProps, ITableProps {
  items: IProductionTaskItem[];
  typeWorking: StockOrderType;
  changePrioryIdx?: boolean;
  deletePosition?: boolean;
  alwaysEnableSelection?: boolean;
}

export interface ICommonTableEmits {
  (event: 'unmount-change-position', items: IProductionTaskItem[]): void;
  (event: 'scroll', scrollEvent: Event): void;
  (event: 'unmount-search', searchString: string): void;
  (event: 'unmount-refresh'): void;
}
