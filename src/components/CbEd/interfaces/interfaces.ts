import { IFilterBaseDetal } from '@/components/BaseDetal/interfaces/interfaces';
import { IListType } from '@/layouts/interfaces/interfaces';

export interface IListCbedType extends IListType {}

export interface IModalBaseCbedProps {
  getListCbed?: boolean;
  listCbed?: IListCbedType[];
  get_one?: boolean;
  relativeCbedId?: number;
}

export interface IModalCbedProps {
  id: number;
}

export interface ITableCbedProps {
  listCbed?: IListCbedType[];
  idsToIgnore?: number[];
  width?: string;
  filterParams?: IFilterBaseDetal;
  light?: boolean;
}
