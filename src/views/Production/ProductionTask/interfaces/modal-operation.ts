import { StockOrderType } from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { IUniqueOperation } from '../CreateProductionTask/interfaces/production-task-extenstions';

export interface IModalOperationProps extends IDataTestidProp, IYModal {
  operation: IUniqueOperation;
  operations: IUniqueOperation[];
  workType: StockOrderType;
  qualifiedUsersOnly?: boolean;
  refreshOperations?: () => Promise<boolean>;
}
