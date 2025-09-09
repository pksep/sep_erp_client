import { ITableItemPopover } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { StockOrderType } from '@sep-erp-server/zod-shared';

export interface ITableUserByProductionEmployee {
  countPostion: number;
  countEntity: number;
  time: string;
  operationName?: string;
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

export interface ITableUserByProductionTaskProps extends IDataTestidProp {
  items: ITableUserByProductionTaskItem[];
  orderType: StockOrderType;
}

export interface ITableUserByProductionTaskEmit {
  (e: 'unmount-select-user', id: number): void;
}

export interface ITableTaskByUserItem {
  id: number;
  dateCreate: string;
  type: string;
  timeExecution: string;
  totalPercent: number;
  dateExecution: string;
  description: string;
}

export interface ITableTaskByUserProps extends IDataTestidProp {
  items: ITableTaskByUserItem[];
}

export interface ITableProductionResultWorkItem {
  id: number;
  tabel: string;
  name: string;
  countPosition: number;
  countEntity: number;
  executionTime: number;
}

export interface ITableProductionResultWorkProps extends IDataTestidProp {
  items: ITableProductionResultWorkItem[];
}
