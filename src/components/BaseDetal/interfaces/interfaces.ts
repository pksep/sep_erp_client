export enum IzdType {
  product = 'product',
  cbed = 'cbed',
  detal = 'detal'
}

type listDetalType = {
  id: number;
  name: string;
  units: number;
  articl: string;
  quantity: number;
};

export interface IHaracteristicZag {
  parent: any;
  mat_zag_props: any;
  mat_zag_zam_props: any;
  acess: boolean;
}

export interface IModalAddOperation {
  operation: any;
}

export interface IModalDetal {
  id: number;
}

export interface IModalTechProcess {
  techProcessID: number;
  izd: { id: number };
  izd_type: IzdType;
  documents: any[];
}

export interface IModalBaseDetal {
  getListDetal: boolean;
  listDetal: listDetalType[];
  get_one: boolean;
}

export interface ITableDetal {
  width: string;
  listDetal: listDetalType[];
}
