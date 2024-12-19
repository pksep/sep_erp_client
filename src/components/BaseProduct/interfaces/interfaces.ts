import { IFilterBaseDetal } from '@/components/BaseDetal/interfaces/interfaces';

export interface IModalBaseProductAllProps {
  enum: string;
  selectIsMany?: boolean;
  isShowDetal?: boolean;
}

export interface IModalComplectProps {
  type: 'cbed' | 'izd';
  id: number;
}

export interface IModalProductProps {
  id?: number;
}

export interface IModalProductListProps {
  cbeds?: any[];
  products?: any[];
  typeInSpetifications?: 'cb' | 'det';
  childId?: number;
}

export interface ITableProductProps {
  width?: string;
  light?: boolean;
  filterParams?: IStateFilterProduct;
}

export interface IStateFilterProduct extends IFilterBaseDetal {}
