import type { IzdType } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

type listDetalType = {
  id: number;
  name: string;
  units: number;
  designation: string;
  quantity: number;
};

export interface IHaracteristicZagProps {
  parent: any;
  mat_zag_props?: any;
  mat_zag_zam_props?: any;
  acess?: boolean;
}

export interface IModalAddOperationProps extends IDataTestidProp {
  operation: any;
  dataTestid?: string;
}

export interface IModalDetalProps extends IDataTestidProp {
  id: number;
}

export interface IModalTechProcessProps extends IDataTestidProp {
  techProcessID?: number;
  entityId?: number;
  entityType?: IzdType;
  documents?: any[];
}

export interface IModalBaseDetalProps extends IDataTestidProp {
  getListDetal?: boolean;
  listDetal?: listDetalType[];
  get_one?: boolean;
}

export interface ITableDetalProps {
  width?: string;
  listDetal?: listDetalType[];
}
