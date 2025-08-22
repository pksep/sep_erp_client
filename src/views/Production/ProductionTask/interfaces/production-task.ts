import {
  ITableItemPopover,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalProductionTaskOneProps extends IDataTestidProp {
  productionTaskId: number;
}

export interface IModalProductionTaskOneNewProps extends IYModal {
  id: number | null;
}

export interface IModalProductionTaskOneEmit extends IYModalEmit {}

export interface IProductionTaskConsumerOrder {
  name: string;
  dateUrgency: string;
  dateShipment: string;
}

export interface IProductionTaskPosition {
  id: number;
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
