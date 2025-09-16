import { ITableItemPopover } from '@/UI/interfaces/interfaces';
import { IStateEntity } from '@/utils/interface';
import { IDataTestidProp } from '@/utils/types/types';
import { StockOrderType, WorkingItemType } from '@sep-erp-server/zod-shared';
import { IRangeForDatePicker } from 'sep-yui';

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
  range?: IRangeForDatePicker;
}

export interface IProductionTaskPosition extends IStateEntity {
  id: number;
  idx: number;
  entityId: number;
  entityType: WorkingItemType;
  stockOrderType: StockOrderType;
  name: string;
  image: string;
  designation: string;
  numberOrder: string;
  dateUrgency: string;
  dateShipment: string;
  ordered: number;
  planedByProductionTask: number;
  accessPlaned: number;
  operations: number;
  readness: number;
  deficit: number;
  timeToProduction: string;
  myQuantity: number;
  timeToProductionMyQuantity: string;
}

export interface IProductionTaskPositionWithAction
  extends IProductionTaskPosition,
    ITableItemPopover {}

export interface IProductionTaskPositionTableProps {
  items: IProductionTaskPosition[];
}

export interface IProductionTaskPositionQueueItem {
  id: number;
  queue: number;
}

export interface IProductionTaskPositionTableEmit {
  (e: 'unmount-delete', id: number): void;
  (
    e: 'unmount-change-order',
    quantities: IProductionTaskPositionQueueItem[]
  ): void;
  (e: 'unmount-change-quantity', id: number, quantity: number): void;
}
