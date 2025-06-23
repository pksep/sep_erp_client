import {
  EnumOrderSuppliers,
  EnumOrderSuppliersItem
} from '@/components/Sclad/OrderSuppliers/enum';
import {
  IModalAction,
  ITableEmit,
  IYModal,
  IYModalEmit
} from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
export interface IModalAddOrderProps extends IDataTestidProp {
  orderParametr: any;
  only_view?: boolean;
  dataTestid?: string;
}

export interface ISelectTypeObjectProps extends IDataTestidProp {
  typeComing: string;
}

export interface IOrderSuppliersTootilip {
  designation: string;
  name: string;
  quantity: number;
  note: string;
}
export interface IOrderSuppliersTableEmit extends ITableEmit {
  (e: 'unmount-delete-stock-order', stockOrderId: number): void;
}

export interface IOrderSuppliersItem {
  id: number;
  numberOrder: string;
  dateCreation: string;
  name: string;
  numberBill: string;
  sum: number;
  dateArrival: string;
  status: string;
  badgesStatus: 'yellow' | 'green' | 'red' | 'pink';
  type: EnumOrderSuppliers;
  tooltips: IOrderSuppliersTootilip[];
}

export interface IModalCreateOrderSuppliersEmit extends IYModalEmit {}

export interface ITemplateModalOrderSuppliersEmit
  extends IYModalEmit,
    IModalAction {}

export interface IModalAddStockOrderSupplyProps extends IYModal {
  typeItem: EnumOrderSuppliersItem;
}
