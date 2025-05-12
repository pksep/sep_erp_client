import { InventoryTypeEnity } from '@/components/Inventary/enums/enums';
import { IInvertoryType } from '@/stores/interfaces/inventory';
import { IYModal } from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalAddEditProps extends IDataTestidProp, IYModal {
  parametrs: {
    type: 'create' | 'edit';
    inventary: InventoryTypeEnity;
    parent: IInvertoryType;
    data?: {
      name?: string;
      instance_type?: number;
    };
  };
}

export interface IModalBaseInventaryProps extends IDataTestidProp, IYModal {
  get_one?: boolean;
}

export interface IModalInventoryActionDto {
  action: 'create' | 'edit';
  name: string;
  type: InventoryTypeEnity;
}

export interface IModalInventoryEmit {
  (e: 'unmount-close'): void;
  (e: 'unmount-action', data: IModalInventoryActionDto): void;
}
