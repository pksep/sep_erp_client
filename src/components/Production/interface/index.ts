import { ITableItemPopover } from '@/UI/interfaces/interfaces';

export interface ITableUserByProductionEmployee {
  countPostion: number;
  countEntity: number;
  time: string;
  operation?: string;
}

export interface ITableUserByProductionTaskItem {
  id: number;
  tabelNumber: string;
  name: string;
  employee: ITableUserByProductionEmployee;
  currentEmployee: ITableUserByProductionEmployee[];
}

export interface ITableUserByProductionTaskItemWithAction
  extends ITableUserByProductionTaskItem,
    ITableItemPopover {}

export interface ITableUserByProductionTaskProps {
  items: ITableUserByProductionTaskItem[];
}
