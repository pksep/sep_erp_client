import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalAddEditProps extends IDataTestidProp {
  parametrs: {
    type: 'create' | 'edit';
    inventary: 'PODTYPE' | 'TYPE';
    parent: any;
    data: any;
  };
}

export interface IModalBaseInventaryProps extends IDataTestidProp {
  get_one?: boolean;
}
