import {
  ITableEmit,
  ITableItemPopover,
  ITableItemSelected,
  ITableItemState
} from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalMaterialParentProps extends IDataTestidProp {
  mat_id: number;
}

export interface IModalShipmentsToMaterialProps extends IDataTestidProp {
  izd: any;
  shipments?: any[];
}

export interface ITableMaterialProps extends IDataTestidProp {
  type_view: string;
  sortByWorkings: string;
}

export interface IDeficitMaterialTableItem extends ITableItemState {
  id: number;
  name: string;
  dateUrgency: string;
  dateShipment: string;
  measurement: string;
  deficit: number;
  demand: number;
  remaining: number;
  takingAccountEntity: number;
  status: string;
  statusType: 'red' | 'green';
  minRemaining: number;
  recommendedRemaining: number;
  qunatity: number;
  ordered: number;
  deficitWithProduction: number;
  realReamining: number;
}

export interface IDeficitMaterialTableItemWithActions
  extends IDeficitMaterialTableItem,
    ITableItemPopover,
    ITableItemSelected {}

export interface IDeficitMaterialTableProps extends IDataTestidProp {
  items: IDeficitMaterialTableItem[];
}

export interface IDeficitMaterialTableEmit extends ITableEmit {
  (e: 'unmount-select', ids: number[]): void;
}
