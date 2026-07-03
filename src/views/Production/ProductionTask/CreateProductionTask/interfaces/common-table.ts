import { StockOrderType } from '@pksep/zod-shared';
import { ITableLoadProps } from '@/UI/interfaces/interfaces';

export interface ICommonTableProps extends ITableLoadProps {
  items: any[];
  typeWorking: StockOrderType;
  changePrioryIdx?: boolean;
  deletePosition?: boolean;
}
