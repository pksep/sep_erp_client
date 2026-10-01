import { IzdType, ModelOperation, ModelTechProcess } from '@pksep/zod-shared';
import { IListType } from '@/layouts/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import type { IBasePaginationTableNewEmits } from '@/UI/types/pagination-table';
import type { ModelDetal } from '@pksep/zod-shared';

export interface IListDetalType extends IListType {}

export interface IHaracteristicZagProps {
  parent: any;
  mat_zag_props?: any;
  mat_zag_zam_props?: any;
  acess?: boolean;
}

export interface IModalAddOperationProps extends IDataTestidProp, IYModal {
  operation: any;
  entityType: IzdType;
  techProcessId: number | null | undefined;
  isCanUpdateTechProcess: boolean;
}

export interface IModalAddOperationEmit extends IYModalEmit {
  (e: 'unmount-save', operation: ModelOperation): void;
}

export interface IModalDetalProps extends IYModal, IDataTestidProp {
  id?: number | null;
}
export interface IModalDetalEmits extends IYModalEmit {
  (e: 'unmount-change-techprocess', techProcess: ModelTechProcess): void;
}

export interface IModalTechProcessProps extends IDataTestidProp, IYModal {
  techProcessId?: number;
  entityId?: number;
  entityType?: IzdType;
  documents?: any[];
}

export interface IModalTechProcessEmit extends IYModalEmit {
  (e: 'unmount-save', techProcess: ModelTechProcess): void;
}

export interface IModalBaseDetalProps extends IDataTestidProp {
  getListDetal?: boolean;
  listDetal?: IListDetalType[];
  get_one?: boolean;
}

export interface ITableDetalProps extends IDataTestidProp {
  listDetal?: IListDetalType[];
  filterParams?: IFilterBaseDetal;
  isParentFilterActive?: boolean;
  light?: boolean;
  status?: 'active' | 'passive' | null;
  idsToIgnore?: number[];
  enableDiscontinuedView?: boolean;
  refetchData?: boolean;
  searchString?: string;
}

export interface ITableDetalNewEmits
  extends IBasePaginationTableNewEmits<ModelDetal> {
  (e: 'unmount-select-id', id: number): void;
}

export interface ITableDetalNewRef {
  getDetalById(id: number): ModelDetal | undefined;
}

export interface IFilterBaseDetal {
  isSortedByAttention: boolean;
  isSortedByDate: boolean;
  isSortedByOwn: boolean;
  isDiscontinued: boolean;
}

export interface IStateFilterDetal extends IFilterBaseDetal {}
