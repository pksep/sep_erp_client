import type { IDataTestidProp } from '@/utils/types/types';
import { TypeSubTypeEntities } from '@sep-erp-server/zod-shared';

export interface IModalAddEditEquipmentProps extends IDataTestidProp {
  parametrs: {
    type: 'create' | 'edit';
    parent: any;
    equipment: TypeSubTypeEntities;
    data: any;
  };
}

export interface IModalBaseEquipmentProps extends IDataTestidProp {
  listEquipment?: any[];
  get_one: boolean;
}

export interface IModalInformationProps extends IDataTestidProp {
  id?: number;
}

export interface IModalEquipmentActionDto {
  type: TypeSubTypeEntities;
  action: 'create' | 'edit';
  name: string;
}

export interface IModalAddEditEquipmentEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-action', data: IModalEquipmentActionDto): void;
}
