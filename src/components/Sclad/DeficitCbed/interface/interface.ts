import { IModalStockOrderSubEmit } from '@/components/Sclad/interfaces/interfaces';
import {
  ITableEmit,
  ITableItemPopover,
  ITableItemSelected,
  ITableItemState,
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit,
  ITableSortEmit
} from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';
import {
  EntityCommonSpecificationArray,
  ProductionPlanSortField
} from '@pksep/zod-shared';

export interface IDeficitCbedTableProps
  extends ITableProps,
    IDataTestidProp,
    ITableLoadProps {
  items: IDeficitCbedItem[];
  isErrorFetch?: boolean;
}

export interface IDeficitCbedTableEmit
  extends ITableEmit,
    ITableRefreshEmit,
    IModalStockOrderSubEmit,
    ITableSortEmit<
      Extract<
        ProductionPlanSortField,
        ProductionPlanSortField.warehouseReadinessDate
      >
    > {
  (e: 'unmount-select', items: IDeficitCbedTableItem[]): void;
}

export interface IDeficitCbedItem extends ITableItemState {
  id: number;
  designation: string;
  name: string;
  deficit: number;
  demand: number;
  remaining: number;
  status: 'Заказано' | 'Не заказано';
  statusType: 'red' | 'green';
  minRemaining: number;
  recommendedRemaining: number;
  timeNorm: string;
  myQuantity: number;
  orderedByProduction: number;
  realRemaining: number;
  shipmentsCount: number;
  listCbed: EntityCommonSpecificationArray | null;
  warehouseReadinessDate: string;
}

export interface IDeficitCbedTableItem
  extends IDeficitCbedItem,
    ITableItemPopover,
    ITableItemSelected {}
