import { StockOrderType } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalOperationProps extends IDataTestidProp {
  operation: any;
  workType: StockOrderType;
}
