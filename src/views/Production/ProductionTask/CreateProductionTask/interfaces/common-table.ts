import { StockOrderType } from '@sep-erp-server/zod-shared';

export interface ICommonTableProps {
  items: any[];
  typeWorking: StockOrderType;
  changePrioryIdx?: boolean;
  deletePosition?: boolean;
}
