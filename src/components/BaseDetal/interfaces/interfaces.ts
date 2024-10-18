import { ActionObjectTypes } from '@sep-erp-server/zod-shared';

export enum IzdType {
  product = ActionObjectTypes.product,
  cbed = ActionObjectTypes.cbed,
  detal = ActionObjectTypes.detal
}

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

export interface IModalAddOperationProps {
  operation: any;
}

export interface IModalDetalProps {
  id: number;
}

export interface IModalTechProcessProps {
  techProcessID?: number;
  entityId?: number;
  entityType?: IzdType;
  documents?: any[];
}

export interface IModalBaseDetalProps {
  getListDetal?: boolean;
  listDetal?: listDetalType[];
  get_one?: boolean;
}

export interface ITableDetalProps {
  width?: string;
  listDetal?: listDetalType[];
}
