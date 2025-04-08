import { IGetOperarationListResponse } from '@/stores/interfaces/production-task';
import { StockOrderType } from '@sep-erp-server/zod-shared';

export interface ITOperationListProps {
  operations: IGetOperarationListResponse[];
  productionType?: StockOrderType;
  selectProductionTaskId?: number;
  dataTestid?: string;
}
