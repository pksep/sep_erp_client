type listCbedType = {
  id: number;
  name: string;
  units: number;
  designation: string;
  quantity: number;
};

interface FilterParams {
    isSortedByOwn: boolean;
    isSortedByDate: boolean;
    isSortedByAttention: boolean;
}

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
  filterParams?: FilterParams;
}

export interface ITableSptificationProps {
  listCbed?: listCbedType[];
  listDetal?: listCbedType[];
  listPokDet?: listCbedType[];
  materialList?: listCbedType[];
  izd?: any;
  type_izd?: 'cbed' | 'izd';
}
