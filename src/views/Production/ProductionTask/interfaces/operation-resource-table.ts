import type { ModelEquipment, ModelUser } from '@pksep/zod-shared';
import type { IProductionTaskItem } from '../CreateProductionTask/interfaces/production-task-extenstions';

export interface IPOTableByTypeOperationProps {
  items: IProductionTaskItem[];
  typeOperationId: number;
  usedEquipmentsByEntityId?: Record<number, number[]>;
  qualifiedUsersOnly?: boolean;
}

export interface IOperationUserOption extends Pick<ModelUser, 'id' | 'login'> {
  key: string;
  value: string;
  used: boolean;
  disabled?: boolean;
}

export interface IOperationEquipmentOption
  extends Pick<ModelEquipment, 'id' | 'name'> {
  key: string;
  value: string;
  used: boolean;
  disabled?: boolean;
}
