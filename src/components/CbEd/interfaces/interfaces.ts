import { IFilterBaseDetal } from '@/components/BaseDetal/interfaces/interfaces';
import { IListType } from '@/layouts/interfaces/interfaces';
import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { ModelCbed, ModelTechProcess } from '@pksep/zod-shared';

export interface IListCbedType extends IListType {}

export interface IModalBaseCbedProps extends IDataTestidProp, IYModal {
  getListCbed?: boolean;
  listCbed?: IListCbedType[];
  getOne?: boolean;
  relativeCbedId?: number;
  parentCbeds?: ModelCbed[];
  selectedRowOffset?: number;
}

export interface IModalCbedProps extends IYModal, IDataTestidProp {
  id?: number | null;
}

export interface IModalCbedEmit extends IYModalEmit {
  (e: 'unmount-change-techprocess', techProcess: ModelTechProcess): void;
}

export interface ITableCbedProps extends IDataTestidProp {
  listCbed?: IListCbedType[];
  idsToIgnore?: number[];
  filterParams?: IFilterBaseDetal;
  isParentFilterActive?: boolean;
  light?: boolean;
  status?: 'active' | 'passive' | null;
  enableDiscontinuedView?: boolean;
  refetchData?: boolean;
  searchString?: string;
}

export interface IEditModals extends IDataTestidProp {}
