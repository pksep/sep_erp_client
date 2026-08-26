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
import type { IDataTestidProp } from '@/utils/types/types';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import type {
  EnumEntityDeliveryItem,
  InstansMaterial,
  InstansTypeInstrument,
  IUnitsMeasurement,
  MaterialDeficitSortField,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import type { LocationQueryValue } from 'vue-router';

export interface IDeficitMaterialTableFilters {
  searchValue?: string;
  selectedStatusWorking?: statusWorkingsDeficit;
  selectedEntityType?: EnumEntityDeliveryItem;
  selectedEntitySubType?: InstansMaterial | InstansTypeInstrument;
  selectedTypeOrder?: OrderTypeEnum;
  selectedOrderIds?: number[];
  entityTypeId?: number;
  entitySubtypeId?: number;
  warehouseReadinessDateFilter?: LocationQueryValue;
}

export interface IDeficitMaterialTableOptions extends IExtenstionOptions {
  filters?: IDeficitMaterialTableFilters;
}

export interface IDeficitMaterialRouteProps {
  q?: string;
  sTypeEntity?: EnumEntityDeliveryItem;
  sSubtypeEntity?: string;
  statusWorking?: statusWorkingsDeficit;
  ordersIds?: string[];
  orderType?: OrderTypeEnum;
  entityTypeId?: string;
  entitySubtypeId?: string;
  warehouseReadinessDateFilter?: LocationQueryValue;
}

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

export interface IMaterialAliasSnapshotItem {
  alias: string;
  default: boolean;
}

export interface IDeficitMaterialUnitItem {
  myQuantity: number;
  deficitWithProduction: number;
  realReamining: number;
  ordered: number;
  measurementId: number;
  measurement: string;
  deficit: number;
  demand: number;
  remaining: number;
  takingAccountEntity: number;
  status: string;
  statusType: 'red' | 'green';
  minRemaining: number;
  recommendedRemaining: number;
}

export interface IDeficitMaterialItem extends ITableItemState {
  id: number;
  name: string;
  aliases_snapshot: IMaterialAliasSnapshotItem[];
  plannedDeliveryDate: string;
  dateShipment: string;
  inKit: number;
  primaryUnitId: number;
  unitItems: IDeficitMaterialUnitItem[];
  originUnits: IUnitsMeasurement[];
}

export interface IDeficitMaterialItemWithActions
  extends IDeficitMaterialItem,
    ITableItemPopover,
    ITableItemSelected {}

export interface IDeficitMaterialTableProps
  extends IDataTestidProp,
    ITableProps,
    ITableLoadProps {
  items: IDeficitMaterialItem[];
  isErrorFetch?: boolean;
}

export interface IDeficitMaterialTableEmit
  extends ITableEmit,
    ITableRefreshEmit,
    ITableSortEmit<MaterialDeficitSortField> {
  (e: 'unmount-select', ids: IDeficitMaterialItem[]): void;
}
