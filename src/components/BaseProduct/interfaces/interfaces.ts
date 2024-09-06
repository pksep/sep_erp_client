export interface IModalBaseProductAllProps {
  enum: string;
  selectIsMany?: boolean;
}

interface FilterParams {
    isSortedByOwn: boolean;
    isSortedByDate: boolean;
    isSortedByAttention: boolean;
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
  filterParams?: FilterParams;
}
