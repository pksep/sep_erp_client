import { IFilterBaseDetal } from '@/components/BaseDetal/interfaces/interfaces';
import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { ActionEntityTypes, ModelTechProcess } from '@pksep/zod-shared';
import type { ModelProduct } from '@pksep/zod-shared';
import type { IBasePaginationTableNewEmits } from '@/UI/types/pagination-table';

export interface IModalBaseProductAllProps extends IDataTestidProp {
  selectIsMany?: boolean;
  isShowDetal?: boolean;
  isOne?: boolean;
  list?: Array<any>;
  enum: string;
  open?: boolean;
}

export interface IModalBaseProductNewProps extends IDataTestidProp {
  selectIsMany?: boolean;
  isShowDetal?: boolean;
  list?: Array<any>;
  open?: boolean;
}

export interface IModalComplectProps extends IDataTestidProp {
  type: ActionEntityTypes;
  id: number;
}

export interface IModalProductProps extends IYModal, IDataTestidProp {
  id?: number | null;
}

export interface IModalProductEmit extends IYModalEmit {
  (e: 'unmount-change-techprocess', techProcess: ModelTechProcess): void;
}

export interface IModalProductListProps extends IDataTestidProp {
  cbeds?: any[];
  products?: any[];
  typeInSpetifications?: 'cb' | 'det';
  childId?: number;
}

export interface ITableProductProps extends IDataTestidProp {
  width?: string;
  light?: boolean;
  filterParams?: IStateFilterProduct;
  enableDiscontinuedView?: boolean;
}

export interface ITableProductNewProps extends IDataTestidProp {
  light?: boolean;
  filterParams?: IStateFilterProduct;
  status?: 'active' | 'passive' | null;
  enableDiscontinuedView?: boolean;
  idsToIgnore?: number[];
  searchString?: string;
}

export interface ITableProductNewEmits
  extends IBasePaginationTableNewEmits<ModelProduct> {
  (e: 'unmount-select-id', id: number): void;
}

export interface ITableProductNewRef {
  getProductById(id: number): ModelProduct | undefined;
}

export interface IStateFilterProduct extends IFilterBaseDetal {}
