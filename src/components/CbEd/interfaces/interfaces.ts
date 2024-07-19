type listCbedType = {
  id: number;
  name: string;
  units: number;
  articl: string;
  quantity: number;
};

export interface IModalBaseCbed {
  getListCbed: boolean;
  listCbed: listCbedType[];
  get_one: boolean;
  relativeCbedId: number;
}

export interface IModalCbed {
  id: number;
}

export interface ITableCbed {
  listCbed: listCbedType[];
  idsToIgnore: number[];
  width: string;
}

export interface IModalCbed {
  listCbed: listCbedType[];
  listDetal: listCbedType[];
  listPokDet: listCbedType[];
  materialList: listCbedType[];
  izd: any;
  type_izd: 'cbed' | 'izd';
}
