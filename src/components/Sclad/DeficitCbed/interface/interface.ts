import {
  IAttentionState,
  IDiscontinuedState,
  ITableEmit,
  ITableItemPopover,
  ITableItemSelected,
  ITableProps
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';

export interface IDeficitCbedTableProps extends ITableProps, IDataTestidProp {
  items: IDeficitCbedTableItem[];
}

export interface IDeficitCbedTableEmit extends ITableEmit {}

export interface IDeficitCbedItem extends IAttentionState, IDiscontinuedState {
  id: number;
  designation: string;
  articule: string;
  name: string;
  dateByUrgency: string;
  dateByShipment: string;
  deficit: number;
  demand: number;
  remaining: number;
  status: 'Заказано' | 'Не заказано';
  statusType: 'red' | 'green';
  minRemaining: number;
  recommendedRemaining: number;
  timeNorm: string;
  qunatity: number;
  orderedByProduction: number;
  realRemaining: number;
}

export interface IDeficitCbedTableItem
  extends IDeficitCbedItem,
    ITableItemPopover,
    ITableItemSelected {}
