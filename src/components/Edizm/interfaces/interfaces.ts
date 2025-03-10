import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalAddEdizmProps extends IDataTestidProp {
  parametrs: {
    type: 'create' | 'edit';
    obj: any;
    typeE: any[];
  };
}
