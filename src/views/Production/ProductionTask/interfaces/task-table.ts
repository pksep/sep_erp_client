import { ITableLoadProps, ITableProps } from '@/UI/interfaces/interfaces';
import { StatusProductionTaskEnum, StockOrderType } from '@pksep/zod-shared';

export interface ITaskTableProps extends ITableProps, ITableLoadProps {
  showStatus: boolean;
  status?: StatusProductionTaskEnum;
  style?: string;
  responsibleUserIds?: number | number[];
  productionOperationType?: StockOrderType;
  productionTaskCount?: number;
  productionTasks?: any[];
  inModal?: boolean;
  isSearch?: boolean;
}
