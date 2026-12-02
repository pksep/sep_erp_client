import { IModalStockOrderSubEmit } from '@/components/Sclad/interfaces/interfaces';
import {
  IAttentionState,
  IDiscontinuedState
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import type { IProductionTaskHighlightEntity } from '@/components/Production/interface/parent-highlight';
import {
  IzdType,
  Neo4jRelativesStairs,
  PlanningOrderAccordionNode,
  PlanningOrderDocument
} from '@pksep/zod-shared';

export interface IStockOrderParentMetrics {
  demand: number;
  comingOrder: number;
  deficitOnOrder: number;
}

export interface ITableStockOrderParentItem
  extends IAttentionState,
    IDiscontinuedState {
  id: number;
  stockOrderId: number;
  entityId: number;
  loadedId: string | number;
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
  neo4jChildrens: Neo4jRelativesStairs[];
  childrens: ITableStockOrderParentItem[];
  isRelative: boolean;
  relativeOrderMetrics: IStockOrderParentMetrics | null;
}

export interface ITableStockOrderParentProps extends IDataTestidProp {
  items: ITableStockOrderParentItem[];
  isLoading?: boolean;
  isFetchError?: boolean;
  loadingChildrenIds?: Array<string | number>;
  loadingRowsCount?: number;
  childrenLoadingRowsCount?: number;
}

export interface ITableStockOrderParentEmit extends IModalStockOrderSubEmit {
  (e: 'load-childrens', item: ITableStockOrderParentItem): void;
  (e: 'error-handler'): void;
  (e: 'unmount-updated'): void;
}

export interface ITableShipmentOrderParentItem
  extends IAttentionState,
    IDiscontinuedState {
  id: number;
  entityId: number;
  type: IzdType;
  loadedId: string | number;
  designation: string;
  name: string;
  image: string;
  numberCustomerOrder: string;
  dateOrderd: string;
  plannedShipmentDate: string;
  warehouseReadinessDate: string;
  calculatedCreateTime: string;
  entityCalculatedCreateTime: string;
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
  isFetchError?: boolean;
  loadingChildrenIds?: Array<string | number>;
  loadingRowsCount?: number;
  childrenLoadingRowsCount?: number;
}

export interface ITableShipmentOrderParentEmit {
  (e: 'load-childrens', item: ITableShipmentOrderParentItem): void;
  (e: 'error-handler'): void;
}

export interface ITableDemandOrderItem
  extends Omit<PlanningOrderAccordionNode, 'children'> {
  id: string;
  children: ITableDemandOrderItem[];
}

export interface ITableDemandOrderTransformItem
  extends Omit<PlanningOrderAccordionNode, 'children'> {
  id: string;
  children: ITableDemandOrderTransformItem[];
  sourceStockOrder: PlanningOrderDocument | null;
  sourceShipmentOrder: PlanningOrderDocument | null;
  stockOrders: PlanningOrderDocument[];
  productionTasks: PlanningOrderDocument[];
}

export interface ITableDemandOrderProps extends IDataTestidProp {
  parentHighlightSource?: IProductionTaskHighlightEntity | null;
  targetEntityType: IzdType;
  items: ITableDemandOrderItem[];
  isLoading?: boolean;
  isFetchError?: boolean;
  loadingRowsCount?: number;
}

export interface ITableDemandOrderEmit {
  (e: 'error-handler'): void;
}
