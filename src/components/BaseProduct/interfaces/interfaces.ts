import { IFilterBaseDetal } from '@/components/BaseDetal/interfaces/interfaces';

export interface IModalBaseProductAllProps {
  enum: string;
  selectIsMany?: boolean;
  isShowDetal?: boolean;
}

export interface IModalComplectProps {
  parametrs: {
    type: 'cbed' | 'izd';
    obj: any;
  };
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
  filterParams?: IStateFilterProduct;
}

export interface IStateFilterProduct extends IFilterBaseDetal {}
