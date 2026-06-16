import {
  IAttentionState,
  IDiscontinuedState
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { IzdType } from '@pksep/zod-shared';

export interface ITableStockOrderParentItem
  extends IAttentionState,
    IDiscontinuedState {
  id: number;
  type: IzdType;
  designation: string;
  name: string;
  image: string;
  numberStorageOrder: string;
  dateOrderd: string;
  warehouseReadinessDate: string;
  calculatedCreateTime: string;
  countOnOrder: number;
  demand: number;
  comingOrder: number;
  deficitOnOrder: number;
  children?: ITableStockOrderParentItem[];
}

export interface ITableStockOrderParentProps extends IDataTestidProp {
  items: ITableStockOrderParentItem[];
}

export interface ITableShipmentOrderParentItem
  extends IAttentionState,
    IDiscontinuedState {
  id: number;
  type: IzdType;
  designation: string;
  name: string;
  image: string;
  numberCustomerOrder: string;
  dateOrderd: string;
  plannedShipmentDate: string;
  warehouseReadinessDate: string;
  calculatedCreateTime: string;
  countOnOrder: number;
  demand: number;
  comingOrder: number;
  deficitOnOrder: number;
  children?: ITableShipmentOrderParentItem[];
}

export interface ITableShipmentOrderParentProps extends IDataTestidProp {
  items: ITableShipmentOrderParentItem[];
}
