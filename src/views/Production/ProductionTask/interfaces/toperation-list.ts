import { IGetOperarationListResponse } from '@/stores/interfaces/production-task';
import { ITableLoadProps } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { StockOrderType } from '@pksep/zod-shared';

export interface ITOperationListProps extends IDataTestidProp, ITableLoadProps {
  operations: IGetOperarationListResponse[];
  productionType?: StockOrderType;
  selectProductionTaskId?: number;
  dataTestid?: string;
}
