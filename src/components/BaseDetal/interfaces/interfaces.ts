import { IzdType } from '@sep-erp-server/zod-shared';
import { IListType } from '@/layouts/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IListDetalType extends IListType {}

export interface IHaracteristicZagProps {
  parent: any;
  mat_zag_props?: any;
  mat_zag_zam_props?: any;
  acess?: boolean;
}

export interface IModalAddOperationProps extends IDataTestidProp {
  operation: any;
  entityType: IzdType;
}

export interface IModalDetalProps extends IDataTestidProp {
  id?: number | null;
  open?: boolean;
}

export interface IModalTechProcessProps extends IDataTestidProp {
  techProcessId?: number;
  entityId?: number;
  entityType?: IzdType;
  documents?: any[];
}

export interface IModalBaseDetalProps extends IDataTestidProp {
  getListDetal?: boolean;
  listDetal?: IListDetalType[];
  get_one?: boolean;
}

export interface ITableDetalProps extends IDataTestidProp {
  listDetal?: IListDetalType[];
  filterParams?: IFilterBaseDetal;
  light?: boolean;
  status?: 'active' | 'passive' | null;
  idsToIgnore?: number[];
  enableDiscontinuedView?: boolean;
}

export interface IFilterBaseDetal {
  isSortedByAttention: boolean;
  isSortedByDate: boolean;
  isSortedByOwn: boolean;
  isDiscontinued: boolean;
}

export interface IStateFilterDetal extends IFilterBaseDetal {}
