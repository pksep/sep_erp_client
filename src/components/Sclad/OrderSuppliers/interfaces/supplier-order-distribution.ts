import type {
  IMaterialPurchaseRequestSummary,
  IMaterialPurchaseSupplier
} from '@/api/interface/material-purchase-request.interface';
import type { IDeliveryItem } from '@/components/Delivery/interface';

export interface IAttachedSupplierOrderRequest
  extends IMaterialPurchaseRequestSummary {
  materialIds: number[];
}

export interface ISupplierOrderAttachedRequestsProps {
  requests: IAttachedSupplierOrderRequest[];
  busy: boolean;
  loading: boolean;
  hasPending: boolean;
}

export interface ISupplierOrderCompany {
  id: number;
  name: string;
}

export interface ISupplierOrderGroup {
  company: ISupplierOrderCompany;
  items: IDeliveryItem[];
  numberAccount: string;
  nds: number;
  getItemSum: (item: IDeliveryItem) => number;
}

export interface ISupplierOrderDistributionProps {
  items: IDeliveryItem[];
  groups: ISupplierOrderGroup[];
  offers: Map<number, IMaterialPurchaseSupplier[]>;
  savedOrders: Map<number, string>;
  date: Date | null;
  loading: boolean;
  error: boolean;
  busy: boolean;
}

export interface ISupplierOrderDistributionEmit {
  assign: [materialId: number, company: ISupplierOrderCompany];
  'choose-supplier': [materialId: number];
  unassign: [materialId: number];
  'change-item': [item: IDeliveryItem];
  'delete-item': [materialId: number];
  'set-account': [companyId: number, value: string];
  'set-nds': [companyId: number, value: number];
  reload: [];
}
