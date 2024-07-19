export interface IModalBaseProductAll {
  enum: string;
  selectIsMany: boolean;
}

export interface IModalComplect {
  parametrs: {
    type: 'cbed' | 'izd';
    obj: any;
  };
}

export interface IModalProduct {
  id: number;
}

export interface IModalProductList {
  cbeds: any[];
  products: any[];
  typeInSpetifications: 'cb' | 'det';
  childId: number;
}

export interface ITableProduct {
  width: string;
}
