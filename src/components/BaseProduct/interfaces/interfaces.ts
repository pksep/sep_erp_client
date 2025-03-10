import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalBaseProductAllProps extends IDataTestidProp {
  enum: string;
  selectIsMany?: boolean;
  isShowDetal?: boolean;
}

export interface IModalComplectProps extends IDataTestidProp {
  parametrs: {
    type: 'cbed' | 'izd';
    obj: any;
  };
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

export interface ITableProductProps {
  width?: string;
}
