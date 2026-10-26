import {
  ITableEmit,
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit,
  ITableSelectProps,
  ITableSortEmit,
  ITableItemPopoverOption
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import { ProductionPlanSortField } from '@pksep/zod-shared';

export type TMetalloworkingScladSortField = Extract<
  ProductionPlanSortField,
  | ProductionPlanSortField.warehouseReadinessDate
  | ProductionPlanSortField.orderedByProduction
  | ProductionPlanSortField.calculatedCreateTime
  | ProductionPlanSortField.productionDelay
  | ProductionPlanSortField.calculatedStartTimeDelay
  | ProductionPlanSortField.calculateNeedsTime
>;

export interface IMetalloworkingScladTableItem {
  number: number;
  image: string;
  designation: string;
  name: string;
  calculatedNeedTime: string;
  orderedByProduction: number;
  ordered: number;
  demand: number;
  delayProduction: number;
  workStartReadinessDelay?: number | null;
  calculatedStartTimeDelay: number | null;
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
  warehouseReadinessDateValue: string | null;
  description: string;
  attention: boolean;
  discontinued: boolean;
  isOrderedByStockOrder?: boolean;
  shipmentId?: number | null;
}

export interface IMetalloworkinScladTableItemWithActions
  extends IMetalloworkingScladExtensionTableItem {
  isSelected: boolean;
  popovers: ITableItemPopoverOption[];
}

export interface IMetalloworkingScladTableProps
  extends ITableProps,
    ITableSelectProps<keyof IMetalloworkingScladTableItem>,
    IDataTestidProp,
    ITableLoadProps {
  items: IMetalloworkingScladExtensionTableItem[];
  isErrorFetch?: boolean;
}

export interface IMetalloworkingScladTableEmit
  extends ITableEmit,
    ITableRefreshEmit,
    ITableSortEmit<ProductionPlanSortField> {
  (e: 'unmount-select', ids: number[]): void;
  (e: 'unmount-update', detalId: number): void;
  (e: 'unmount-delete-all', metalloworkingId: number): void;
}
