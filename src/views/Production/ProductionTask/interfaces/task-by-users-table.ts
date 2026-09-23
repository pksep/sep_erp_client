import { ITableLoadProps, ITableProps } from '@/UI/interfaces/interfaces';
import { StockOrderType } from '@pksep/zod-shared';

export interface ITaskByUserOperation {
  id: number;
  name: string;
  positionLength: number;
  requiredTime: number;
}

export interface ITaskByUser {
  id: number;
  tabel: string;
  login: string;
  positionLength: number;
  requiredTime: number;
  operations?: ITaskByUserOperation[];
}

export interface ITaskByUserOperationGroup {
  user: ITaskByUser;
  operations: (ITaskByUserOperation | null)[];
}

export interface ITaskByUsersTableProps extends ITableLoadProps, ITableProps {
  selectedExcelColumns?: ReadonlySet<string>;
  userPositions: ITaskByUser[];
  productionTaskId?: number;
  productionOperationType?: StockOrderType;
  showOperations?: boolean;
  dataTestid?: string;
}

export interface ITaskByUsersTableEmits {
  (event: 'unmount-refresh'): void;
}
