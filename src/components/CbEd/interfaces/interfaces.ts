type listCbedType = {
  id: number;
  name: string;
  units: number;
  designation: string;
  quantity: number;
};

export interface IModalBaseCbedProps {
  getListCbed?: boolean;
  listCbed?: listCbedType[];
  get_one?: boolean;
  relativeCbedId?: number;
}

export interface IModalCbedProps {
  id: number;
}

export interface ITableCbedProps {
  listCbed?: listCbedType[];
  idsToIgnore?: number[];
  width?: string;
}

export interface ITableSpecificationProps {
  listCbed?: listCbedType[];
  listDetal?: listCbedType[];
  listPokDet?: listCbedType[];
  materialList?: listCbedType[];
  izd?: any;
  typeIzd?: 'cbed' | 'izd';
}
