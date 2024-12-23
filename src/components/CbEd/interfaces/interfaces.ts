import { IFilterBaseDetal } from '@/components/BaseDetal/interfaces/interfaces';

export interface listCbedType {
  id: number;
  name: string;
  units: number;
  designation: string;
  quantity: number;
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
  filterParams?: IFilterBaseDetal;
  light?: boolean;
}
