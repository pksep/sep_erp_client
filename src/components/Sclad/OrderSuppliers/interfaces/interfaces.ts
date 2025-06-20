import {
  EnumOrderSuppliers,
  EnumOrderSuppliersItemStatus
} from '@/components/Sclad/OrderSuppliers/enum';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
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
  disgnation: string;
  name: string;
  quantity: string;
  note: string;
}

export interface IOrderSuppliersItem {
  id: number;
  numberOrder: string;
  dateCreation: string;
  name: string;
  numberBill: string;
  sum: number;
  dateArrival: string;
  status: EnumOrderSuppliersItemStatus;
  badgesStatus: 'yellow' | 'green' | 'red' | 'pink';
  type: EnumOrderSuppliers;
  tooltips: IOrderSuppliersTootilip[];
}

export interface IModalCreateOrderSuppliersEmit extends IYModalEmit {}
