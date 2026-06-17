import { IModalStockOrderSubEmit } from '@/components/Sclad/interfaces/interfaces';
import {
  IAttentionState,
  IDiscontinuedState
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { IzdType, Neo4jRelativesStairs } from '@pksep/zod-shared';

export interface ITableStockOrderParentItem
  extends IAttentionState,
    IDiscontinuedState {
  id: number;
  type: IzdType;
  stockOrderId: number;
  entityId: number;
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
  neo4jChildrens: Neo4jRelativesStairs[];
  childrens: ITableStockOrderParentItem[];
  isRelative: boolean;
}

export interface ITableStockOrderParentProps extends IDataTestidProp {
  items: ITableStockOrderParentItem[];
  isLoading?: boolean;
  loadingChildrenIds?: number[];
  loadingRowsCount?: number;
  childrenLoadingRowsCount?: number;
}

export interface ITableStockOrderParentEmit extends IModalStockOrderSubEmit {
  (e: 'load-childrens', item: ITableStockOrderParentItem): void;
}

export interface ITableShipmentOrderParentItem
  extends IAttentionState,
    IDiscontinuedState {
  id: number;
  entityId: number;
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
  deficitOnOrder: number;
  neo4jChildrens: Neo4jRelativesStairs[];
  childrens: ITableShipmentOrderParentItem[];
  isRelative: boolean;
}

export interface ITableShipmentOrderParentProps extends IDataTestidProp {
  items: ITableShipmentOrderParentItem[];
  isLoading?: boolean;
  loadingChildrenIds?: number[];
  loadingRowsCount?: number;
  childrenLoadingRowsCount?: number;
}

export interface ITableShipmentOrderParentEmit {
  (e: 'load-childrens', item: ITableShipmentOrderParentItem): void;
}
