import { TRecourceEntity } from '@/components/Recources/interface/interface';
import {
  IOrderTooltip,
  TOrderTypeTooltip
} from '@/components/Sclad/Order/interface';
import { EnumOrderSuppliers } from '@/components/Sclad/OrderSuppliers/enum';
import {
  IModalActionEmit,
  ITableEmit,
  ITableItemPopover,
  ITableRefreshEmit,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import type { IPermissionDisabledDirectiveValue } from '@/utils/directives/interface/v-permission-disabled.interface';
import {
  EntityTypes,
  EnumEntityDeliveryItem,
  EnumStatusOrder,
  ModelDeliveries,
  ModelStockOrder,
  StockOrderType,
  WarehouseReadinessDateFilterEnum
} from '@pksep/zod-shared';

export interface IOrderSuppliersRouteProps {
  q?: string;
  rangeStart?: string | null;
  rangeEnd?: string | null;
  type?: string;
  status?: EnumStatusOrder[];
  warehouseReadinessDateFilter?: WarehouseReadinessDateFilterEnum;
}

export interface IModalAddOrderProps extends IDataTestidProp {
  orderParametr: any;
  only_view?: boolean;
  dataTestid?: string;
}

export interface ISelectTypeObjectProps extends IDataTestidProp {
  typeComing: string;
}

export interface IOrderSuppliersTableEmit
  extends ITableEmit,
    ITableRefreshEmit {
  (e: 'unmount-delete-stock-order', stockOrderId: number): void;
}

export type TOrderSuppliersBadges = 'yellow' | 'green' | 'red' | 'pink';

export type TOrderSuppliersNameBadges = 'blue' | 'violet';

export interface IOrderSuppliersItem {
  id: number;
  companyId?: number;
  numberOrder: string;
  description?: string;
  dateCreation: string;
  name: string;
  nameBadgesStatus?: TOrderSuppliersNameBadges;
  stockType?: StockOrderType;
  numberBill: string;
  sum: number;
  dateArrival: string;
  status: string;
  badgesStatus: TOrderSuppliersBadges;
  type: EnumOrderSuppliers;
  tooltips: IOrderTooltip[];
  tooltipType: TOrderTypeTooltip;
}

export interface IModalCreateOrderSuppliersEmit extends IYModalEmit {
  (e: 'unmount-create-delivery', delivery: ModelDeliveries): void;
  (e: 'unmount-create-stock-order', stockOrder: ModelStockOrder): void;
}

export interface IModalProviderOrderSupplyProps
  extends IYModal,
    IDataTestidProp {
  deliveryId: number | null;
}

export interface ITemplateModalOrderSuppliersProps
  extends IYModal,
    IDataTestidProp {
  actionDisabled?: boolean;
  actionPermission?: IPermissionDisabledDirectiveValue;
  isCanPrint?: boolean;
}

export interface ITemplateModalOrderSuppliersEmit
  extends IYModalEmit,
    IModalActionEmit {}

export interface IModalAddStockOrderSupplyProps
  extends IYModal,
    IDataTestidProp {
  typeItem: EntityTypes;
}

export interface IModalAddStockOrderSupplyEmit extends IYModalEmit {
  (e: 'unmount-create-stock-order', stockOrder: ModelStockOrder): void;
}

export interface IStockOrderSupplyItem {
  id: number;
  type: EntityTypes;
  designation: string;
  image: string;
  name: string;
  onStorage: number;
  orderedFromCompany: number;
  minRemeining: number;
  orderedOnProduction: number;
  quantity: number;
}

export interface IStockOrderSupplyTableItem
  extends IStockOrderSupplyItem,
    ITableItemPopover {
  isSelected: boolean;
}

export interface IStockOrderSupplyChoosedItem extends IStockOrderSupplyItem {
  myQuantity: number;
}

export interface IStockOrderSupplyTableProps extends IDataTestidProp {
  type: EntityTypes;
  items: IStockOrderSupplyItem[];
  hidedIds?: number[];
}

export interface IStockOrderSupplyEmit extends ITableEmit {
  (e: 'unmount-select', selectedItemsId: number[]);
}

export interface IStockChoosedOrderSupplyTableProps extends IDataTestidProp {
  type: EntityTypes;
  items: IStockOrderSupplyChoosedItem[];
}

export interface IStockChoosedOrderSupplyTableEmit {
  (e: 'unmount-delete-item', id: number): void;
  (e: 'unmount-change-item', data: { id: number; myQuantity: number }): void;
}

export interface IModelAddProviderOrderSupplyEmit extends IYModalEmit {
  (e: 'unmount-archive-purchase-request', id: number): void;
  (e: 'unmount-create', delivery: ModelDeliveries): void;
}

export interface IModalAddProviderOrderSupplyProps
  extends IYModal,
    IDataTestidProp {
  switchesType?: EnumEntityDeliveryItem[];
  selectedItems?: (TRecourceEntity & { myQuantity?: number })[];
  isMaterialDeficitOrder?: boolean;
  purchaseRequestIds?: number[];
  actionPermission?: IPermissionDisabledDirectiveValue;
}

export interface IUseDeliverySupplyFormOptions {
  isMaterialDeficitOrder?: boolean;
  getMaterialPurchaseRequestIds?: () => number[] | undefined;
}
