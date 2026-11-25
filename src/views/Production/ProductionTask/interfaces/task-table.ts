import { ITableLoadProps, ITableProps } from '@/UI/interfaces/interfaces';
import {
  ProductionTaskListItemZodType,
  StatusProductionTaskEnum,
  StockOrderType
} from '@pksep/zod-shared';

export interface ITaskTableProps extends ITableProps, ITableLoadProps {
  showStatus: boolean;
  status?: StatusProductionTaskEnum;
  style?: string;
  responsibleUserIds?: number | number[];
  productionOperationType?: StockOrderType;

  productionTaskCount?: number;
  productionTasks?: ProductionTaskListItemZodType[];
  inModal?: boolean;
  isSearch?: boolean;
}

/** Строки источника и цели при проверке допустимости переноса ПЗ. */
export interface ITaskTableMoveEvent {
  draggedContext: { element: ProductionTaskListItemZodType };
  relatedContext: { element?: ProductionTaskListItemZodType };
}
