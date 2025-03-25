import type { IDataTestidProp } from '@/utils/types/types';
import { MaterialTypes } from '@sep-erp-server/zod-shared';

export interface IModalAddEditProps extends IDataTestidProp {
  parametrs: {
    type: 'create' | 'edit';
    inventary: MaterialTypes;
    parent: any;
    data: any;
  };
}

export interface IModalBaseInventaryProps extends IDataTestidProp {
  get_one?: boolean;
}
