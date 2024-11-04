import { StockOrderType } from '@sep-erp-server/zod-shared';

export interface IModalOperationProps {
  operation: any;
  workType: StockOrderType;
}
