import type { IDataTestidProp } from '@/utils/types/types';
export interface IModalAddOrderProps extends IDataTestidProp {
  orderParametr: any;
  only_view?: boolean;
  dataTestid?: string;
}

export interface ISelectTypeObjectProps extends IDataTestidProp {
  typeComing: string;
}
