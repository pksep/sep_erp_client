import { IFilterBaseDetal } from '@/components/BaseDetal/interfaces/interfaces';
import { IListType } from '@/layouts/interfaces/interfaces';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IListCbedType extends IListType {}

export interface IModalBaseCbedProps extends IDataTestidProp, IYModal {
  getListCbed?: boolean;
  listCbed?: IListCbedType[];
  get_one?: boolean;
  relativeCbedId: number;
}

export interface IModalCbedProps extends IDataTestidProp {
  id?: number | null;
  open?: boolean;
}

export interface ITableCbedProps extends IDataTestidProp {
  listCbed?: IListCbedType[];
  idsToIgnore?: number[];
  width?: string;
  filterParams?: IFilterBaseDetal;
  light?: boolean;
}

export interface IEditModals extends IDataTestidProp {}
