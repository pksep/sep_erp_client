import {
  ITableEmit,
  ITableLoadProps,
  ITableProps,
  ITableSelectProps,
  ITableSortEmit
} from '@/UI/interfaces/interfaces';
import { TOrderedWarehouseReadinessCalculatedSortField } from '@/utils/interface/sorting';
import { IDataTestidProp } from '@/utils/types/types';

export interface IMetalloworkingScladTableItem {
  number: number;
  image: string;
  designation: string;
  name: string;
  orderedByProduction: number;
  ordered: number;
  dateShipment: string;
  demand: number;
  minRemainingDeficit: number;
  countOnWarehouse: number;
  operations: number;
  readness: number;
  warehouseReadinessDate: string;
  requiredDate: string;
}

export interface IMetalloworkingScladExtensionTableItem
  extends Omit<IMetalloworkingScladTableItem, 'number'> {
  id: number;
  entityId: number;
  description: string;
  attention: boolean;
  discontinued: boolean;
  isOrderedByStockOrder?: boolean;
}

export interface IMetalloworkinScladTableItemWithActions
  extends IMetalloworkingScladExtensionTableItem {
  isSelected: boolean;
  popovers: { value: string; function: () => void }[];
}

export interface IMetalloworkingScladTableProps
  extends ITableProps,
    ITableSelectProps<keyof IMetalloworkingScladTableItem>,
    IDataTestidProp,
    ITableLoadProps {
  items: IMetalloworkingScladExtensionTableItem[];
}

export interface IMetalloworkingScladTableEmit
  extends ITableEmit,
    ITableSortEmit<TOrderedWarehouseReadinessCalculatedSortField> {
  (e: 'unmount-select', ids: number[]): void;
  (e: 'unmount-update', detalId: number): void;
  (e: 'unmount-delete-all', metalloworkingId: number): void;
}
