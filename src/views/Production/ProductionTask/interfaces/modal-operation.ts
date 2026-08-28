import { StockOrderType } from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import { IYModal } from '@/UI/interfaces/interfaces';

export interface IModalOperationProps extends IDataTestidProp, IYModal {
  operation: any;
  operations: any[];
  workType: StockOrderType;
  qualifiedUsersOnly?: boolean;
}
