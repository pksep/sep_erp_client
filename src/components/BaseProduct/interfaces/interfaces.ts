import { IFilterBaseDetal } from '@/components/BaseDetal/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import { IzdType } from '@sep-erp-server/zod-shared/dist/utils/enums';

export interface IModalBaseProductAllProps extends IDataTestidProp {
  enum: string;
  selectIsMany?: boolean;
  isShowDetal?: boolean;
}

export interface IModalComplectProps extends IDataTestidProp {
  type: IzdType;
  id: number;
}

export interface IModalProductProps extends IDataTestidProp {
  id?: number;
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
}

export interface IStateFilterProduct extends IFilterBaseDetal {}
