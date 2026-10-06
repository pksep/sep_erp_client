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
import { IExtenstionOptions } from '@/utils/extensions/interface';
import {
  EntityCommonSpecificationArray,
  ModelShipments,
  OrderTypeEnum,
  ProductionPlanSortField,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import type { LocationQueryValue } from 'vue-router';

export interface IDeficitCbedTableFilters {
  searchValue?: string;
  statusWorking?: statusWorkingsDeficit;
  ordersIds?: number[];
  orderType?: OrderTypeEnum;
  isDiscontinued?: LocationQueryValue;
  warehouseReadinessDateFilter?: LocationQueryValue;
}

export interface IDeficitCbedTableOptions extends IExtenstionOptions {
  filters?: IDeficitCbedTableFilters;
}

export interface IDeficitCbedRouteProps {
  q?: string;
  statusWorking?: statusWorkingsDeficit;
  ordersIds?: string | string[];
  orderType?: OrderTypeEnum;
  isDiscontinued?: LocationQueryValue;
  warehouseReadinessDateFilter?: LocationQueryValue;
}

export interface IDeficitCbedTableProps
  extends ITableProps,
    IDataTestidProp,
    ITableLoadProps {
  items: IDeficitCbedItem[];
  isErrorFetch?: boolean;
  selectedColumns?: ReadonlySet<string>;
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
  actualShipment?: ModelShipments;
}

export interface IDeficitCbedTableItem
  extends IDeficitCbedItem,
    ITableItemPopover,
    ITableItemSelected {}
