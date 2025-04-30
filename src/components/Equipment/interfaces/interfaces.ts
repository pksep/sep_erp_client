import { EquipmentTypeEnity } from '@/components/Equipment/enum';
import { ActionsEnum } from '@/layouts/enums/enums';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalAddEditEquipmentProps extends IDataTestidProp, IYModal {
  parametrs: {
    type: ActionsEnum.create | ActionsEnum.update;
    parent: any;
    equipment: EquipmentTypeEnity;
    data: any;
  };
}

export interface IModalBaseEquipmentProps extends IDataTestidProp, IYModal {
  listEquipment?: any[];
  get_one: boolean;
}

export interface IModalInformationProps extends IDataTestidProp, IYModal {
  id?: number;
}

export interface IModalEquipmentActionDto {
  type: EquipmentTypeEnity;
  action: ActionsEnum.create | ActionsEnum.update;
  name: string;
}

export interface IModalAddEditEquipmentEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-action', data: IModalEquipmentActionDto): void;
}
