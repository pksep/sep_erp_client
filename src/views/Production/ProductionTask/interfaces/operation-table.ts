import { StockOrderType } from '@sep-erp-server/zod-shared';

export interface IOperationTableProps {
  operations: any[];
  title: string;
  workType: StockOrderType;
}
