import type { IDataTestidProp } from '@/utils/types/types';
import { TypeSubTypeEntities } from '@sep-erp-server/zod-shared';

export interface IModalAddEditProps extends IDataTestidProp {
  parametrs: {
    type: 'create' | 'edit';
    inventary: TypeSubTypeEntities;
    parent: any;
    data: any;
  };
}

export interface IModalBaseInventaryProps extends IDataTestidProp {
  get_one?: boolean;
}
