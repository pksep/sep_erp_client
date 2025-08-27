import { StockOrderType } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import { IYModal } from '@/UI/interfaces/interfaces';

export interface IModalOperationProps extends IDataTestidProp, IYModal {
  operation: any;
  workType: StockOrderType;
}
