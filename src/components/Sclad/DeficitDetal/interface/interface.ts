import { IModalStockOrderSubEmit } from '@/components/Sclad/interfaces/interfaces';
import {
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
  detalParametrsField,
  ModelDocuments,
  OrderTypeEnum,
  ProductionPlanSortField,
  ModelTechProcess,
  statusWorkingsDeficit,
  ModelShipments
} from '@pksep/zod-shared';
import type { LocationQueryValue } from 'vue-router';

export interface IDeficitDetalTableFilters {
  searchString?: string;
  statusWorking?: statusWorkingsDeficit;
  ordersIds?: number[];
  orderType?: OrderTypeEnum;
  isDiscontinued?: LocationQueryValue;
  warehouseReadinessDateFilter?: LocationQueryValue;
}

export interface IDeficitDetalTableOptions extends IExtenstionOptions {
  filters?: IDeficitDetalTableFilters;
}

export interface IDeficitDetalRouteProps {
  q?: string;
  statusWorking?: statusWorkingsDeficit;
  ordersIds?: string | string[];
  orderType?: OrderTypeEnum;
  isDiscontinued?: LocationQueryValue;
  warehouseReadinessDateFilter?: LocationQueryValue;
}

export interface IDeficitDetalTableItem extends ITableItemState {
  id: number;
  designation: string;
  name: string;
  deficit: number;
  demand: number;
  quantity: number;
  status: string;
  statusType: TDetalDeficitStatus;
  minRemaining: number;
  recommendedRemaining: number;
  cnc: string;
  normalTime: string;
  myQuantity: number;
  productionOrdered: number;
  deficitTakeIntoAccount: number;
  realRemaining: number;
  techProcess?: ModelTechProcess;
  document: ModelDocuments[];
  parametrs: detalParametrsField;
  shipmentsCount: number;
  shipment: ModelShipments | undefined | null;
  actualShipmentId: number | null;
  warehouseReadinessDate: string;
}

export interface IDeficitDetalTableItemWithAction
  extends IDeficitDetalTableItem,
    ITableItemPopover,
    ITableItemSelected {}

export interface IDeficitDetalTableProps
  extends ITableProps,
    ITableLoadProps,
    IDataTestidProp {
  detals: IDeficitDetalTableItem[];
  isErrorFetch?: boolean;
  selectedColumns?: ReadonlySet<string>;
}

export interface IDeficitDetalTableEmit
  extends IModalStockOrderSubEmit,
    ITableRefreshEmit,
    ITableSortEmit<
      Extract<
        ProductionPlanSortField,
        ProductionPlanSortField.warehouseReadinessDate
      >
    > {
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-click', id: number): void;
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-select', items: IDeficitDetalTableItemWithAction[]): void;
  (e: 'unmount-open-description', description: string): void;
  (e: 'unmount-open-order', id: number): void;
  (e: 'unmount-open-detal', id: number): void;
  (e: 'unmount-open-tech-process', detal: IDeficitDetalTableItem): void;
}

export type TDetalDeficitStatus = 'green' | 'red';
