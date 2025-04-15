import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalMaterialParentProps extends IDataTestidProp {
  mat_id: number;
}

export interface IModalShipmentsToMaterialProps extends IDataTestidProp {
  izd: any;
  shipments?: any[];
}

export interface ITableMaterialProps extends IDataTestidProp {
  type_view: string;
  sortByWorkings: string;
}
