import type { IDataTestidProp } from '@/utils/types/types';
import { MaterialTypes } from '@sep-erp-server/zod-shared';

export interface IModalAddEditEquipmentProps extends IDataTestidProp {
  parametrs: {
    type: 'create' | 'edit';
    parent: any;
    equipment: MaterialTypes;
    data: any;
  };
}

export interface IModalBaseEquipmentProps extends IDataTestidProp {
  listEquipment?: any[];
  get_one: boolean;
}

export interface IModalInformationProps extends IDataTestidProp {
  id: number;
}
