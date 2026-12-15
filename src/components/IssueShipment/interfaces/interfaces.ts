import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import {
  IzdType,
  ModelProduct,
  ModelShipments,
  statusShipment
} from '@pksep/zod-shared';

import type { IDataTestidProp } from '@/utils/types/types';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { WarehouseReadinessDateFilterEnum } from '@/utils/filters/warehouse-readiness-date-filter';

export type modelsInclude =
  | IzdType.cbed
  | IzdType.product
  | IzdType.detal
  | IzdType.material;

export interface IModalKomplectProps extends IDataTestidProp, IYModal {
  shipmentId?: number | null;
  change_complect?: any;
  is_change_komplit?: boolean;
  shipments?: any;
}

export interface IModalComplectProps extends IDataTestidProp {
  selectProduct?: ModelProduct | null;
  inEditor?: boolean;
  kol?: number;
  shipment?: ModelShipments;
}

export interface IModalShipmentComplectProps extends IDataTestidProp {
  open: boolean;
  shipment?: ModelShipments | null;
}

export interface IModalShipmentsProps extends IDataTestidProp, IYModal {
  idShipments?: number | null;
  shipmentSclad?: boolean;
}

export interface IModalShipmentsEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-end-animation'): void;
  (e: 'shipment-dispatched'): void;
}

export interface IModalShipmentsListProps
  extends IShipmentsListTableProps,
    IDataTestidProp {}

export interface IPrintComplectProps extends IDataTestidProp {
  shipments?: any;
}

export interface IShComplitProps extends IDataTestidProp {
  sh_complit_id: number;
}

export interface IShipmentsListTableProps extends IDataTestidProp {
  modelsInclude?: modelsInclude[];
  byCustomer?: OrderTypeEnum[];
  showProductName?: boolean;
  showTooltip?: boolean;
  showBuyerName?: boolean;
  width?: string;
  musiltiSelect?: boolean;
}

export interface IShipmentsTableProps extends IDataTestidProp {
  forPrint?: boolean;
  selectedColumns?: ReadonlySet<string>;
  isSclad?: boolean;
  range?: {
    start: string | Date | null;
    end: string | Date | null;
  } | null;
  shipmentSclad?: any;
  parentId?: number;
  isShowKitRemnants?: boolean;
  shipmentStatus?: statusShipment[];
  buyerId?: number | null;
  searchString?: string;
  shipments?: ModelShipments[];
  inModal?: boolean;
  enableSelecting?: boolean;
  deleteIcon?: boolean;
  isFetchError?: boolean;
  warehouseReadinessDateFilter?: WarehouseReadinessDateFilterEnum;
}

export interface IShipmentsTableBlockProps extends IDataTestidProp {
  selectedColumns?: ReadonlySet<string>;
  isSclad?: boolean;
  isShowKitRemnants?: boolean;
  isShowPlus?: boolean;
  enableSelecting?: boolean;
  buyerId?: number | null;
  range?: {
    start: string | Date | null;
    end: string | Date | null;
  } | null;
  searchString?: string;
  shipmentStatus?: statusShipment[];
  warehouseReadinessDateFilter?: WarehouseReadinessDateFilterEnum;
}

export interface IShipmentsTableBlockEmit {
  (e: 'unmount-select-shipment', value: ModelShipments): void;
  (e: 'unmount-buyer-id', value: number | null): void;
  (
    e: 'unmount-range',
    value: {
      start: string | Date | null;
      end: string | Date | null;
    } | null
  ): void;
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-shipment-status', value: statusShipment[]): void;
  (
    e: 'unmount-warehouse-readiness-date-filter',
    value: WarehouseReadinessDateFilterEnum
  ): void;
}

export interface IShipmentsTableEmit {
  (e: 'unmount', value?: ModelShipments | null): void;
  (e: 'unmount-select', value: ModelShipments[]): void;
  (e: 'unmount-delete', value: ModelShipments): void;
  (e: 'unmount-set-props', value: ModelShipments[]): void;
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-refresh'): void;
}

export interface ISortStatusProps extends IDataTestidProp {
  status_on?: statusShipment[];
}

export interface ITableComplectScladProps extends IDataTestidProp {
  shipmentsArr?: any[];
  shipmentSclad?: boolean;
  is_print?: boolean;
}

export interface ITableKomplectProps extends IDataTestidProp {
  shipmentsArr?: any[];
  no_set: boolean;
  fixed_table?: string;
  cheked_show?: boolean;
  remove_show?: boolean;
  select_sh?: number;
  return_dbclick?: boolean;
  is_print?: boolean;
  is_search?: boolean;
  pagination_offset?: number;
}

export interface IShipmentsHeaderProps extends IDataTestidProp {}
