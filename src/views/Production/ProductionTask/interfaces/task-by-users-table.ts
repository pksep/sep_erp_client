import { ITableLoadProps, ITableProps } from '@/UI/interfaces/interfaces';

export interface ITaskByUser {
  id: number;
  tabel: string;
  login: string;
  positionLength: number;
  requiredTime: number;
}

export interface ITaskByUsersTableProps extends ITableLoadProps, ITableProps {
  selectedExcelColumns?: ReadonlySet<string>;
  userPositions: ITaskByUser[];
  productionTaskId?: number;
  dataTestid?: string;
}

export interface ITaskByUsersTableEmits {
  (event: 'unmount-refresh'): void;
}
