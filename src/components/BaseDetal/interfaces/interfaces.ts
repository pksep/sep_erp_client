import { IzdType } from '@sep-erp-server/zod-shared';
import { IListType } from '@/layouts/interfaces/interfaces';

export interface IListDetalType extends IListType {}

export interface IHaracteristicZagProps {
  parent: any;
  mat_zag_props?: any;
  mat_zag_zam_props?: any;
  acess?: boolean;
}

export interface IModalAddOperationProps {
  operation: any;
}

export interface IModalDetalProps {
  id: number;
}

export interface IModalTechProcessProps {
  techProcessId?: number;
  entityId?: number;
  entityType?: IzdType;
  documents?: any[];
}

export interface IModalBaseDetalProps {
  getListDetal?: boolean;
  listDetal?: IListDetalType[];
  get_one?: boolean;
}

export interface ITableDetalProps {
  listDetal?: IListDetalType[];
  filterParams?: IFilterBaseDetal;
}

export interface IFilterBaseDetal {
  isSortedByAttention: boolean;
  isSortedByDate: boolean;
  isSortedByOwn: boolean;
}

export interface IStateFilterDetal extends IFilterBaseDetal {}
